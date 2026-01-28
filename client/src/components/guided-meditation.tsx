import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipForward, Volume2, Clock, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { SacredSound, Teaching } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

interface MeditationSession {
  sound: SacredSound;
  teaching: Teaching | null;
}

export function GuidedMeditation() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSession, setCurrentSession] = useState<MeditationSession | null>(null);
  const [duration, setDuration] = useState([5]);
  const [volume, setVolume] = useState([0.7]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showTeaching, setShowTeaching] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const loopTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: sounds } = useQuery<SacredSound[]>({
    queryKey: ["/api/sacred-sounds"],
  });

  const { data: teachings } = useQuery<Teaching[]>({
    queryKey: ["/api/teachings"],
  });

  const generateMeditationSound = useCallback(async (soundName: string): Promise<AudioBuffer> => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext();
    }

    const ctx = audioContextRef.current;
    const sampleRate = 44100;
    const baseDuration = 3;
    const length = Math.floor(sampleRate * baseDuration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    
    const baseFreq = 200 + Math.random() * 100;
    
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.sin(Math.PI * t / baseDuration);
      data[i] = Math.sin(2 * Math.PI * baseFreq * t) * envelope * 0.25 +
                Math.sin(2 * Math.PI * baseFreq * 1.5 * t) * envelope * 0.15 +
                Math.sin(2 * Math.PI * baseFreq * 2 * t) * envelope * 0.1 +
                Math.sin(2 * Math.PI * baseFreq * 0.5 * t) * envelope * 0.2;
    }

    const reversedBuffer = ctx.createBuffer(1, length, sampleRate);
    const reversedData = reversedBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      reversedData[i] = data[length - 1 - i];
    }

    return reversedBuffer;
  }, []);

  const playMeditationLoop = useCallback(async () => {
    if (!currentSession || !isPlaying) return;

    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      audioContextRef.current = new AudioContext();
    }

    try {
      const reversedBuffer = await generateMeditationSound(currentSession.sound.name);
      
      if (!gainNodeRef.current) {
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.connect(audioContextRef.current.destination);
      }
      gainNodeRef.current.gain.value = volume[0];

      const source = audioContextRef.current.createBufferSource();
      source.buffer = reversedBuffer;
      source.connect(gainNodeRef.current);
      
      source.onended = () => {
        if (isPlaying && timeRemaining > 0) {
          loopTimeoutRef.current = setTimeout(() => {
            playMeditationLoop();
          }, 1500);
        }
      };

      sourceNodeRef.current = source;
      source.start();
    } catch (error) {
      console.error('Meditation playback error:', error);
    }
  }, [currentSession, isPlaying, volume, timeRemaining, generateMeditationSound]);

  const startMeditation = useCallback((sound: SacredSound) => {
    const relatedTeaching = teachings?.find(t => 
      t.title.toLowerCase().includes(sound.name.toLowerCase().split(' ')[0]) ||
      sound.name.toLowerCase().includes(t.title.toLowerCase().split(' ')[0])
    );

    setCurrentSession({
      sound,
      teaching: relatedTeaching || teachings?.[0] || null,
    });
    setTimeRemaining(duration[0] * 60);
    setIsPlaying(true);
    setShowTeaching(true);
  }, [teachings, duration]);

  const stopMeditation = useCallback(() => {
    setIsPlaying(false);
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (loopTimeoutRef.current) {
      clearTimeout(loopTimeoutRef.current);
      loopTimeoutRef.current = null;
    }
  }, []);

  const toggleMeditation = useCallback(() => {
    if (isPlaying) {
      stopMeditation();
    } else if (currentSession) {
      setTimeRemaining(duration[0] * 60);
      setIsPlaying(true);
    }
  }, [isPlaying, currentSession, duration, stopMeditation]);

  const skipToNext = useCallback(() => {
    if (!sounds || sounds.length === 0) return;
    
    stopMeditation();
    
    const currentIndex = sounds.findIndex(s => s.id === currentSession?.sound.id);
    const nextIndex = (currentIndex + 1) % sounds.length;
    startMeditation(sounds[nextIndex]);
  }, [sounds, currentSession, stopMeditation, startMeditation]);

  useEffect(() => {
    if (isPlaying && timeRemaining > 0) {
      playMeditationLoop();
      
      intervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            stopMeditation();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume[0];
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      stopMeditation();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, [stopMeditation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!sounds) {
    return (
      <section id="meditation" className="py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <Skeleton className="h-96 max-w-4xl mx-auto" />
        </div>
      </section>
    );
  }

  return (
    <section id="meditation" className="py-16 lg:py-24 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold mb-4" data-testid="text-meditation-title">
            Guided Meditation
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-meditation-description">
            Immerse yourself in reversed sacred sounds while contemplating ancient teachings
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card className="overflow-hidden">
            <CardHeader className="bg-primary/5 border-b">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle className="font-display flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    {currentSession ? currentSession.sound.name : "Select a Sacred Sound"}
                  </CardTitle>
                  <CardDescription>
                    {currentSession 
                      ? `Origin: ${currentSession.sound.origin}`
                      : "Choose a sound below to begin your meditation journey"
                    }
                  </CardDescription>
                </div>
                {currentSession && (
                  <div className="flex items-center gap-2 text-2xl font-mono">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <span data-testid="text-time-remaining">{formatTime(timeRemaining)}</span>
                  </div>
                )}
              </div>
            </CardHeader>
            
            <CardContent className="p-6 space-y-6">
              {!currentSession ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {sounds.map((sound) => (
                    <Button
                      key={sound.id}
                      variant="outline"
                      className="h-auto py-4 flex flex-col gap-1"
                      onClick={() => startMeditation(sound)}
                      data-testid={`button-select-meditation-${sound.id}`}
                    >
                      <span className="text-2xl">{sound.symbol}</span>
                      <span className="text-sm">{sound.name}</span>
                    </Button>
                  ))}
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button
                      size="lg"
                      onClick={toggleMeditation}
                      className="w-full sm:w-auto"
                      data-testid="button-toggle-meditation"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="mr-2 h-5 w-5" />
                          Pause Meditation
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-5 w-5" />
                          {timeRemaining > 0 ? "Resume" : "Start"} Meditation
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={skipToNext}
                      data-testid="button-skip-sound"
                    >
                      <SkipForward className="mr-2 h-4 w-4" />
                      Next Sound
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Duration: {duration[0]} minutes
                      </label>
                      <Slider
                        value={duration}
                        onValueChange={setDuration}
                        min={1}
                        max={30}
                        step={1}
                        disabled={isPlaying}
                        data-testid="slider-meditation-duration"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-2">
                        <Volume2 className="h-4 w-4" />
                        Volume: {Math.round(volume[0] * 100)}%
                      </label>
                      <Slider
                        value={volume}
                        onValueChange={setVolume}
                        min={0}
                        max={1}
                        step={0.05}
                        data-testid="slider-meditation-volume"
                      />
                    </div>
                  </div>

                  {showTeaching && currentSession.teaching && (
                    <div className="mt-6 p-6 rounded-lg bg-muted/50 border">
                      <h3 className="font-display text-xl font-semibold mb-2" data-testid="text-meditation-teaching-title">
                        {currentSession.teaching.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {currentSession.teaching.category}
                      </p>
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <p className="whitespace-pre-line leading-relaxed" data-testid="text-meditation-teaching-content">
                          {currentSession.teaching.content}
                        </p>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => setCurrentSession(null)}
                    data-testid="button-change-sound"
                  >
                    Choose Different Sound
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
