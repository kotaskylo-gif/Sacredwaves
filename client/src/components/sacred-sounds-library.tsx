import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, BookOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { SacredSound } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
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
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const { data: sounds, isLoading } = useQuery<SacredSound[]>({
    queryKey: ["/api/sacred-sounds"],
  });

  const playSound = (soundName: string, soundId: string) => {
    if (playingId === soundId && audioElement) {
      audioElement.pause();
      setPlayingId(null);
      setAudioElement(null);
      return;
    }

    if (audioElement) {
      audioElement.pause();
    }

    const utterance = new SpeechSynthesisUtterance(soundName);
    utterance.rate = 0.7;
    utterance.pitch = 0.8;
    
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    
    setPlayingId(soundId);
    
    utterance.onend = () => {
      setPlayingId(null);
    };
  };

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

                <div className="flex gap-2">
                  <Button
                    onClick={() => playSound(sound.name, sound.id)}
                    className="flex-1"
                    variant={playingId === sound.id ? "secondary" : "default"}
                    data-testid={`button-play-sound-${sound.id}`}
                  >
                    {playingId === sound.id ? (
                      <>
                        <Pause className="mr-2 h-4 w-4" />
                        Playing
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Play
                      </>
                    )}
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
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
