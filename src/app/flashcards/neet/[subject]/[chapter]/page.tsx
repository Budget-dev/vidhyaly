'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { collection, query, where, orderBy, doc, getDoc, setDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { NEETFlashcard } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Flashcard } from '@/components/flashcards/Flashcard';
import { ChevronLeft, ChevronRight, Shuffle, BrainCircuit } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { isToday, isYesterday } from 'date-fns';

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

  const [shuffledCards, setShuffledCards] = useState<NEETFlashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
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

  const { data: flashcards, isLoading, error } = useCollection<NEETFlashcard>(flashcardsQuery);

  useEffect(() => {
    if (flashcards && flashcards.length > 0) {
      setShuffledCards(shuffleArray(flashcards));
    }
  }, [flashcards]);

  const updateStreak = async (userId: string) => {
    if (!firestore) return;
    const analyticsRef = doc(firestore, 'analytics', userId);
    const analyticsSnap = await getDoc(analyticsRef);

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (!analyticsSnap.exists()) {
      await setDoc(analyticsRef, {
        userId,
        mcqsAttempted: 0,
        mcqsCorrect: 0,
        flashcardsStudied: 1,
        currentStreak: 1,
        longestStreak: 1,
        lastActivityDate: todayStr,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const data = analyticsSnap.data();
    const lastActivity = new Date(data.lastActivityDate);

    if (isToday(lastActivity)) {
        await updateDoc(analyticsRef, { flashcardsStudied: increment(1), updatedAt: serverTimestamp() });
        return; // Already active today, just increment count
    }

    let newStreak = data.currentStreak;
    if (isYesterday(lastActivity)) {
        newStreak++;
    } else {
        newStreak = 1; // Streak broken
    }
    
    await updateDoc(analyticsRef, {
        flashcardsStudied: increment(1),
        currentStreak: newStreak,
        longestStreak: Math.max(data.longestStreak || 0, newStreak),
        lastActivityDate: todayStr,
        updatedAt: serverTimestamp()
    });
  };

  useEffect(() => {
    if (user && shuffledCards.length > 0 && !studiedInSession.has(currentIndex)) {
      updateStreak(user.uid);
      setStudiedInSession(prev => new Set(prev).add(currentIndex));
    }
  }, [currentIndex, user, shuffledCards, studiedInSession, firestore]);

  const changeCard = (newIndex: number) => {
    setIsFlipped(false);
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex(newIndex);
      setIsAnimating(false);
    }, 200);
  };

  const handleNext = () => {
    changeCard((currentIndex + 1) % shuffledCards.length);
  };

  const handlePrev = () => {
    changeCard((currentIndex - 1 + shuffledCards.length) % shuffledCards.length);
  };
  
  const handleShuffle = () => {
    setIsFlipped(false);
    setIsAnimating(true);
    setTimeout(() => {
      setShuffledCards(shuffleArray(shuffledCards));
      setCurrentIndex(0);
      setIsAnimating(false);
      setStudiedInSession(new Set()); // Reset session tracking on shuffle
    }, 200);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4">
        <Skeleton className="w-full max-w-2xl h-72 rounded-lg" />
        <div className="flex items-center gap-4 mt-8">
          <Skeleton className="h-12 w-24 rounded-md" />
          <Skeleton className="h-12 w-24 rounded-md" />
        </div>
      </div>
    );
  }

  if (error || !flashcards || flashcards.length === 0) {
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

  const currentCard = shuffledCards[currentIndex];

  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-150px)] py-8 px-4">
      <div className="w-full max-w-2xl mb-4 text-center">
        <h1 className="font-headline text-3xl font-extrabold tracking-tighter text-primary">{chapter}</h1>
        <p className="text-muted-foreground mt-1">{subject}</p>
      </div>

      <div 
        className={cn(
          "w-full max-w-2xl min-h-[18rem] h-auto mb-6 cursor-pointer transition-all duration-200",
          isAnimating ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        )}
      >
        {currentCard && (
            <Flashcard
            front={currentCard.front}
            back={currentCard.back}
            isFlipped={isFlipped}
            onClick={() => setIsFlipped(!isFlipped)}
            />
        )}
      </div>

      <div className="text-center mb-6">
        <p className="text-muted-foreground font-semibold">
          Card {currentIndex + 1} of {shuffledCards.length}
        </p>
      </div>
      
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button variant="outline" size="lg" onClick={handlePrev}>
          <ChevronLeft className="mr-2 h-5 w-5" /> Previous
        </Button>
        <Button variant="outline" size="icon" onClick={handleShuffle}>
          <Shuffle className="h-5 w-5" />
          <span className="sr-only">Shuffle</span>
        </Button>
        <Button variant="outline" size="lg" onClick={handleNext}>
          Next <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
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
