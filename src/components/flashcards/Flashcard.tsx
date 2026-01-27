'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

interface FlashcardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  isFlipped: boolean;
  onClick: () => void;
}

export function Flashcard({ front, back, isFlipped, onClick }: FlashcardProps) {
  return (
    <div className="w-full h-full perspective-[1000px]" onClick={onClick}>
      <Card
        className={cn(
          'relative w-full h-full transition-transform duration-500 transform-style-3d',
          { 'rotate-y-180': isFlipped }
        )}
      >
        {/* Front of the card */}
        <div className="absolute w-full h-full backface-hidden flex items-center justify-center p-6">
          <CardContent className="w-full text-center">
            <p className="text-xl md:text-2xl font-semibold">{front}</p>
          </CardContent>
        </div>
        {/* Back of the card */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 flex items-center justify-center p-6 bg-secondary">
          <CardContent className="w-full text-center">
            <p className="text-lg md:text-xl">{back}</p>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}

// Add this to your globals.css to enable 3D transforms
/*
@layer base {
  .perspective-\[1000px\] {
    perspective: 1000px;
  }
  .transform-style-3d {
    transform-style: preserve-3d;
  }
  .backface-hidden {
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
  .rotate-y-180 {
    transform: rotateY(180deg);
  }
}
*/
