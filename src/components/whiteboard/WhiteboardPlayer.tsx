
'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WhiteboardLessonOutput, WhiteboardElement, UserProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, SkipBack, SkipForward, RefreshCw, Loader2, Info } from 'lucide-react';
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

const Whiteboard = ({ elements }: { elements: WhiteboardElement[] }) => (
    <div className="relative w-full h-full bg-white rounded-xl overflow-hidden border-4 border-slate-200 shadow-inner">
        {/* Board Background Texture */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://picsum.photos/seed/texture/800/600')] bg-repeat" />
        
        {elements.map((el, index) => (
            <div
                key={index}
                className={cn(
                    "absolute transition-all duration-700 ease-out animate-in fade-in zoom-in-95",
                    el.type === 'text' ? 'text-slate-800 font-medium' : 'text-blue-600 font-mono italic',
                    'text-base md:text-xl lg:text-2xl whitespace-nowrap'
                )}
                style={{
                    left: `${el.position.x}%`,
                    top: `${el.position.y}%`,
                    transform: 'translate(-50%, -50%)',
                }}
            >
                {el.type === 'text' && <p>{el.content}</p>}
                {el.type === 'formula' && (
                    <div className="flex items-center gap-2 bg-blue-50/50 px-3 py-1 rounded-lg border border-blue-100">
                        <code>{el.latex}</code>
                    </div>
                )}
            </div>
        ))}

        {elements.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300">
                <p className="text-xl font-headline tracking-widest uppercase opacity-20">Classroom Board</p>
            </div>
        )}
    </div>
);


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

    // Optimized Path: Use nested collection for inherited security /users/{uid}/progress/{lessonId}
    const progressRef = useMemo(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid, 'progress', lesson.lessonId);
    }, [firestore, user, lesson.lessonId]);

    const { data: userProgress } = useDoc<UserProgress>(progressRef);

    // Sync remote progress ONCE on load
    useEffect(() => {
        if (userProgress && currentStep === 0) {
            setCurrentStep(userProgress.currentStep);
        }
    }, [userProgress]);

    // Active elements: all elements from step 0 to currentStep
    const activeElements = useMemo(() => {
        return lesson.steps
            .slice(0, currentStep + 1)
            .flatMap(step => step.elements);
    }, [currentStep, lesson.steps]);

    // Save progress periodically with contextual error handling
    const saveProgress = useCallback(() => {
        if (!user || !progressRef) return;
        const progressData = {
            lessonId: lesson.lessonId,
            currentStep: currentStep,
            completed: currentStep === lesson.steps.length - 1,
            lastUpdated: serverTimestamp(),
        };
        
        // Use merge: true to avoid overwriting other fields if we add them later
        setDoc(progressRef, progressData, { merge: true }).catch((err) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: progressRef.path,
                operation: 'write',
                requestResourceData: progressData
            }));
        });
    }, [user, progressRef, currentStep, lesson.lessonId, lesson.steps.length]);

    useEffect(() => {
        const timer = setTimeout(saveProgress, 2000);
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
        } finally {
            setIsGeneratingAudio(false);
        }
    }, [currentStep, lesson.steps]);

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
        setCurrentStep(value[0]);
    }
    
    const currentVoiceText = lesson.steps[currentStep]?.voice || "Lesson complete.";

    return (
        <div className="flex-1 flex flex-col gap-6 min-h-0">
            <div className="flex-1 min-h-[300px]">
                 <Whiteboard elements={activeElements} />
            </div>

            <Card className="shadow-soft border-none bg-secondary/30">
                <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-6">
                        <div className="p-2 rounded-full bg-primary/10 text-primary">
                            <Info className="h-5 w-5" />
                        </div>
                        <p className="text-sm md:text-base text-slate-700 leading-relaxed min-h-[3rem]">
                            {isGeneratingAudio ? (
                                <span className="flex items-center gap-2 italic text-muted-foreground">
                                    <Loader2 className="h-4 w-4 animate-spin"/> Teacher is preparing the next point...
                                </span>
                            ) : currentVoiceText}
                        </p>
                    </div>

                    <div className="flex items-center gap-6">
                        <Button onClick={handlePrev} variant="ghost" size="icon" disabled={currentStep === 0} className="shrink-0">
                            <SkipBack className="h-5 w-5" />
                        </Button>
                        
                        <div className="flex-1 px-2">
                            <Slider
                                value={[currentStep]}
                                max={lesson.steps.length - 1}
                                step={1}
                                onValueChange={handleSliderChange}
                                className="cursor-pointer"
                            />
                            <div className="flex justify-between mt-2 text-[10px] text-muted-foreground font-mono uppercase tracking-widest">
                                <span>Start</span>
                                <span>Point {currentStep + 1} of {lesson.steps.length}</span>
                                <span>End</span>
                            </div>
                        </div>

                         <Button onClick={handleNext} variant="ghost" size="icon" disabled={currentStep === lesson.steps.length - 1} className="shrink-0">
                            <SkipForward className="h-5 w-5" />
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="flex items-center justify-center gap-4 pb-4">
                 {isPlaying ? (
                    <Button size="lg" onClick={handlePause} className="rounded-full px-8 shadow-lg">
                        <Pause className="mr-2 h-5 w-5" /> Pause Lesson
                    </Button>
                ) : (
                    <Button size="lg" onClick={handlePlay} className="rounded-full px-8 shadow-lg bg-primary hover:bg-primary/90">
                        {isFinished ? <RefreshCw className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                        {isFinished ? 'Watch Again' : 'Resume Teaching'}
                    </Button>
                )}
            </div>
        </div>
    );
}
