import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="font-display text-lg font-semibold mb-4">About Sacred Sounds</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Exploring the profound connection between ancient phonological wisdom and modern audio technology 
              to unlock new dimensions of spiritual understanding.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#audio-tools" className="text-muted-foreground hover:text-foreground transition-colors hover-elevate inline-block" data-testid="link-audio-tools">
                  Audio Tools
                </a>
              </li>
              <li>
                <a href="#sacred-sounds" className="text-muted-foreground hover:text-foreground transition-colors hover-elevate inline-block" data-testid="link-sacred-sounds">
                  Sacred Sounds Library
                </a>
              </li>
              <li>
                <a href="#teachings" className="text-muted-foreground hover:text-foreground transition-colors hover-elevate inline-block" data-testid="link-teachings">
                  Teachings
                </a>
              </li>
            </ul>
          </div>

          {/* Philosophy */}
          <div>
            <h3 className="font-display text-lg font-semibold mb-4">Philosophy</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Sound is vibration, and vibration is the foundation of creation. By reversing sacred sounds, 
              we discover hidden layers of meaning and connect with ancient wisdom in transformative ways.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t text-center">
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
            Made with <Heart className="h-4 w-4 text-primary fill-primary" /> for seekers of ancient wisdom
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            © {new Date().getFullYear()} Sacred Sounds Reversed. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
