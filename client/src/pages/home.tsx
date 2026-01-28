import { useRef } from "react";
import { Navbar } from "@/components/navbar";
import { HeroSection } from "@/components/hero-section";
import { AudioRecorder } from "@/components/audio-recorder";
import { SacredSoundsLibrary } from "@/components/sacred-sounds-library";
import { GuidedMeditation } from "@/components/guided-meditation";
import { EducationalSection } from "@/components/educational-section";
import { Footer } from "@/components/footer";

export default function Home() {
  const audioToolsRef = useRef<HTMLDivElement>(null);
  const teachingsRef = useRef<HTMLDivElement>(null);

  const scrollToAudioTools = () => {
    const element = document.getElementById('audio-tools');
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTeachings = () => {
    const element = document.getElementById('teachings');
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection 
          onStartRecording={scrollToAudioTools}
          onExploreTeachings={scrollToTeachings}
        />
        <div ref={audioToolsRef}>
          <AudioRecorder />
        </div>
        <SacredSoundsLibrary />
        <GuidedMeditation />
        <div ref={teachingsRef}>
          <EducationalSection />
        </div>
      </main>
      <Footer />
    </div>
  );
}
