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
import { CheckCircle, XCircle, ChevronRight, Repeat, Trophy, Share2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { isToday, isYesterday } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

const shuffleArray = <T,>(array: T[]): T[] => {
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

  const [shuffledMCQs, setShuffledMCQs] = useState<NEETMCQ[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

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
          const lastActivity = new Date(data.lastActivityDate);
          const updates: Partial<AnalyticsData> & { [key: string]: any } = {
              mcqsAttempted: increment(1),
              mcqsCorrect: isCorrect ? increment(1) : increment(0),
              updatedAt: serverTimestamp(),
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

          updateDoc(analyticsRef, updates).catch(err => {
               errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'update', requestResourceData: updates }));
          });

      })
      .catch(err => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({ path: analyticsRef.path, operation: 'get' }));
      });
  }, [user, firestore]);
  
  const handleOptionSelect = (optionIndex: number) => {
    if (isAnswered) return;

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
    if(mcqs) setShuffledMCQs(shuffleArray(mcqs));
  };


  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl py-12 px-4 sm:py-16">
        <Skeleton className="h-8 w-3/4 mb-4" />
        <Skeleton className="h-4 w-1/2 mb-8" />
        <Skeleton className="h-14 w-full mb-4" />
        <Skeleton className="h-14 w-full mb-4" />
        <Skeleton className="h-14 w-full mb-4" />
        <Skeleton className="h-14 w-full" />
      </div>
    );
  }

  if (error || !mcqs || mcqs.length === 0) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4 text-center">
        <h2 className="text-2xl font-semibold text-primary mb-2">No MCQs Found</h2>
        <p className="text-muted-foreground mb-6">
          {error ? `An error occurred: ${error.message}` : `MCQs for "${chapter}" are not available yet.`}
        </p>
        <Button asChild>
          <Link href={`/practice/neet/${subject}`}>Back to Chapters</Link>
        </Button>
      </div>
    );
  }
  
  if (shuffledMCQs.length === 0) {
    return (
        <div className="container mx-auto max-w-2xl py-12 px-4 sm:py-16">
            <Skeleton className="h-8 w-3/4 mb-4" />
            <Skeleton className="h-4 w-1/2 mb-8" />
            <Skeleton className="h-14 w-full mb-4" />
            <Skeleton className="h-14 w-full mb-4" />
            <Skeleton className="h-14 w-full mb-4" />
            <Skeleton className="h-14 w-full" />
        </div>
    );
  }

  const currentQuestion = shuffledMCQs[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / shuffledMCQs.length) * 100;

  if (showResults) {
    const accuracy = Math.round((score / shuffledMCQs.length) * 100);
    const isPerfectScore = accuracy === 100 && shuffledMCQs.length >= 10;
    
    const handleShareAchievement = async () => {
        const shareText = `I got a perfect score on the ${chapter} quiz on QuizletPro! 🏆`;
        const shareUrl = window.location.href;
        const shareData = {
            title: 'QuizletPro Achievement!',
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
            <Card className="w-full text-center shadow-soft">
            <CardHeader>
                <div className="mx-auto bg-yellow-100 rounded-full p-3 w-fit">
                <Trophy className="w-8 h-8 text-yellow-500" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Quiz Complete!</CardTitle>
                <CardDescription>You have finished the practice session for {chapter}.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="text-4xl sm:text-5xl font-bold">{accuracy}%</div>
                <div className="text-lg text-muted-foreground">Accuracy</div>
                <div className="text-xl font-semibold">You scored {score} out of {shuffledMCQs.length}</div>
                <p className="text-sm text-muted-foreground pt-4">More chapter-wise practice coming soon.</p>
            </CardContent>
            <CardFooter className="flex-col sm:flex-row gap-4">
                <Button variant="outline" onClick={handleRestart} className="w-full">
                <Repeat className="mr-2 h-4 w-4" /> Try Again
                </Button>
                <Button onClick={() => router.push(`/practice/neet/${subject}`)} className="w-full">
                Back to Chapters
                </Button>
            </CardFooter>
            </Card>
            {isPerfectScore && (
                <div className="mt-6 w-full">
                    <Button onClick={handleShareAchievement} className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold shadow-lg transition-transform hover:scale-105">
                        <Share2 className="mr-2 h-4 w-4" /> Share Your Achievement
                    </Button>
                </div>
            )}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl min-h-[calc(100vh-150px)] py-8 px-4">
        <div className="w-full mb-6">
            <div className="flex justify-between items-center mb-2">
                <h1 className="text-sm font-semibold text-primary">{chapter}</h1>
                <p className="text-sm font-semibold text-muted-foreground">
                    Question {currentQuestionIndex + 1} of {shuffledMCQs.length}
                </p>
            </div>
            <Progress value={progress} className="w-full" />
        </div>

        <Card className="overflow-hidden">
            <CardHeader>
                <CardTitle className="text-lg md:text-xl leading-relaxed">{currentQuestion.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                    const isCorrect = index === currentQuestion.correctIndex;
                    const isSelected = selectedOption === index;
                    let stateClass = 'border-muted bg-background hover:bg-accent/10 hover:border-accent';

                    if (isAnswered) {
                      if (isCorrect) {
                        stateClass = 'bg-green-100/80 border-green-500 text-green-900 ring-2 ring-green-500';
                      } else if (isSelected) {
                        stateClass = 'bg-red-100/80 border-red-500 text-red-900';
                      } else {
                        stateClass = 'opacity-50';
                      }
                    }

                    return (
                        <Button
                            key={index}
                            variant="outline"
                            onClick={() => handleOptionSelect(index)}
                            disabled={isAnswered}
                            className={cn(
                                "flex items-center w-full h-auto justify-start text-left text-base p-4 whitespace-normal rounded-lg border-2 transition-all duration-300",
                                "disabled:opacity-100 disabled:cursor-default",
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
                                <div className={cn("h-5 w-5 rounded-full border-2", isSelected ? "border-primary bg-primary" : "border-muted-foreground")} />
                             )}
                           </div>
                           <span className="flex-1">{option}</span>
                           {isAnswered && isCorrect && !isSelected && <CheckCircle className="ml-4 h-6 w-6 text-green-600"/>}
                        </Button>
                    );
                })}
            </CardContent>
        </Card>

        {isAnswered && (
            <>
                <Separator className="my-6" />
                <div className="p-4 bg-secondary rounded-lg">
                    <h3 className="font-bold text-lg text-primary mb-2">Explanation</h3>
                    <p className="text-muted-foreground">{currentQuestion.explanation}</p>
                </div>
            </>
        )}
        
        <div className="mt-8 flex justify-center">
            <Button
                size="lg"
                onClick={handleNextQuestion}
                disabled={!isAnswered}
                className="w-full sm:w-auto"
            >
                {currentQuestionIndex === shuffledMCQs.length - 1 ? 'Finish Quiz' : 'Next Question'}
                <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
        </div>
        
        <div className="text-center mt-12">
            <p className="text-sm text-muted-foreground">
                Note: These questions are for NEET practice based on NCERT syllabus.
            </p>
        </div>
    </div>
  );
}
