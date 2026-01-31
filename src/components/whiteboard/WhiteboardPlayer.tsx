'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WhiteboardLessonOutput, WhiteboardElement, UserProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, SkipBack, SkipForward, RefreshCw, Loader2, Info, BookOpen, CheckCircle2 } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import { useDoc } from '@/firebase/firestore/use-doc';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, serverTimestamp, type Firestore } from 'firebase/firestore';
import { textToSpeech } from '@/ai/actions/text-to-speech';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';

interface WhiteboardPlayerProps {
    lesson: WhiteboardLessonOutput;
}

const Whiteboard = ({ elements }: { elements: WhiteboardElement[] }) => {
    const boardRef = useRef<HTMLDivElement>(null);

    // Auto-scroll the board to keep new elements visible
    useEffect(() => {
        if (boardRef.current) {
            boardRef.current.scrollTo({
                top: boardRef.current.scrollHeight,
                behavior: 'smooth'
            });
        }
    }, [elements]);

    return (
        <div 
            ref={boardRef}
            className="relative w-full h-full bg-[#fcfcfc] rounded-xl overflow-auto border-[16px] border-slate-900 shadow-2xl transition-all duration-500"
        >
            {/* Subtle Grid Pattern */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:20px_20px]" />
            
            <div className="min-h-full p-8 md:p-16 relative">
                {elements.map((el, index) => (
                    <div
                        key={index}
                        className={cn(
                            "absolute transition-all duration-1000 ease-out animate-in fade-in zoom-in-95 slide-in-from-bottom-1 text-center",
                            el.type === 'text' ? 'text-slate-800 font-bold' : 'text-indigo-700 font-mono italic',
                            'text-xl md:text-3xl lg:text-4xl'
                        )}
                        style={{
                            left: `${el.position.x}%`,
                            top: `${el.position.y}%`,
                            transform: 'translate(-50%, -50%)',
                            maxWidth: '80%'
                        }}
                    >
                        {el.type === 'text' && <span>{el.content}</span>}
                        {el.type === 'formula' && (
                            <div className="bg-white/80 px-6 py-3 rounded-lg border-2 border-indigo-100 shadow-sm backdrop-blur-sm">
                                <code>{el.latex}</code>
                            </div>
                        )}
                    </div>
                ))}

                {elements.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-200">
                        <BookOpen className="h-24 w-24 opacity-20 mb-4" />
                        <p className="text-3xl font-headline tracking-[0.2em] uppercase opacity-20 font-black">Waiting for Teacher</p>
                    </div>
                )}
            </div>
        </div>
    );
};


