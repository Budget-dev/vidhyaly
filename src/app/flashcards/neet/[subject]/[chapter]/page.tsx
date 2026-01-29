'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { collection, query, where, doc, getDoc, setDoc, updateDoc, increment, serverTimestamp, type Firestore } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { useCollection } from '@/firebase/firestore/use-collection';
import { NEETFlashcard, AnalyticsData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Flashcard } from '@/components/flashcards/Flashcard';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import Link from 'next/link';
import { isToday, isYesterday } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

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

  const [firestore, setFirestore] = useState<Firestore | null>(null);
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    const services = getFirebaseServices();
    setFirestore(services.firestore);
  }, []);

  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)

  const [cards, setCards] = useState<NEETFlashcard[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studiedInSession, setStudiedInSession] = useState(new Set<number>());

  const flashcardsQuery = useMemo(() => {
    if (!firestore || !subject || !chapter) return null;
    return query(
      collection(firestore, 'flashcards'),
      where('exam', '==', 'NEET'),
      where('subject', '==', subject),
      where('chapter', '==', chapter)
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
        setIsFlipped(false); // Flip back to front when card changes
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
    
    // Non-blocking get and update
    getDoc(analyticsRef)
      .then(analyticsSnap => {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];

        if (!analyticsSnap.exists()) {
          const initialData: AnalyticsData = {
            userId,
            mcqsAttempted: 0,
            mcqsCorrect: 0,
            flashcardsStudied: 1,
            currentStreak: 1,
            longestStreak: 1,
            lastActivityDate: todayStr,
            updatedAt: serverTimestamp(),
          };
          setDoc(analyticsRef, initialData).catch(error => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'create', requestResourceData: initialData }));
          });
          return;
        }

        const data = analyticsSnap.data() as AnalyticsData;
        const lastActivity = new Date(data.lastActivityDate);
        const updates: Partial<AnalyticsData> & { [key: string]: any } = { 
            flashcardsStudied: increment(1), 
            updatedAt: serverTimestamp() 
        };

        if (!isToday(lastActivity)) {
            let newStreak = data.currentStreak || 0;
            if (isYesterday(lastActivity)) {
                newStreak++;
            } else {
                newStreak = 1; // Streak broken
            }
            updates.currentStreak = newStreak;
            updates.longestStreak = Math.max(data.longestStreak || 0, newStreak);
            updates.lastActivityDate = todayStr;
        }
        
        updateDoc(analyticsRef, updates).catch(error => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'update', requestResourceData: updates }));
        });
      })
      .catch(e => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'get' }));
      });
  }, [firestore, studiedInSession]);

  useEffect(() => {
    if (user && api && cards.length > 0) {
      updateStreak(user.uid, api.selectedScrollSnap());
    }
  }, [current, user, api, cards, updateStreak]);

  const handleFlip = useCallback(() => {
      setIsFlipped(prev => !prev);
  }, []);

  const handleShareCard = useCallback(async (card: NEETFlashcard) => {
    const shareText = `Can you guess the answer to this flashcard from QuizletPro?\n\nSubject: ${subject}\nChapter: ${chapter}\n\nFront: "${card.front}"`;
    const shareUrl = window.location.href;
    const shareData = {
        title: 'QuizletPro Flashcard Challenge!',
        text: shareText,
        url: shareUrl,
    };

    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            throw new Error('Web Share API not supported');
        }
    } catch (error: any) {
        if (error.name === 'NotAllowedError') {
            return;
        }
        console.error('Sharing failed, falling back to clipboard:', error);
        navigator.clipboard.writeText(`${shareText}\n\nCheck it out here: ${shareUrl}`);
        toast({
            title: 'Card Content Copied',
            description: 'Could not open share dialog. Copied to clipboard instead.',
        });
    }
  }, [subject, chapter, toast]);


  if (isLoading) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-screen py-8 px-4">
        <Skeleton className="w-full max-w-lg h-96 rounded-2xl" />
        <div className="flex items-center gap-4 mt-8">
          <Skeleton className="h-12 w-28 rounded-md" />
          <Skeleton className="h-12 w-28 rounded-md" />
          <Skeleton className="h-12 w-28 rounded-md" />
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
    <div className="container mx-auto flex flex-col items-center justify-center min-h-screen py-8 px-4">

      <Carousel setApi={setApi} className="w-full max-w-lg">
        <CarouselContent>
          {cards.map((card, index) => (
            <CarouselItem key={index}>
               <div className="h-96 w-full cursor-pointer p-1" onClick={handleFlip}>
                <Flashcard
                    front={card.front}
                    back={card.back}
                    subject={subject}
                    chapter={chapter}
                    isFlipped={api?.selectedScrollSnap() === index ? isFlipped : false}
                    onShare={() => handleShareCard(card)}
                />
               </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="text-center my-6">
        <p className="text-sm text-muted-foreground font-semibold">
          {count > 0 ? `Card ${current} of ${count}` : ''}
        </p>
      </div>
      
      <div className="flex w-full max-w-xs sm:max-w-sm items-center justify-center gap-4">
        <Button variant="outline" size="lg" onClick={() => api?.scrollPrev()} disabled={!api?.canScrollPrev()}>
          Previous
        </Button>
        <Button variant="secondary" size="lg" onClick={handleFlip} className="w-full">
          Flip
        </Button>
        <Button variant="outline" size="lg" onClick={() => api?.scrollNext()} disabled={!api?.canScrollNext()}>
          Next
        </Button>
      </div>
       
      <div className="mt-12 text-center">
        <Button variant="ghost" asChild>
          <Link href={`/flashcards/neet/${encodeURIComponent(subject)}`}>
            Back to Chapters
          </Link>
        </Button>
      </div>
    </div>
  );
}
