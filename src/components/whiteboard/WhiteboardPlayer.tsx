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
            className="relative w-full h-full bg-white rounded-2xl overflow-auto border-[12px] border-slate-800 shadow-2xl transition-all duration-500"
        >
            {/* Real Classroom Board Texture */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://picsum.photos/seed/board/1200/800')] bg-cover" />
            
            <div className="min-h-full p-12 relative">
                {elements.map((el, index) => (
                    <div
                        key={index}
                        className={cn(
                            "absolute transition-all duration-1000 ease-out animate-in fade-in zoom-in-90 slide-in-from-bottom-2",
                            el.type === 'text' ? 'text-slate-900 font-semibold' : 'text-blue-700 font-mono italic',
                            'text-xl md:text-3xl lg:text-4xl'
                        )}
                        style={{
                            left: `${el.position.x}%`,
                            top: `${el.position.y}%`,
                            transform: 'translate(-50%, -50%)',
                        }}
                    >
                        {el.type === 'text' && <span>{el.content}</span>}
                        {el.type === 'formula' && (
                            <div className="bg-blue-50/80 px-4 py-2 rounded-xl border-2 border-blue-200/50 backdrop-blur-sm">
                                <code>{el.latex}</code>
                            </div>
                        )}
                    </div>
                ))}

                {elements.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300">
                        <BookOpen className="h-20 w-20 opacity-10 mb-4" />
                        <p className="text-2xl font-headline tracking-widest uppercase opacity-10 font-bold">Classroom Ready</p>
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
        <div className="flex-1 flex flex-col gap-6 h-full overflow-hidden">
            {/* Top Board Section */}
            <div className="flex-1 relative min-h-0">
                 <Whiteboard elements={activeElements} />
                 
                 {/* Teacher Caption Overlay */}
                 <div className="absolute top-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-10 pointer-events-none">
                    <div className="bg-slate-900/90 text-white p-4 rounded-2xl shadow-xl backdrop-blur-md border border-white/10 animate-in fade-in slide-in-from-top-4">
                        <div className="flex items-start gap-3">
                            <div className={cn("p-1.5 rounded-full bg-accent text-accent-foreground", isGeneratingAudio && "animate-pulse")}>
                                <Info className="h-4 w-4" />
                            </div>
                            <p className="text-sm md:text-base leading-relaxed font-medium">
                                {isGeneratingAudio ? (
                                    <span className="italic opacity-70">The teacher is thinking...</span>
                                ) : currentVoiceText}
                            </p>
                        </div>
                    </div>
                 </div>

                 {/* End of Lesson Overlay */}
                 {isFinished && (
                     <div className="absolute inset-0 z-20 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center animate-in fade-in zoom-in-95">
                        <Card className="max-w-sm w-full shadow-2xl border-none">
                            <CardContent className="p-8 text-center">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 className="h-10 w-10" />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">Lesson Complete!</h3>
                                <p className="text-muted-foreground text-sm mb-8">You've mastered this topic. Great job keeping focus!</p>
                                <div className="flex flex-col gap-3">
                                    <Button size="lg" onClick={() => { setCurrentStep(0); setIsFinished(false); handlePlay(); }} className="w-full bg-primary font-bold py-6">
                                        <RefreshCw className="mr-2 h-5 w-5" /> Watch Again
                                    </Button>
                                    <Button variant="ghost" asChild className="w-full">
                                        <Link href="/live">Return to Classroom</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                     </div>
                 )}
            </div>

            {/* Immersive Control Center */}
            <div className="flex-shrink-0 bg-secondary/20 p-6 rounded-3xl border-t border-white/10 backdrop-blur-sm shadow-soft">
                <div className="max-w-4xl mx-auto flex flex-col gap-6">
                    <div className="flex items-center gap-6">
                        <Button onClick={handlePrev} variant="ghost" size="icon" disabled={currentStep === 0} className="h-12 w-12 rounded-full hover:bg-background">
                            <SkipBack className="h-6 w-6" />
                        </Button>
                        
                        <div className="flex-1 px-4">
                            <Slider
                                value={[currentStep]}
                                max={lesson.steps.length - 1}
                                step={1}
                                onValueChange={handleSliderChange}
                                className="cursor-pointer"
                            />
                            <div className="flex justify-between mt-3 text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                                <span>Start of Lesson</span>
                                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full">Section {currentStep + 1} of {lesson.steps.length}</span>
                                <span>Conclusion</span>
                            </div>
                        </div>

                         <Button onClick={handleNext} variant="ghost" size="icon" disabled={currentStep === lesson.steps.length - 1} className="h-12 w-12 rounded-full hover:bg-background">
                            <SkipForward className="h-6 w-6" />
                        </Button>
                    </div>

                    <div className="flex items-center justify-center gap-4">
                        {isPlaying ? (
                            <Button size="lg" onClick={handlePause} className="rounded-2xl px-10 h-14 shadow-lg hover:scale-105 transition-transform bg-slate-800 text-white font-bold">
                                <Pause className="mr-3 h-6 w-6" /> Pause Session
                            </Button>
                        ) : (
                            <Button size="lg" onClick={handlePlay} className="rounded-2xl px-10 h-14 shadow-xl hover:scale-105 transition-transform bg-primary text-primary-foreground font-bold">
                                {isFinished ? (
                                    <><RefreshCw className="mr-3 h-6 w-6" /> Watch Again</>
                                ) : (
                                    <><Play className="mr-3 h-6 w-6" /> {currentStep === 0 ? 'Start Learning' : 'Resume Teaching'}</>
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
