
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { collection, query, where, doc, getDoc, setDoc, updateDoc, increment, serverTimestamp, type Firestore } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { useCollection } from '@/firebase/firestore/use-collection';
import { NEETMCQ, AnalyticsData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, XCircle, ChevronRight, Repeat, Trophy, Share2, ChevronLeft, FileQuestion } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { isToday, isYesterday } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

const shuffleArray = <T,>(array: T[] | null | undefined): T[] => {
  if (!array || array.length === 0) return [];
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function MCQPracticePage() {
  const params = useParams();
  const router = useRouter();
  const subject = params.subject as string;
  const chapter = decodeURIComponent(params.chapter as string);
  const { toast } = useToast();

  const [firestore, setFirestore] = useState<Firestore | null>(null);
  const { user } = useUser();

  useEffect(() => {
    const services = getFirebaseServices();
    setFirestore(services.firestore);
  }, []);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [shuffledMCQs, setShuffledMCQs] = useState<NEETMCQ[]>([]);

  // STABLE QUERY: Memoized to prevent infinite loop/crash
  const mcqsQuery = useMemo(() => {
    if (!firestore || !subject || !chapter) return null;
    return query(
      collection(firestore, 'mcqs'),
      where('exam', '==', 'NEET'),
      where('subject', '==', subject),
      where('chapter', '==', chapter)
    );
  }, [firestore, subject, chapter]);

  const { data: mcqs, isLoading, error } = useCollection<NEETMCQ>(mcqsQuery);

  // HYDRATION GUARD: Shuffle only on client side to avoid Math.random() desync
  useEffect(() => {
    if (mcqs && mcqs.length > 0) {
      setShuffledMCQs(shuffleArray(mcqs));
    }
  }, [mcqs]);

  const trackAnswer = useCallback((isCorrect: boolean) => {
    if (!user || !firestore) return;

    const analyticsRef = doc(firestore, 'analytics', user.uid);
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    getDoc(analyticsRef)
      .then(analyticsSnap => {
          if (!analyticsSnap.exists()) {
              const initialData: AnalyticsData = {
                  userId: user.uid,
                  mcqsAttempted: 1,
                  mcqsCorrect: isCorrect ? 1 : 0,
                  flashcardsStudied: 0,
                  currentStreak: 1,
                  longestStreak: 1,
                  lastActivityDate: todayStr,
                  updatedAt: serverTimestamp(),
              };
              setDoc(analyticsRef, initialData).catch(err => {
                  errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'create', requestResourceData: initialData }));
              });
              return;
          }

          const data = analyticsSnap.data() as AnalyticsData;
          const lastActivityDate = data.lastActivityDate;
          const lastActivity = lastActivityDate ? new Date(lastActivityDate) : null;
          
          const updates: Partial<AnalyticsData> & { [key: string]: any } = {
              mcqsAttempted: increment(1),
              mcqsCorrect: isCorrect ? increment(1) : increment(0),
              updatedAt: serverTimestamp(),
          };

          if (!lastActivity || !isToday(lastActivity)) {
              let newStreak = data.currentStreak || 0;
              if (lastActivity && isYesterday(lastActivity)) {
                  newStreak++;
              } else {
                  newStreak = 1;
              }
              updates.currentStreak = newStreak;
              updates.longestStreak = Math.max(data.longestStreak || 0, newStreak);
              updates.lastActivityDate = todayStr;
          }

          updateDoc(analyticsRef, updates).catch(err => {
               errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'update', requestResourceData: updates }));
          });

      })
      .catch(err => {
          // Handled by FirebaseErrorListener if needed
      });
  }, [user, firestore]);
  
  const handleOptionSelect = (optionIndex: number) => {
    if (isAnswered || shuffledMCQs.length === 0) return;

    const isCorrect = optionIndex === shuffledMCQs[currentQuestionIndex].correctIndex;
    setIsAnswered(true);
    setSelectedOption(optionIndex);
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    trackAnswer(isCorrect);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < shuffledMCQs.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setIsAnswered(false);
      setSelectedOption(null);
    } else {
      setShowResults(true);
    }
  };
  
  const handleRestart = () => {
    setShowResults(false);
    setScore(0);
    setCurrentQuestionIndex(0);
    setIsAnswered(false);
    setSelectedOption(null);
    // Re-shuffle for variety on restart
    setShuffledMCQs(shuffleArray(mcqs));
  };


  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl py-12 px-4 sm:py-16">
        <Skeleton className="h-10 w-full mb-6 rounded-full" />
        <Skeleton className="h-48 w-full mb-8 rounded-2xl" />
        <div className="space-y-4">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !mcqs || mcqs.length === 0) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4 text-center">
        <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6 mx-auto">
            <FileQuestion className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-black text-primary mb-2 uppercase tracking-tighter">Practice Bank Empty</h2>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto font-medium">
          {error ? `Curriculum Sync Error: ${error.message}` : `We haven't added MCQs for "${chapter}" yet. Check back soon for high-yield questions.`}
        </p>
        <Button asChild className="h-12 px-8 font-bold shadow-lg">
          <Link href={`/practice/neet/${subject}`}>Explore Other Topics</Link>
        </Button>
      </div>
    );
  }

  // RENDER GUARD: Safe access to current question
  const currentQuestion = shuffledMCQs[currentQuestionIndex];
  if (!currentQuestion) return null;

  const progress = ((currentQuestionIndex + 1) / shuffledMCQs.length) * 100;

  if (showResults) {
    const accuracy = Math.round((score / shuffledMCQs.length) * 100);
    const isPerfectScore = accuracy === 100 && shuffledMCQs.length >= 5;
    
    const handleShareAchievement = async () => {
        const shareText = `I got a perfect score on the ${chapter} quiz on Vidhyaly! 🏆`;
        const shareUrl = window.location.href;
        const shareData = {
            title: 'Vidhyaly Achievement!',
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
            navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
            toast({
                title: 'Achievement Copied',
                description: 'Could not open share dialog. Copied to clipboard instead!',
            });
        }
    };

    return (
      <div className="container mx-auto flex items-center justify-center min-h-[calc(100vh-150px)] py-8 px-4">
        <div className="w-full max-w-md flex flex-col items-center">
            <Card className="w-full text-center shadow-soft border-none bg-background">
            <CardHeader>
                <div className="mx-auto bg-yellow-100 rounded-full p-4 w-fit shadow-inner">
                <Trophy className="w-10 h-10 text-yellow-500" />
                </div>
                <CardTitle className="text-3xl font-black mt-6 tracking-tighter text-primary">Session Complete!</CardTitle>
                <CardDescription className="font-medium">Curriculum mastery for {chapter} updated.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
                <div className="text-6xl font-black text-primary tracking-tighter">{accuracy}%</div>
                <div className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">Accuracy achieved</div>
                <div className="text-sm font-bold text-slate-600 bg-secondary/50 py-3 rounded-xl border border-dashed border-slate-200">
                    Correct Answers: {score} / {shuffledMCQs.length}
                </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3 pt-6">
                <Button onClick={handleRestart} variant="outline" className="w-full h-12 font-bold rounded-xl border-2">
                    <Repeat className="mr-2 h-4 w-4" /> Try Again
                </Button>
                <Button onClick={() => router.push(`/practice/neet/${subject}`)} className="w-full h-12 font-bold rounded-xl shadow-lg bg-primary">
                    Back to Curriculum
                </Button>
            </CardFooter>
            </Card>
            {isPerfectScore && (
                <div className="mt-6 w-full animate-in zoom-in-95 duration-500">
                    <Button onClick={handleShareAchievement} className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-black uppercase tracking-widest text-xs h-14 rounded-xl shadow-xl shadow-orange-200 transition-transform hover:scale-[1.02]">
                        <Share2 className="mr-2 h-4 w-4" /> Share Your Rank
                    </Button>
                </div>
            )}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl min-h-[calc(100vh-150px)] py-8 px-4">
        <div className="w-full mb-8">
            <div className="flex justify-between items-center mb-4">
                <Button variant="ghost" size="sm" asChild className="hover:bg-secondary font-bold">
                  <Link href={`/practice/neet/${subject}`} className="flex items-center gap-2">
                    <ChevronLeft className="h-4 w-4" /> Exit Practice
                  </Link>
                </Button>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full border">
                    Q {currentQuestionIndex + 1} / {shuffledMCQs.length}
                </p>
            </div>
            <Progress value={progress} className="w-full h-2 shadow-inner" />
        </div>

        <Card className="overflow-hidden shadow-soft border-slate-100 bg-white">
            <CardHeader className="pb-8">
                <CardTitle className="text-xl md:text-2xl leading-relaxed font-black tracking-tight text-primary">{currentQuestion.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-6">
                {currentQuestion.options.map((option, index) => {
                    const isCorrect = index === currentQuestion.correctIndex;
                    const isSelected = selectedOption === index;
                    let stateClass = 'border-slate-100 bg-slate-50/50 hover:bg-slate-100 hover:border-slate-200';

                    if (isAnswered) {
                      if (isCorrect) {
                        stateClass = 'bg-green-50 border-green-500 text-green-900 ring-2 ring-green-500 shadow-lg';
                      } else if (isSelected) {
                        stateClass = 'bg-red-50 border-red-500 text-red-900';
                      } else {
                        stateClass = 'opacity-40 grayscale-[0.5]';
                      }
                    }

                    return (
                        <Button
                            key={index}
                            variant="outline"
                            onClick={() => handleOptionSelect(index)}
                            disabled={isAnswered}
                            className={cn(
                                "flex items-center w-full h-auto justify-start text-left text-base p-5 whitespace-normal rounded-2xl border-2 transition-all duration-300",
                                "disabled:opacity-100 disabled:cursor-default font-bold",
                                stateClass
                            )}
                        >
                           <div className="shrink-0 w-6 mr-4 flex items-center justify-center">
                             {isAnswered && (isSelected || isCorrect) ? (
                               isCorrect ? (
                                 <CheckCircle className="h-6 w-6 text-green-600"/>
                               ) : (
                                 <XCircle className="h-6 w-6 text-red-600"/>
                               )
                             ) : (
                                <div className={cn("h-5 w-5 rounded-full border-2", isSelected ? "border-primary bg-primary" : "border-slate-300 bg-white")} />
                             )}
                           </div>
                           <span className="flex-1">{option}</span>
                           {isAnswered && isCorrect && !isSelected && <CheckCircle className="ml-4 h-6 w-6 text-green-600 opacity-50"/>}
                        </Button>
                    );
                })}
            </CardContent>
        </Card>

        {isAnswered && (
            <div className="mt-8 animate-in fade-in slide-in-from-top-4 duration-500">
                <Separator className="mb-8" />
                <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 opacity-[0.05]">
                        <Trophy size={80} strokeWidth={1} />
                    </div>
                    <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-primary mb-3 flex items-center gap-2">
                        <CheckCircle size={14} /> Academic Insight
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed font-medium">{currentQuestion.explanation}</p>
                </div>
            </div>
        )}
        
        <div className="mt-10 flex justify-center pb-12">
            <Button
                size="lg"
                onClick={handleNextQuestion}
                disabled={!isAnswered}
                className="w-full sm:w-auto font-black uppercase tracking-widest text-xs h-14 px-12 rounded-xl shadow-xl transition-all active:scale-95"
            >
                {currentQuestionIndex === shuffledMCQs.length - 1 ? 'Complete Assessment' : 'Next Question'}
                <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}
