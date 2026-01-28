import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mic, Square, Play, Pause, Download, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState([1]);
  const [pitchShift, setPitchShift] = useState([0]);
  const [reversedAudioUrl, setReversedAudioUrl] = useState<string | null>(null);
  const [originalAudioUrl, setOriginalAudioUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasOriginalRef = useRef<HTMLCanvasElement>(null);
  const canvasReversedRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reversedBufferRef = useRef<AudioBuffer | null>(null);
  
  const { toast } = useToast();

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reversedAudioUrl) {
        URL.revokeObjectURL(reversedAudioUrl);
      }
      if (originalAudioUrl) {
        URL.revokeObjectURL(originalAudioUrl);
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [reversedAudioUrl, originalAudioUrl]);

  const reverseAudioBuffer = (audioBuffer: AudioBuffer): AudioBuffer => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext();
    }

    const reversedBuffer = audioContextRef.current.createBuffer(
      audioBuffer.numberOfChannels,
      audioBuffer.length,
      audioBuffer.sampleRate
    );

    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
      const originalData = audioBuffer.getChannelData(channel);
      const reversedData = reversedBuffer.getChannelData(channel);
      for (let i = 0; i < originalData.length; i++) {
        reversedData[i] = originalData[originalData.length - 1 - i];
      }
    }

    return reversedBuffer;
  };

  const audioBufferToBlob = async (audioBuffer: AudioBuffer): Promise<Blob> => {
    const wav = audioBufferToWav(audioBuffer);
    return new Blob([wav], { type: 'audio/wav' });
  };

  const audioBufferToWav = (buffer: AudioBuffer): ArrayBuffer => {
    const length = buffer.length * buffer.numberOfChannels * 2 + 44;
    const arrayBuffer = new ArrayBuffer(length);
    const view = new DataView(arrayBuffer);
    const channels: Float32Array[] = [];
    let offset = 0;
    let pos = 0;

    const setUint16 = (data: number) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };

    const setUint32 = (data: number) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };

    setUint32(0x46464952); // "RIFF"
    setUint32(length - 8);
    setUint32(0x45564157); // "WAVE"
    setUint32(0x20746d66); // "fmt "
    setUint32(16);
    setUint16(1);
    setUint16(buffer.numberOfChannels);
    setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * buffer.numberOfChannels);
    setUint16(buffer.numberOfChannels * 2);
    setUint16(16);
    setUint32(0x61746164); // "data"
    setUint32(length - pos - 4);

    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    while (pos < length) {
      for (let i = 0; i < buffer.numberOfChannels; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    return arrayBuffer;
  };

  const drawLiveWaveform = () => {
    if (!canvasRef.current || !analyserRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!isRecording) return;

      animationRef.current = requestAnimationFrame(draw);
      analyserRef.current!.getByteTimeDomainData(dataArray);

      ctx.fillStyle = 'hsl(var(--card))';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = 'hsl(var(--primary))';
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioContext();
      }

      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      source.connect(analyserRef.current);

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      };

      mediaRecorder.start();
      setIsRecording(true);
      drawLiveWaveform();

      toast({
        title: "Recording started",
        description: "Speak now to capture your voice",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
  };

  const processAudio = async (blob: Blob) => {
    try {
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioContext();
      }

      const arrayBuffer = await blob.arrayBuffer();
      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      
      // Create original audio URL
      const originalBlob = await audioBufferToBlob(audioBuffer);
      const originalUrl = URL.createObjectURL(originalBlob);
      if (originalAudioUrl) {
        URL.revokeObjectURL(originalAudioUrl);
      }
      setOriginalAudioUrl(originalUrl);

      // Create reversed audio
      const reversedBuffer = reverseAudioBuffer(audioBuffer);
      reversedBufferRef.current = reversedBuffer;
      
      const reversedBlob = await audioBufferToBlob(reversedBuffer);
      const newReversedUrl = URL.createObjectURL(reversedBlob);
      
      // Clean up old audio element and URL
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop();
        sourceNodeRef.current = null;
      }
      if (reversedAudioUrl) {
        URL.revokeObjectURL(reversedAudioUrl);
      }
      
      setReversedAudioUrl(newReversedUrl);
      setIsPlaying(false);

      // Draw comparison waveforms
      drawComparisonWaveforms(audioBuffer, reversedBuffer);

      toast({
        title: "Audio reversed!",
        description: "Your recording has been processed and reversed",
      });
    } catch (error) {
      console.error('Audio processing error:', error);
      toast({
        title: "Error",
        description: "Failed to process audio",
        variant: "destructive",
      });
    }
  };

  const drawComparisonWaveforms = (originalBuffer: AudioBuffer, reversedBuffer: AudioBuffer) => {
    // Draw original waveform
    if (canvasOriginalRef.current) {
      const canvas = canvasOriginalRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawStaticWaveform(ctx, canvas, originalBuffer, 'Original');
      }
    }

    // Draw reversed waveform
    if (canvasReversedRef.current) {
      const canvas = canvasReversedRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawStaticWaveform(ctx, canvas, reversedBuffer, 'Reversed');
      }
    }
  };

  const drawStaticWaveform = (
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    buffer: AudioBuffer,
    label: string
  ) => {
    ctx.fillStyle = 'hsl(var(--card))';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / canvas.width);
    const amp = canvas.height / 2;

    ctx.fillStyle = 'hsl(var(--muted-foreground))';
    ctx.font = '12px Inter';
    ctx.fillText(label, 10, 20);

    ctx.strokeStyle = 'hsl(var(--primary))';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let i = 0; i < canvas.width; i++) {
      const min = Math.min(...Array.from({ length: step }, (_, j) => data[i * step + j] || 0));
      const max = Math.max(...Array.from({ length: step }, (_, j) => data[i * step + j] || 0));
      
      ctx.moveTo(i, (1 + min) * amp);
      ctx.lineTo(i, (1 + max) * amp);
    }

    ctx.stroke();
    ctx.closePath();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm', 'audio/m4a', 'audio/x-m4a'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(wav|mp3|ogg|webm|m4a)$/i)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a WAV, MP3, OGG, M4A, or WebM audio file",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    toast({
      title: "Processing audio file...",
      description: `Reversing "${file.name}"`,
    });

    try {
      await processAudio(file);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const togglePlayback = () => {
    if (!reversedBufferRef.current) return;

    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext();
    }

    if (isPlaying && sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
      setIsPlaying(false);
      return;
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = reversedBufferRef.current;
    
    const playbackRate = playbackSpeed[0] * Math.pow(2, pitchShift[0] / 12);
    source.playbackRate.value = playbackRate;

    source.connect(audioContextRef.current.destination);
    source.onended = () => {
      setIsPlaying(false);
      sourceNodeRef.current = null;
    };

    sourceNodeRef.current = source;
    source.start();
    setIsPlaying(true);
  };

  const downloadAudio = () => {
    if (!reversedAudioUrl) return;
    
    const a = document.createElement('a');
    a.href = reversedAudioUrl;
    a.download = 'reversed-audio.wav';
    a.click();

    toast({
      title: "Download started",
      description: "Your reversed audio is downloading",
    });
  };

  useEffect(() => {
    if (audioElementRef.current) {
      audioElementRef.current.playbackRate = playbackSpeed[0];
    }
  }, [playbackSpeed]);

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = canvasRef.current.offsetWidth;
      canvasRef.current.height = canvasRef.current.offsetHeight;
    }
    if (canvasOriginalRef.current) {
      canvasOriginalRef.current.width = canvasOriginalRef.current.offsetWidth;
      canvasOriginalRef.current.height = 150;
    }
    if (canvasReversedRef.current) {
      canvasReversedRef.current.width = canvasReversedRef.current.offsetWidth;
      canvasReversedRef.current.height = 150;
    }
  }, []);

  return (
    <section id="audio-tools" className="py-16 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold mb-4" data-testid="text-audio-tools-title">
            Audio Tools
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-audio-tools-description">
            Record your voice to hear it reversed and explore new sonic dimensions
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Recorder Card */}
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Backwards Audio Recorder</CardTitle>
              <CardDescription>
                Capture and reverse audio in real-time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs defaultValue="record" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="record" data-testid="tab-record">Record</TabsTrigger>
                  <TabsTrigger value="upload" data-testid="tab-upload">Upload File</TabsTrigger>
                </TabsList>

                <TabsContent value="record" className="space-y-6">
                  <div className="flex flex-col items-center gap-4 py-8">
                    <div
                      className={`w-24 h-24 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        isRecording
                          ? "bg-destructive animate-pulse"
                          : "bg-primary hover-elevate active-elevate-2"
                      }`}
                      onClick={isRecording ? stopRecording : startRecording}
                      data-testid={isRecording ? "button-stop-recording" : "button-start-mic-recording"}
                    >
                      {isRecording ? (
                        <Square className="h-10 w-10 text-destructive-foreground" fill="currentColor" />
                      ) : (
                        <Mic className="h-10 w-10 text-primary-foreground" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {isRecording ? "Recording... Click to stop" : "Click to start recording"}
                    </p>
                  </div>

                  {isRecording && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">Live Recording</label>
                      <canvas
                        ref={canvasRef}
                        className="w-full h-32 rounded-md bg-card border"
                        data-testid="canvas-live-waveform"
                      />
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="upload" className="space-y-6">
                  <div className="flex flex-col items-center gap-4 py-8">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*,.wav,.mp3,.ogg,.webm,.m4a"
                      onChange={handleFileUpload}
                      className="hidden"
                      data-testid="input-file-upload"
                    />
                    <div
                      className={`w-24 h-24 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        isProcessing
                          ? "bg-muted animate-pulse"
                          : "bg-primary hover-elevate active-elevate-2"
                      }`}
                      onClick={() => !isProcessing && fileInputRef.current?.click()}
                      data-testid="button-upload-file"
                    >
                      <Upload className="h-10 w-10 text-primary-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                      {isProcessing ? "Processing..." : "Click to upload an audio file"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Supports WAV, MP3, OGG, M4A, WebM
                    </p>
                  </div>
                </TabsContent>
              </Tabs>

              {reversedAudioUrl && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <Button
                      onClick={togglePlayback}
                      variant="outline"
                      className="flex-1"
                      data-testid="button-play-reversed"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="mr-2 h-4 w-4" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Play Reversed
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={downloadAudio}
                      variant="outline"
                      data-testid="button-download-reversed"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Speed: {playbackSpeed[0]}x</label>
                      <Slider
                        value={playbackSpeed}
                        onValueChange={setPlaybackSpeed}
                        min={0.5}
                        max={2}
                        step={0.1}
                        data-testid="slider-playback-speed"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Pitch: {pitchShift[0] > 0 ? '+' : ''}{pitchShift[0]} semitones</label>
                      <Slider
                        value={pitchShift}
                        onValueChange={setPitchShift}
                        min={-12}
                        max={12}
                        step={1}
                        data-testid="slider-pitch-shift"
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Waveform Visualization */}
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Waveform Comparison</CardTitle>
              <CardDescription>
                Visual representation showing original and reversed audio
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {reversedAudioUrl ? (
                <>
                  <div>
                    <canvas
                      ref={canvasOriginalRef}
                      className="w-full rounded-md bg-card border"
                      data-testid="canvas-waveform-original"
                    />
                  </div>
                  <div>
                    <canvas
                      ref={canvasReversedRef}
                      className="w-full rounded-md bg-card border"
                      data-testid="canvas-waveform-reversed"
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-64 rounded-md bg-muted/30 border border-dashed">
                  <p className="text-muted-foreground text-center px-4">
                    Record audio to see waveform comparison
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
