'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WhiteboardLessonOutput, WhiteboardElement, UserProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, SkipBack, SkipForward, RefreshCw, Mic, Loader2 } from 'lucide-react';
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
    <div className="relative w-full h-full bg-secondary rounded-lg overflow-hidden border shadow-inner">
        {elements.map((el, index) => (
            <div
                key={index}
                className={cn(
                    "absolute transition-all duration-500 ease-in-out animate-fade-in-up",
                    el.type === 'text' ? 'text-foreground' : 'text-accent',
                    'text-lg md:text-xl'
                )}
                style={{
                    left: `${el.position.x}%`,
                    top: `${el.position.y}%`,
                    transform: 'translate(-50%, -50%)',
                }}
            >
                {el.type === 'text' && <p>{el.content}</p>}
                {el.type === 'formula' && <code className="font-mono p-2 bg-background/50 rounded-md">{el.latex}</code>}
            </div>
        ))}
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
    const [activeElements, setActiveElements] = useState<WhiteboardElement[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);

    const audioRef = useRef<HTMLAudioElement | null>(null);

    const progressRef = useMemo(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'progress', `${user.uid}_${lesson.lessonId}`);
    }, [firestore, user, lesson.lessonId]);

    const { data: userProgress, isLoading: isProgressLoading } = useDoc<UserProgress>(progressRef);

    useEffect(() => {
        if (userProgress && !isProgressLoading) {
            setCurrentStep(userProgress.currentStep);
        }
    }, [userProgress, isProgressLoading]);


    // Update active elements when step changes
    useEffect(() => {
        if (lesson && lesson.steps.length > 0) {
            const currentAndPreviousElements = lesson.steps
                .slice(0, currentStep + 1)
                .flatMap(step => step.elements);
            setActiveElements(currentAndPreviousElements);
        }
    }, [currentStep, lesson]);

    // Save progress
    const saveProgress = useCallback(() => {
        if (!user || !progressRef) return;
        const progressData = {
            lessonId: lesson.lessonId,
            currentStep: currentStep,
            completed: currentStep === lesson.steps.length - 1,
            lastUpdated: serverTimestamp(),
        };
        // Non-blocking write
        setDoc(progressRef, progressData, { merge: true }).catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: progressRef.path,
                operation: 'update',
                requestResourceData: progressData,
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }, [user, progressRef, currentStep, lesson.lessonId, lesson.steps.length]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            if(!isProgressLoading) saveProgress();
        }, 1000);
        return () => clearTimeout(debounceTimer);
    }, [currentStep, saveProgress, isProgressLoading]);


    // Playback logic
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
            audioRef.current = new Audio(audioData.media);
            
            audioRef.current.onended = () => {
                if (currentStep < lesson.steps.length - 1) {
                    setCurrentStep(prev => prev + 1);
                } else {
                    setIsPlaying(false);
                    setIsFinished(true);
                }
            };
            audioRef.current.play();
        } catch (error) {
            console.error("TTS Error:", error);
            toast({ variant: 'destructive', title: 'Audio Error', description: "Could not generate or play audio."});
            setIsPlaying(false);
        } finally {
            setIsGeneratingAudio(false);
        }
    }, [currentStep, lesson.steps, toast]);

    useEffect(() => {
        if (isPlaying && !isGeneratingAudio) {
            playNextStep();
        }
    }, [isPlaying, currentStep, playNextStep, isGeneratingAudio]);

    // Controls
    const handlePlay = () => {
        if (isFinished) {
            setCurrentStep(0);
            setIsFinished(false);
        }
        setIsPlaying(true);
    };

    const handlePause = () => {
        setIsPlaying(false);
        audioRef.current?.pause();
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
        <div className="w-full h-full flex flex-col gap-4">
            <div className="flex-grow aspect-video">
                 <Whiteboard elements={activeElements} />
            </div>

            <Card className="flex-shrink-0">
                <CardContent className="p-4">
                    <p className="text-center text-muted-foreground min-h-[40px]">
                        {isGeneratingAudio ? <Loader2 className="inline-block animate-spin"/> : currentVoiceText}
                    </p>
                    <div className="flex items-center gap-4 mt-4">
                        <Button onClick={handlePrev} variant="ghost" size="icon" disabled={currentStep === 0}>
                            <SkipBack />
                        </Button>
                        <Slider
                            value={[currentStep]}
                            max={lesson.steps.length - 1}
                            step={1}
                            onValueChange={handleSliderChange}
                        />
                         <Button onClick={handleNext} variant="ghost" size="icon" disabled={currentStep === lesson.steps.length - 1}>
                            <SkipForward />
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="flex items-center justify-center gap-4">
                 {isPlaying ? (
                    <Button size="lg" onClick={handlePause}><Pause className="mr-2" /> Pause</Button>
                ) : (
                    <Button size="lg" onClick={handlePlay}>
                        {isFinished ? <RefreshCw className="mr-2" /> : <Play className="mr-2" />}
                        {isFinished ? 'Replay' : 'Play'}
                    </Button>
                )}
                <Button size="lg" variant="outline" disabled>
                    <Mic className="mr-2" /> Ask a Question
                </Button>
            </div>
        </div>
    );
}
