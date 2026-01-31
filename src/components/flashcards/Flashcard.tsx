'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';

interface FlashcardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  subject: string;
  chapter: string;
  isFlipped: boolean;
  onShare?: () => void;
}

/**
 * A high-fidelity 3D flashcard component.
 * Uses forced 3D transform layers defined in globals.css for performance and reliability.
 */
export function Flashcard({ front, back, subject, chapter, isFlipped, onShare }: FlashcardProps) {
  return (
    <div className="w-full h-full flashcard-perspective">
      <div className={cn("flashcard-inner shadow-soft", isFlipped && "is-flipped")}>
        
        {/* FRONT FACE */}
        <div className="flashcard-face bg-card border border-border/50 p-6">
          <div className='flex-shrink-0 relative'>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground text-center">
              {subject} &bull; {chapter}
            </p>
            {onShare && (
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-[-0.5rem] right-[-0.5rem] h-8 w-8 z-10 hover:bg-secondary" 
                    onClick={(e) => { e.stopPropagation(); onShare(); }}
                 >
                    <Share2 className="h-4 w-4 text-muted-foreground" />
                 </Button>
            )}
          </div>
          
          <div className="flex-grow flex items-center justify-center">
            <div className="text-2xl md:text-3xl font-bold text-center text-primary leading-tight px-4">
              {front}
            </div>
          </div>
          
          <div className="h-6 flex-shrink-0">
            {!isFlipped && (
              <p className="text-[10px] uppercase font-black tracking-[0.2em] text-accent text-center animate-pulse">
                Tap to Flip
              </p>
            )}
          </div>
        </div>

        {/* BACK FACE */}
        <div className="flashcard-face flashcard-back bg-secondary border border-border/50 p-6">
          <div className='flex-shrink-0'>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 text-center">
              Answer &bull; Mastery
            </p>
          </div>
          
          <div className="flex-grow flex items-center justify-center">
            <div className="text-lg md:text-xl font-medium text-center text-foreground leading-relaxed px-4">
              {back}
            </div>
          </div>
          
          <div className="h-6 flex-shrink-0">
            <p className="text-[10px] uppercase font-bold tracking-[0.1em] text-muted-foreground text-center">
              Swipe for Next
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
