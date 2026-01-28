'use client';

import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface FlashcardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  subject: string;
  chapter: string;
  isFlipped: boolean;
  onClick?: () => void;
}

export function Flashcard({ front, back, subject, chapter, isFlipped, onClick }: FlashcardProps) {
  const CardSide = ({ children, isFront = false }: { children: React.ReactNode, isFront?: boolean }) => (
    <div className={cn(
        "absolute w-full h-full backface-hidden flex flex-col p-6 rounded-2xl",
        isFront ? 'bg-card' : 'bg-secondary rotate-y-180'
      )}>
      <div className='flex-shrink-0'>
        <p className="text-sm capitalize text-muted-foreground text-center">{subject} &middot; {chapter}</p>
      </div>
      <div className="flex-grow flex items-center justify-center">
        {children}
      </div>
      <div className="h-6 flex-shrink-0">
        {isFront && !isFlipped && <p className="text-xs text-muted-foreground text-center animate-pulse">Tap to reveal answer</p>}
      </div>
    </div>
  );

  return (
    <div className="w-full h-full perspective-[1000px]" onClick={onClick}>
      <Card
        className={cn(
          'relative w-full h-full transition-transform duration-700 transform-style-3d shadow-soft rounded-2xl border-border/50',
          { 'rotate-y-180': isFlipped }
        )}
      >
        {/* Front of the card */}
        <CardSide isFront={true}>
          <p className="font-semibold text-2xl md:text-3xl text-center text-primary">{front}</p>
        </CardSide>
        {/* Back of the card */}
        <CardSide>
          <p className="font-body text-xl md:text-2xl text-center text-foreground">{back}</p>
        </CardSide>
      </Card>
    </div>
  );
}
