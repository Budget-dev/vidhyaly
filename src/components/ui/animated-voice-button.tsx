'use client';

import Link from 'next/link';
import { Phone } from 'lucide-react';

export function AnimatedVoiceButton() {
  return (
    <Link href="/tutor-assistant" className="group flex flex-col items-center gap-2 text-primary hover:text-accent transition-colors">
        <div className="loader" style={{ '--size': '0.6' } as React.CSSProperties}>
          <svg width="100" height="100" viewBox="0 0 100 100">
            <defs>
              <mask id="clipping">
                <polygon points="0,0 100,0 100,100 0,100" fill="black"></polygon>
                <polygon points="25,25 75,25 50,75" fill="white"></polygon>
                <polygon points="50,25 75,75 25,75" fill="white"></polygon>
                <polygon points="35,35 65,35 50,65" fill="white"></polygon>
                <polygon points="35,35 65,35 50,65" fill="white"></polygon>
                <polygon points="35,35 65,35 50,65" fill="white"></polygon>
                <polygon points="35,35 65,35 50,65" fill="white"></polygon>
              </mask>
            </defs>
          </svg>
          <div className="box"></div>
          <div className="absolute inset-0 flex items-center justify-center">
              <Phone className="h-6 w-6 text-primary group-hover:text-accent transition-colors" />
          </div>
        </div>
        <span className="font-semibold text-sm">Join Live Voice Call</span>
    </Link>
  );
}
