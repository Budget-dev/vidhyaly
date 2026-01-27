'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

interface FlashcardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  isFlipped: boolean;
  onClick?: () => void;
}

export function Flashcard({ front, back, isFlipped, onClick }: FlashcardProps) {
  return (
    <div className="w-full h-full perspective-[1000px]" onClick={onClick}>
      <Card
        className={cn(
          'relative w-full h-full transition-transform duration-700 transform-style-3d shadow-soft',
          { 'rotate-y-180': isFlipped }
        )}
      >
        {/* Front of the card */}
        <div className="absolute w-full h-full backface-hidden flex items-center justify-center p-6 rounded-lg bg-card">
          <CardContent className="w-full text-center">
            <p className="font-headline text-2xl md:text-3xl font-bold text-primary">{front}</p>
          </CardContent>
        </div>
        {/* Back of the card */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 flex items-center justify-center p-6 rounded-lg bg-secondary">
          <CardContent className="w-full text-center">
            <p className="font-body text-xl md:text-2xl text-foreground">{back}</p>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
