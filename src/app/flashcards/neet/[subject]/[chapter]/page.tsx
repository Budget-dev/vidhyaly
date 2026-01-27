'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { collection, query, where, orderBy, doc, getDoc, setDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { NEETFlashcard } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Flashcard } from '@/components/flashcards/Flashcard';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel"
import { ChevronLeft, ChevronRight, Shuffle, BrainCircuit, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { isToday, isYesterday } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// Fisher-Yates Shuffle algorithm
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function FlashcardPlayerPage() {
  const params = useParams();
  const subject = params.subject as string;
  const chapter = decodeURIComponent(params.chapter as string);

  const { firestore } = useFirebase();
  const { user } = useUser();

  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)

  const [cards, setCards] = useState<NEETFlashcard[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studiedInSession, setStudiedInSession] = useState(new Set<number>());

  const flashcardsQuery = useMemoFirebase(() => {
    if (!firestore || !subject || !chapter) return null;
    return query(
      collection(firestore, 'flashcards'),
      where('exam', '==', 'NEET'),
      where('subject', '==', subject),
      where('chapter', '==', chapter),
      orderBy('order', 'asc')
    );
  }, [firestore, subject, chapter]);

  const { data: originalFlashcards, isLoading, error } = useCollection<NEETFlashcard>(flashcardsQuery);

  useEffect(() => {
    if (originalFlashcards && originalFlashcards.length > 0) {
      setCards(shuffleArray(originalFlashcards));
    }
  }, [originalFlashcards]);
  
  useEffect(() => {
    if (!api) {
      return
    }

    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap() + 1)

    const handleSelect = () => {
        setCurrent(api.selectedScrollSnap() + 1);
        setIsFlipped(false);
    };

    api.on("select", handleSelect);

    return () => {
      api.off("select", handleSelect);
    }
  }, [api])


  const updateStreak = useCallback((userId: string, cardIndex: number) => {
    if (!firestore || studiedInSession.has(cardIndex)) return;

    setStudiedInSession(prev => new Set(prev).add(cardIndex));
    const analyticsRef = doc(firestore, 'analytics', userId);
    
    getDoc(analyticsRef).then(analyticsSnap => {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      if (!analyticsSnap.exists()) {
        const initialData = {
          userId,
          mcqsAttempted: 0,
          mcqsCorrect: 0,
          flashcardsStudied: 1,
          currentStreak: 1,
          longestStreak: 1,
          lastActivityDate: todayStr,
          updatedAt: serverTimestamp(),
        };
        setDoc(analyticsRef, initialData)
            .catch(error => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path: analyticsRef.path,
                    operation: 'create',
                    requestResourceData: initialData,
                }));
            });
        return;
      }

      const data = analyticsSnap.data();
      const lastActivity = new Date(data.lastActivityDate);
      const updates: any = { flashcardsStudied: increment(1), updatedAt: serverTimestamp() };

      if (!isToday(lastActivity)) {
          let newStreak = data.currentStreak;
          if (isYesterday(lastActivity)) {
              newStreak++;
          } else {
              newStreak = 1; // Streak broken
          }
          updates.currentStreak = newStreak;
          updates.longestStreak = Math.max(data.longestStreak || 0, newStreak);
          updates.lastActivityDate = todayStr;
      }
      
      updateDoc(analyticsRef, updates)
          .catch(error => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({
                  path: analyticsRef.path,
                  operation: 'update',
                  requestResourceData: updates,
              }));
          });
    }).catch(e => {
        // Handle potential errors during the background analytics update.
        // A Firestore error object often has a 'code' property.
        if (e && (e as any).code === 'permission-denied') {
            // This is a specific permission error on reading the analytics doc.
            // We can emit it for the developer overlay.
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: analyticsRef.path,
                operation: 'get',
            }));
        } else {
            // For all other errors (network issues, etc.), log them for debugging
            // but do not crash the application, as this is a background task.
            console.error("Failed to update analytics data in the background:", e);
        }
    });
  }, [firestore, studiedInSession]);

  useEffect(() => {
    if (user && api && cards.length > 0) {
      updateStreak(user.uid, api.selectedScrollSnap());
    }
  }, [current, user, api, cards, updateStreak]);

  const handleShuffle = () => {
    setIsFlipped(false);
    setCards(shuffleArray(cards));
    api?.scrollTo(0, true);
    setStudiedInSession(new Set());
  };

  const handleFlipCurrentCard = () => {
      setIsFlipped(!isFlipped);
  }

  if (isLoading) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4">
        <Skeleton className="w-full max-w-lg h-72 rounded-lg" />
        <div className="flex items-center gap-4 mt-8">
          <Skeleton className="h-12 w-24 rounded-md" />
          <Skeleton className="h-12 w-24 rounded-md" />
        </div>
      </div>
    );
  }

  if (error || !originalFlashcards || originalFlashcards.length === 0) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4 text-center">
        <h2 className="text-2xl font-semibold text-primary mb-2">No Flashcards Found</h2>
        <p className="text-muted-foreground mb-6">
          {error ? `An error occurred: ${error.message}` : `Flashcards for "${chapter}" are not available yet.`}
        </p>
        <Button asChild>
            <Link href={`/flashcards/neet/${subject}`}>Back to Chapters</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-150px)] py-8 px-4">
      <div className="w-full max-w-2xl mb-6 text-center">
        <h1 className="font-headline text-3xl font-extrabold tracking-tighter text-primary">{chapter}</h1>
        <p className="text-muted-foreground mt-1">{subject}</p>
      </div>

      <Carousel setApi={setApi} className="w-full max-w-lg">
        <CarouselContent>
          {cards.map((card, index) => (
            <CarouselItem key={index}>
               <div className="h-72 w-full cursor-pointer transition-transform duration-300 ease-in-out hover:scale-[1.02]" onClick={handleFlipCurrentCard}>
                <Flashcard
                    front={card.front}
                    back={card.back}
                    isFlipped={api?.selectedScrollSnap() === index ? isFlipped : false}
                />
               </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex" />
        <CarouselNext className="hidden md:flex" />
      </Carousel>

      <div className="text-center my-6">
        <p className="text-muted-foreground font-semibold">
          Card {current} of {count}
        </p>
         <p className="text-xs text-muted-foreground mt-2">(Tap card to flip, swipe to change)</p>
      </div>
      
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
        <Button variant="outline" size="lg" onClick={() => api?.scrollPrev()}>
          <ChevronLeft className="mr-2 h-5 w-5" /> Prev
        </Button>
        <Button variant="outline" size="icon" title="Flip Card" onClick={handleFlipCurrentCard}>
          <RotateCcw className="h-5 w-5" />
        </Button>
        <Button variant="outline" size="icon" title="Shuffle Cards" onClick={handleShuffle}>
          <Shuffle className="h-5 w-5" />
        </Button>
        <Button variant="outline" size="lg" onClick={() => api?.scrollNext()}>
          Next <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
      <div className="mt-8">
        <Button asChild size="lg" className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold">
            <Link href={`/practice/neet/${subject}/${encodeURIComponent(chapter)}`}>
                <BrainCircuit className="mr-2 h-5 w-5" /> Practice MCQs
            </Link>
        </Button>
      </div>
       <div className="text-center mt-12">
        <p className="text-sm text-muted-foreground">
          Note: These flashcards are for NEET revision practice based on NCERT concepts.
        </p>
      </div>
    </div>
  );
}
