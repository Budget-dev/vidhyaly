'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare } from 'lucide-react';
import { placeHolderImages } from '@/lib/placeholder-images';

// Mock data for rankers
const rankers = [
  {
    id: 'ranker-1',
    name: 'Mrunal K.',
    airRank: 4,
    mcqsPracticed: 158000,
    imageHint: 'male student portrait',
  },
  {
    id: 'ranker-2',
    name: 'Aarav A.',
    airRank: 10,
    mcqsPracticed: 11000,
    imageHint: 'young man portrait',
  },
  {
    id: 'ranker-3',
    name: 'Rachit C.',
    airRank: 16,
    mcqsPracticed: 22000,
    imageHint: 'smiling student portrait',
  },
  {
    id: 'ranker-4',
    name: 'Umaid K.',
    airRank: 21,
    mcqsPracticed: 32000,
    imageHint: 'teenager portrait',
  },
];

// Helper to format large numbers
const formatMcqs = (num: number) => {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(0)}k+`;
  }
  return num;
};

export default function ExpertSolutionsPage() {
  return (
    <div className="bg-background">
      <div className="container mx-auto max-w-7xl py-16 px-4 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          
          {/* Left Section - Content */}
          <div className="flex flex-col items-start gap-6">
            <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary md:text-6xl">
              Guidance from <span className="text-gradient">NEET Achievers</span>
            </h1>
            <p className="max-w-md text-lg text-muted-foreground">
              Learn from the best. Our top performers have solved thousands of MCQs and are here to help you clear your doubts and refine your strategy.
            </p>
            <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row mt-4">
              <Button size="lg" className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold shadow-soft" asChild>
                <Link href="/practice">Start Practicing MCQs</Link>
              </Button>
              <Button size="lg" variant="outline">
                View Expert Solutions
              </Button>
            </div>
             <p className="mt-4 text-sm text-muted-foreground">
                Trusted by thousands of NEET aspirants.
            </p>
          </div>

          {/* Right Section - Rankers List */}
          <div className="space-y-4">
            {rankers.map((ranker) => {
              const rankerImage = placeHolderImages.find(img => img.id === ranker.id);
              return (
                <Card key={ranker.id} className="shadow-soft overflow-hidden transition-transform hover:scale-[1.02]">
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {rankerImage && (
                        <Avatar className="w-14 h-14 border-2 border-accent/50">
                          <AvatarImage src={rankerImage.imageUrl} alt={ranker.name} data-ai-hint={ranker.imageHint} />
                          <AvatarFallback>{ranker.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                      )}
                      <div>
                        <p className="font-bold text-lg text-primary">AIR {ranker.airRank}</p>
                        <p className="text-muted-foreground">{ranker.name}</p>
                      </div>
                    </div>

                    <div className="text-right">
                       <p className="font-bold text-2xl text-accent">{formatMcqs(ranker.mcqsPracticed)}</p>
                       <p className="text-sm text-muted-foreground">MCQs Practiced</p>
                    </div>
                    
                     <Button variant="ghost" size="sm" asChild>
                        <Link href="/contact" aria-label={`Chat with ${ranker.name}`}>
                            <MessageSquare className="h-5 w-5 text-primary"/>
                            <span className="ml-2 hidden sm:inline">Chat</span>
                        </Link>
                     </Button>

                  </CardContent>
                </Card>
              );
            })}
             <p className="mt-4 text-center text-sm text-muted-foreground">
                Connect with seniors for guidance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
