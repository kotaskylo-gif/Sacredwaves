import { Button } from "@/components/ui/button";
import { Play, BookOpen } from "lucide-react";
import heroBackground from "@assets/generated_images/cosmic_ethereal_hero_background_2b2d4e54.png";

export function HeroSection({ onStartRecording, onExploreTeachings }: {
  onStartRecording: () => void;
  onExploreTeachings: () => void;
}) {
  return (
    <section className="relative min-h-[60vh] lg:min-h-[70vh] flex items-center justify-center overflow-hidden">
      {/* Background image with dark wash */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBackground})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-background" />
      </div>

      {/* Sacred geometry decoration - subtle rotation */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10">
        <div className="w-96 h-96 rounded-full border-2 border-primary/30 animate-spin-slow" 
             style={{ animationDuration: '60s' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-white mb-6" data-testid="text-hero-title">
          Unlock Ancient Sacred Sounds
        </h2>
        <p className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto mb-8 leading-relaxed" data-testid="text-hero-description">
          Experience the profound wisdom of ancient phonological teachings through backwards audio exploration. 
          Discover hidden meanings in sacred sounds like Om, Hu, and timeless mantras.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            onClick={onStartRecording}
            className="backdrop-blur-md bg-primary/90 hover:bg-primary border border-primary-border"
            data-testid="button-start-recording"
          >
            <Play className="mr-2 h-5 w-5" />
            Start Recording
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={onExploreTeachings}
            className="backdrop-blur-md bg-white/10 hover:bg-white/20 text-white border-white/30"
            data-testid="button-explore-teachings"
          >
            <BookOpen className="mr-2 h-5 w-5" />
            Explore Teachings
          </Button>
        </div>
      </div>
    </section>
  );
}
