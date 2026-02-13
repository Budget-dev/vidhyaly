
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
import { ChevronLeft, FileQuestion } from 'lucide-react';

const shuffleArray = <T,>(array: T[] | null | undefined): T[] => {
  if (!array || array.length === 0) return [];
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

  const [isFlipped, setIsFlipped] = useState(false);
  const [studiedInSession, setStudiedInSession] = useState(new Set<number>());
  const [cards, setCards] = useState<NEETFlashcard[]>([]);

  // STABLE QUERY: Memoized to prevent infinite loop/crash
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

  // HYDRATION GUARD: Shuffle only on the client to avoid Math.random() mismatch
  useEffect(() => {
    if (originalFlashcards && originalFlashcards.length > 0) {
      setCards(shuffleArray(originalFlashcards));
    }
  }, [originalFlashcards]);
  
  useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap() + 1)

    const handleSelect = () => {
        setCurrent(api.selectedScrollSnap() + 1);
        setIsFlipped(false);
    };

    api.on("select", handleSelect);
    return () => { api.off("select", handleSelect); }
  }, [api])


  const updateStreak = useCallback((userId: string, cardIndex: number) => {
    if (!firestore) return;

    setStudiedInSession(prev => {
      if (prev.has(cardIndex)) return prev;
      
      const next = new Set(prev);
      next.add(cardIndex);

      const analyticsRef = doc(firestore, 'analytics', userId);
      getDoc(analyticsRef)
        .then(analyticsSnap => {
          const todayStr = new Date().toISOString().split('T')[0];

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
          const lastActivityDate = data.lastActivityDate;
          const lastActivity = lastActivityDate ? new Date(lastActivityDate) : null;
          
          const updates: Partial<AnalyticsData> & { [key: string]: any } = { 
              flashcardsStudied: increment(1), 
              updatedAt: serverTimestamp() 
          };

          if (!lastActivity || !isToday(lastActivity)) {
              let newStreak = data.currentStreak || 0;
              if (lastActivity && isYesterday(lastActivity)) newStreak++;
              else newStreak = 1;
              
              updates.currentStreak = newStreak;
              updates.longestStreak = Math.max(data.longestStreak || 0, newStreak);
              updates.lastActivityDate = todayStr;
          }
          
          updateDoc(analyticsRef, updates).catch(error => {
              errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'update', requestResourceData: updates }));
          });
        })
        .catch(e => {
            // Contextual handling handled by useDoc if needed, here we just emit
        });

      return next;
    });
  }, [firestore]);

  useEffect(() => {
    if (user && api && cards.length > 0) {
      updateStreak(user.uid, api.selectedScrollSnap());
    }
  }, [current, user, api, cards.length, updateStreak]);

  const handleFlip = useCallback(() => setIsFlipped(prev => !prev), []);

  const handleShareCard = useCallback(async (card: NEETFlashcard) => {
    const shareText = `Check out this flashcard from Vidhyaly!\n\nSubject: ${subject}\nChapter: ${chapter}\n\nFront: "${card.front}"`;
    const shareUrl = window.location.href;

    try {
        if (navigator.share) {
            await navigator.share({ title: 'Vidhyaly Flashcard', text: shareText, url: shareUrl });
        } else {
            throw new Error('Fallback to clipboard');
        }
    } catch (err) {
        navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        toast({ title: 'Copied', description: 'Card details copied to clipboard.' });
    }
  }, [subject, chapter, toast]);


  if (isLoading) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[80vh] py-8 px-4">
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
        <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6 mx-auto">
            <FileQuestion className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-black text-primary mb-2 uppercase tracking-tighter">No Flashcards Found</h2>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto font-medium">
          {error ? `Curriculum Sync Error: ${error.message}` : `The flashcard bank for "${chapter}" is currently being populated by our academic team.`}
        </p>
        <Button asChild className="h-12 px-8 font-bold shadow-lg">
            <Link href={`/flashcards/neet/${subject}`}>Explore Other Chapters</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-64px)] py-8 px-4">
      <div className="w-full max-w-lg mb-6 flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild className="hover:bg-secondary font-bold">
          <Link href={`/flashcards/neet/${subject}`} className="flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" /> Exit Session
          </Link>
        </Button>
        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] bg-secondary/50 px-3 py-1 rounded-full border">
          {count > 0 ? `Card ${current} / ${count}` : ''}
        </p>
      </div>

      <Carousel setApi={setApi} className="w-full max-w-lg">
        <CarouselContent>
          {cards.map((card, index) => (
            <CarouselItem key={card.id || index}>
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
      
      <div className="flex w-full max-w-xs sm:max-w-sm items-center justify-center gap-4 mt-8">
        <Button variant="outline" size="lg" onClick={() => api?.scrollPrev()} disabled={!api?.canScrollPrev()} className="rounded-xl border-2">
          Previous
        </Button>
        <Button variant="secondary" size="lg" onClick={handleFlip} className="w-full font-black uppercase tracking-widest text-xs h-14 rounded-xl shadow-lg active:scale-95 transition-all">
          Flip Card
        </Button>
        <Button variant="outline" size="lg" onClick={() => api?.scrollNext()} disabled={!api?.canScrollNext()} className="rounded-xl border-2">
          Next
        </Button>
      </div>
    </div>
  );
}