export function WhiteboardPlayer({ lesson }: WhiteboardPlayerProps) {
    const { user } = useUser();
    const { toast } = useToast();
    const [firestore, setFirestore] = useState<Firestore | null>(null);

    useEffect(() => {
        const { firestore } = getFirebaseServices();
        setFirestore(firestore);
    }, []);

    const [currentStep, setCurrentStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);

    const audioRef = useRef<HTMLAudioElement | null>(null);

    const progressRef = useMemo(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid, 'progress', lesson.lessonId);
    }, [firestore, user, lesson.lessonId]);

    const { data: userProgress } = useDoc<UserProgress>(progressRef);

    useEffect(() => {
        if (userProgress && currentStep === 0 && !isPlaying) {
            setCurrentStep(userProgress.currentStep);
        }
    }, [userProgress, isPlaying]);

    const activeElements = useMemo(() => {
        return lesson.steps
            .slice(0, currentStep + 1)
            .flatMap(step => step.elements);
    }, [currentStep, lesson.steps]);

    const saveProgress = useCallback(() => {
        if (!user || !progressRef) return;
        const isComp = currentStep === lesson.steps.length - 1;
        const progressData = {
            lessonId: lesson.lessonId,
            currentStep: currentStep,
            completed: isComp,
            lastUpdated: serverTimestamp(),
        };
        
        setDoc(progressRef, progressData, { merge: true }).catch((err) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: progressRef.path,
                operation: 'write',
                requestResourceData: progressData
            }));
        });
    }, [user, progressRef, currentStep, lesson.lessonId, lesson.steps.length]);

    useEffect(() => {
        const timer = setTimeout(saveProgress, 3000);
        return () => clearTimeout(timer);
    }, [currentStep, saveProgress]);


    const playNextStep = useCallback(async () => {
        if (currentStep >= lesson.steps.length) {
            setIsPlaying(false);
            setIsFinished(true);
            return;
        }
        
        setIsGeneratingAudio(true);
        const step = lesson.steps[currentStep];
        
        try {
            const audioData = await textToSpeech(step.voice);
            if (audioRef.current) {
                audioRef.current.pause();
            }
            
            audioRef.current = new Audio(audioData.media);
            audioRef.current.onended = () => {
                if (currentStep < lesson.steps.length - 1) {
                    setCurrentStep(prev => prev + 1);
                } else {
                    setIsPlaying(false);
                    setIsFinished(true);
                }
            };
            
            await audioRef.current.play();
        } catch (error) {
            console.error("Playback error:", error);
            setIsPlaying(false);
            toast({ variant: 'destructive', title: 'Audio Error', description: 'Could not play teacher voice.' });
        } finally {
            setIsGeneratingAudio(false);
        }
    }, [currentStep, lesson.steps, toast]);

    useEffect(() => {
        if (isPlaying && !isGeneratingAudio) {
            playNextStep();
        }
    }, [isPlaying, currentStep, playNextStep, isGeneratingAudio]);

    const handlePlay = () => {
        if (isFinished) {
            setCurrentStep(0);
            setIsFinished(false);
        }
        setIsPlaying(true);
    };

    const handlePause = () => {
        setIsPlaying(false);
        if (audioRef.current) audioRef.current.pause();
    };

    const handleNext = () => {
        handlePause();
        if (currentStep < lesson.steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
    };
    
    const handlePrev = () => {
        handlePause();
        setIsFinished(false);
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };
    
    const handleSliderChange = (value: number[]) => {
        handlePause();
        setIsFinished(value[0] === lesson.steps.length - 1);
        setCurrentStep(value[0]);
    }
    
    const currentVoiceText = lesson.steps[currentStep]?.voice || "Class Dismissed.";

    return (
        <div className="flex-1 flex flex-col gap-4 h-full overflow-hidden">
            {/* Top Board Section */}
            <div className="flex-[3] relative min-h-0">
                 <Whiteboard elements={activeElements} />
                 
                 {/* End of Lesson Overlay */}
                 {isFinished && (
                     <div className="absolute inset-0 z-20 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center animate-in fade-in zoom-in-95">
                        <Card className="max-w-md w-full shadow-2xl border-none p-4">
                            <CardContent className="p-8 text-center">
                                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle2 className="h-12 w-12" />
                                </div>
                                <h3 className="text-3xl font-bold mb-3">Topic Mastered!</h3>
                                <p className="text-muted-foreground text-sm mb-10 leading-relaxed">
                                    You have completed the lesson on <strong>{lesson.lessonId}</strong>. Your progress has been saved.
                                </p>
                                <div className="flex flex-col gap-4">
                                    <Button size="lg" onClick={() => { setCurrentStep(0); setIsFinished(false); handlePlay(); }} className="w-full bg-primary font-bold h-14 text-lg shadow-lg">
                                        <RefreshCw className="mr-2 h-5 w-5" /> Watch Again
                                    </Button>
                                    <Button variant="outline" asChild className="w-full h-12">
                                        <Link href="/live">Return to Dashboard</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                     </div>
                 )}
            </div>

            {/* Immersive Control Hub */}
            <div className="flex-1 flex flex-col gap-4 bg-white/50 dark:bg-slate-950/20 p-6 rounded-2xl border border-border/50 shadow-inner">
                {/* Teacher Caption Area - Separate from Board */}
                <div className="bg-slate-900 text-white p-5 rounded-xl shadow-xl border border-white/10 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-start gap-4">
                        <div className={cn("p-2 rounded-lg bg-accent text-accent-foreground shrink-0", isGeneratingAudio && "animate-pulse")}>
                            <Info className="h-5 w-5" />
                        </div>
                        <p className="text-base md:text-lg leading-relaxed font-medium">
                            {isGeneratingAudio ? (
                                <span className="italic opacity-70">The teacher is thinking...</span>
                            ) : currentVoiceText}
                        </p>
                    </div>
                </div>

                <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
                    <div className="flex items-center gap-6 px-2">
                        <Button onClick={handlePrev} variant="ghost" size="icon" disabled={currentStep === 0} className="h-12 w-12 rounded-full hover:bg-background shrink-0">
                            <SkipBack className="h-6 w-6" />
                        </Button>
                        
                        <div className="flex-1">
                            <Slider
                                value={[currentStep]}
                                max={lesson.steps.length - 1}
                                step={1}
                                onValueChange={handleSliderChange}
                                className="cursor-pointer"
                            />
                            <div className="flex justify-between mt-2 text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                                <span>Beginning</span>
                                <span className="text-primary font-bold">Section {currentStep + 1} / {lesson.steps.length}</span>
                                <span>Conclusion</span>
                            </div>
                        </div>

                         <Button onClick={handleNext} variant="ghost" size="icon" disabled={currentStep === lesson.steps.length - 1} className="h-12 w-12 rounded-full hover:bg-background shrink-0">
                            <SkipForward className="h-6 w-6" />
                        </Button>
                    </div>

                    <div className="flex items-center justify-center pt-2">
                        {isPlaying ? (
                            <Button size="lg" onClick={handlePause} className="rounded-full px-12 h-16 shadow-2xl hover:scale-105 transition-all bg-slate-800 text-white text-xl font-bold border-4 border-white/10">
                                <Pause className="mr-3 h-8 w-8" /> Pause Session
                            </Button>
                        ) : (
                            <Button size="lg" onClick={handlePlay} className="rounded-full px-12 h-16 shadow-2xl hover:scale-105 transition-all bg-primary text-primary-foreground text-xl font-bold border-4 border-primary/20">
                                {isFinished ? (
                                    <><RefreshCw className="mr-3 h-8 w-8" /> Watch Again</>
                                ) : (
                                    <><Play className="mr-3 h-8 w-8" /> {currentStep === 0 ? 'Start Learning' : 'Resume Lesson'}</>
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
