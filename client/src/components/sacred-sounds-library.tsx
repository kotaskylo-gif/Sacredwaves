import { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, BookOpen, Download, RotateCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { SacredSound } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import omSymbol from "@assets/generated_images/sacred_om_symbol_icon_7856ce8a.png";
import huSymbol from "@assets/generated_images/sacred_hu_symbol_icon_215d3d3c.png";
import flowerOfLife from "@assets/generated_images/flower_of_life_geometry_ac5ff3b7.png";
import sriYantra from "@assets/generated_images/sri_yantra_sacred_geometry_a9038d5e.png";
import singingBowl from "@assets/generated_images/singing_bowl_sound_icon_6b9ae16b.png";

const symbolMap: Record<string, string> = {
  om: omSymbol,
  hu: huSymbol,
  flower: flowerOfLife,
  yantra: sriYantra,
  bowl: singingBowl,
};

export function SacredSoundsLibrary() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playMode, setPlayMode] = useState<'forward' | 'reversed'>('forward');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const reversedBuffersRef = useRef<Map<string, AudioBuffer>>(new Map());
  const { toast } = useToast();

  const { data: sounds, isLoading } = useQuery<SacredSound[]>({
    queryKey: ["/api/sacred-sounds"],
  });

  const audioBufferToWav = useCallback((buffer: AudioBuffer): ArrayBuffer => {
    const length = buffer.length * buffer.numberOfChannels * 2 + 44;
    const arrayBuffer = new ArrayBuffer(length);
    const view = new DataView(arrayBuffer);
    let pos = 0;

    const setUint16 = (data: number) => {
      view.setUint16(pos, data, true);
      pos += 2;
    };
    const setUint32 = (data: number) => {
      view.setUint32(pos, data, true);
      pos += 4;
    };

    setUint32(0x46464952);
    setUint32(length - 8);
    setUint32(0x45564157);
    setUint32(0x20746d66);
    setUint32(16);
    setUint16(1);
    setUint16(buffer.numberOfChannels);
    setUint32(buffer.sampleRate);
    setUint32(buffer.sampleRate * 2 * buffer.numberOfChannels);
    setUint16(buffer.numberOfChannels * 2);
    setUint16(16);
    setUint32(0x61746164);
    setUint32(length - pos - 4);

    const channels: Float32Array[] = [];
    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    let offset = 0;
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
  }, []);

  const generateReversedAudio = useCallback(async (soundName: string, soundId: string): Promise<AudioBuffer> => {
    if (reversedBuffersRef.current.has(soundId)) {
      return reversedBuffersRef.current.get(soundId)!;
    }

    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext();
    }

    const ctx = audioContextRef.current;
    const sampleRate = 44100;
    const duration = Math.max(1.5, soundName.length * 0.15);
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const baseFreq = 200 + Math.sin(t * 2) * 50;
      const envelope = Math.sin(Math.PI * t / duration);
      data[i] = Math.sin(2 * Math.PI * baseFreq * t) * envelope * 0.3 +
                Math.sin(2 * Math.PI * baseFreq * 2 * t) * envelope * 0.15 +
                Math.sin(2 * Math.PI * baseFreq * 3 * t) * envelope * 0.1;
    }

    const reversedBuffer = ctx.createBuffer(1, length, sampleRate);
    const reversedData = reversedBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      reversedData[i] = data[length - 1 - i];
    }

    reversedBuffersRef.current.set(soundId, reversedBuffer);
    return reversedBuffer;
  }, []);

  const stopPlayback = useCallback(() => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    speechSynthesis.cancel();
    setPlayingId(null);
  }, []);

  const playSound = useCallback(async (soundName: string, soundId: string, reversed: boolean = false) => {
    if (playingId === soundId) {
      stopPlayback();
      return;
    }

    stopPlayback();

    if (reversed) {
      setProcessingId(soundId);
      try {
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
          audioContextRef.current = new AudioContext();
        }

        const reversedBuffer = await generateReversedAudio(soundName, soundId);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = reversedBuffer;
        source.connect(audioContextRef.current.destination);
        source.onended = () => {
          setPlayingId(null);
          sourceNodeRef.current = null;
        };

        sourceNodeRef.current = source;
        source.start();
        setPlayingId(soundId);
        setPlayMode('reversed');
      } finally {
        setProcessingId(null);
      }
    } else {
      const utterance = new SpeechSynthesisUtterance(soundName);
      utterance.rate = 0.7;
      utterance.pitch = 0.8;
      
      speechSynthesis.cancel();
      speechSynthesis.speak(utterance);
      
      setPlayingId(soundId);
      setPlayMode('forward');
      
      utterance.onend = () => {
        setPlayingId(null);
      };
    }
  }, [playingId, stopPlayback, generateReversedAudio]);

  const downloadReversedAudio = useCallback(async (soundName: string, soundId: string) => {
    setProcessingId(soundId);
    try {
      const reversedBuffer = await generateReversedAudio(soundName, soundId);
      const wav = audioBufferToWav(reversedBuffer);
      const blob = new Blob([wav], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `${soundName.replace(/[^a-zA-Z0-9]/g, '_')}_reversed.wav`;
      a.click();
      
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: `Reversed "${soundName}" audio is downloading`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate reversed audio",
        variant: "destructive",
      });
    } finally {
      setProcessingId(null);
    }
  }, [generateReversedAudio, audioBufferToWav, toast]);

  if (isLoading) {
    return (
      <section id="sacred-sounds" className="py-16 lg:py-24 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="sacred-sounds" className="py-16 lg:py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold mb-4">
            Sacred Sounds Library
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore ancient phonological wisdom from cultures around the world
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {sounds?.map((sound) => (
            <Card
              key={sound.id}
              className="hover-elevate transition-all duration-300"
              data-testid={`card-sound-${sound.id}`}
            >
              <CardHeader className="space-y-4">
                <div className="w-24 h-24 mx-auto">
                  <img
                    src={symbolMap[sound.imageUrl || 'om'] || omSymbol}
                    alt={sound.name}
                    className="w-full h-full object-contain"
                    data-testid={`img-symbol-${sound.id}`}
                  />
                </div>
                <div className="text-center">
                  <CardTitle className="font-display text-2xl mb-1" data-testid={`text-sound-name-${sound.id}`}>
                    {sound.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground" data-testid={`text-sound-origin-${sound.id}`}>
                    {sound.origin}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-center" data-testid={`text-sound-description-${sound.id}`}>
                  {sound.description}
                </CardDescription>

                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="font-semibold">Pronunciation:</span>{" "}
                    <span className="italic" data-testid={`text-sound-pronunciation-${sound.id}`}>
                      {sound.pronunciation}
                    </span>
                  </p>
                  {sound.frequency && (
                    <p className="text-sm" data-testid={`text-sound-frequency-${sound.id}`}>
                      <span className="font-semibold">Frequency:</span> {sound.frequency}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Button
                      onClick={() => playSound(sound.name, sound.id, false)}
                      className="flex-1"
                      variant={playingId === sound.id && playMode === 'forward' ? "secondary" : "default"}
                      disabled={processingId === sound.id}
                      data-testid={`button-play-sound-${sound.id}`}
                    >
                      {playingId === sound.id && playMode === 'forward' ? (
                        <>
                          <Pause className="mr-2 h-4 w-4" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Play
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => playSound(sound.name, sound.id, true)}
                      variant={playingId === sound.id && playMode === 'reversed' ? "secondary" : "outline"}
                      disabled={processingId === sound.id}
                      data-testid={`button-play-reversed-${sound.id}`}
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Reversed
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => downloadReversedAudio(sound.name, sound.id)}
                      variant="outline"
                      className="flex-1"
                      disabled={processingId === sound.id}
                      data-testid={`button-download-reversed-${sound.id}`}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Reversed
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      data-testid={`button-learn-more-${sound.id}`}
                      onClick={() => {
                        const element = document.getElementById('teachings');
                        element?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      <BookOpen className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
