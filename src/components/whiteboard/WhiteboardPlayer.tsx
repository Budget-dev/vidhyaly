'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WhiteboardLessonOutput, WhiteboardElement, UserProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { 
    Play, Pause, SkipBack, SkipForward, RefreshCw, 
    BookOpen, CheckCircle2, Volume2, Layout,
    ArrowRight
} from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, serverTimestamp, type Firestore } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';

interface WhiteboardPlayerProps {
    lesson: WhiteboardLessonOutput;
}

const Whiteboard = ({ elements }: { elements: WhiteboardElement[] }) => {
    const boardRef = useRef<HTMLDivElement>(null);

    // Calculate dynamic height based on max Y coordinate to restore scrolling
    const surfaceHeight = useMemo(() => {
        const maxY = elements.reduce((max, el) => Math.max(max, el.position.y), 0);
        // Ensure at least 100% height, and add a buffer for the last element
        return Math.max(100, maxY + 20);
    }, [elements]);

    // Auto-scroll the board internally when elements are added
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
            className="relative w-full h-full bg-white rounded-2xl overflow-auto border-[12px] border-slate-900 shadow-2xl transition-all duration-500"
        >
            {/* Dot grid pattern for professional whiteboard feel */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:24px_24px] z-0" />
            
            <div 
                className="relative w-full p-8 md:p-12 z-10"
                style={{ height: `${surfaceHeight}%`, minHeight: '100%' }}
            >
                {elements.map((el, index) => {
                    // SAFETY BUFFER: Force AI coordinates into a safe central zone to prevent clipping
                    const safeX = Math.max(15, Math.min(85, el.position.x));
                    
                    return (
                        <div
                            key={index}
                            className={cn(
                                "absolute transition-all duration-1000 ease-out animate-in fade-in zoom-in-95 slide-in-from-bottom-2 text-center break-words",
                                el.type === 'text' ? 'text-slate-800 font-bold' : 'text-blue-700 font-mono italic',
                                'text-[10px] sm:text-xs md:text-sm lg:text-base'
                            )}
                            style={{
                                left: `${safeX}%`,
                                top: `${el.position.y}%`,
                                transform: 'translate(-50%, -50%)',
                                maxWidth: '85%',
                                width: 'max-content'
                            }}
                        >
                            {el.type === 'text' && <span>{el.content}</span>}
                            {el.type === 'formula' && (
                                <div className="bg-blue-50/50 px-3 py-1.5 md:px-4 md:py-2 rounded-lg border border-blue-100 shadow-sm backdrop-blur-sm">
                                    <code className="text-blue-800 font-bold">{el.latex}</code>
                                </div>
                            )}
                        </div>
                    );
                })}

                {elements.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-200">
                        <BookOpen className="h-24 w-24 md:h-32 md:w-32 opacity-10 mb-4" />
                        <p className="text-xl md:text-2xl font-bold tracking-[0.3em] uppercase opacity-10">Classroom Standby</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export function WhiteboardPlayer({ lesson }: WhiteboardPlayerProps) {
    const { user } = useUser();
    const [firestore, setFirestore] = useState<Firestore | null>(null);

    useEffect(() => {
        const { firestore } = getFirebaseServices();
        setFirestore(firestore);
    }, []);

    const [currentStep, setCurrentStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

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
    }, [user, progressRef, currentStep, lesson.lessonId]);

    useEffect(() => {
        const timer = setTimeout(saveProgress, 3000);
        return () => clearTimeout(timer);
    }, [currentStep, saveProgress]);

    const playNextStep = useCallback(() => {
        if (currentStep >= lesson.steps.length) {
            setIsPlaying(false);
            setIsFinished(true);
            return;
        }
        
        const step = lesson.steps[currentStep];
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(step.voice);
        utterance.rate = 0.95;
        utterance.pitch = 1.0;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
            setIsSpeaking(false);
            if (isPlaying) {
                if (currentStep < lesson.steps.length - 1) {
                    setCurrentStep(prev => prev + 1);
                } else {
                    setIsPlaying(false);
                    setIsFinished(true);
                }
            }
        };

        window.speechSynthesis.speak(utterance);
    }, [currentStep, lesson.steps, isPlaying]);

    useEffect(() => {
        if (isPlaying && !isSpeaking) {
            playNextStep();
        }
    }, [isPlaying, isSpeaking, playNextStep]);

    useEffect(() => {
        return () => window.speechSynthesis.cancel();
    }, []);

    const handlePlay = () => {
        if (isFinished) {
            setCurrentStep(0);
            setIsFinished(false);
        }
        setIsPlaying(true);
    };

    const handlePause = () => {
        setIsPlaying(false);
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    const handlePrev = () => {
        handlePause();
        setIsFinished(false);
        if (currentStep > 0) setCurrentStep(prev => prev - 1);
    };

    const handleNext = () => {
        handlePause();
        if (currentStep < lesson.steps.length - 1) setCurrentStep(prev => prev + 1);
    };
    
    const handleStepJump = (idx: number) => {
        handlePause();
        setIsFinished(idx === lesson.steps.length - 1);
        setCurrentStep(idx);
    };

    const currentVoiceText = lesson.steps[currentStep]?.voice || "Session ended.";

    return (
        <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden p-4 md:p-6 gap-6">
            
            {/* Whiteboard Main Panel */}
            <div className="flex-[3] flex flex-col gap-4 min-h-0">
                <div className="flex-1 relative min-h-0">
                    <Whiteboard elements={activeElements} />
                    
                    {/* Lesson Complete Overlay - Optimized Visibility */}
                    {isFinished && (
                        <div className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-md flex items-center justify-center animate-in fade-in zoom-in-95 rounded-2xl p-4">
                            <Card className="max-w-xs w-full border-none shadow-2xl">
                                <CardContent className="pt-8 text-center px-6">
                                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border-2 border-white">
                                        <CheckCircle2 className="h-8 w-8" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-900 mb-1">Session Complete!</h3>
                                    <p className="text-slate-500 text-xs mb-6 leading-relaxed font-medium">
                                        You've mastered this topic. Your progress has been saved.
                                    </p>
                                    <div className="grid grid-cols-1 gap-2">
                                        <Button onClick={() => { handleStepJump(0); handlePlay(); }} size="lg" className="w-full bg-blue-600 hover:bg-blue-700 h-12 font-bold text-base rounded-xl shadow-xl transition-all active:scale-95">
                                            <RefreshCw className="mr-2 h-4 w-4" /> Watch Again
                                        </Button>
                                        <Button variant="outline" asChild className="w-full h-10 rounded-xl">
                                            <Link href="/live">Exit Classroom</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>

                {/* Bottom Control Bar */}
                <div className="h-20 md:h-24 bg-white rounded-2xl shadow-lg border border-slate-200 px-4 md:px-6 flex items-center gap-4 md:gap-6">
                    <div className="flex items-center gap-1 md:gap-2">
                        <Button onClick={handlePrev} variant="ghost" size="icon" disabled={currentStep === 0} className="rounded-full h-10 w-10 md:h-12 md:w-12 hover:bg-slate-100">
                            <SkipBack className="h-5 w-5 md:h-6 md:w-6" />
                        </Button>
                        
                        {isPlaying ? (
                            <Button onClick={handlePause} className="rounded-full h-12 w-12 md:h-14 md:w-14 bg-slate-900 hover:bg-slate-800 shadow-xl transition-all active:scale-90">
                                <Pause className="h-6 w-6 md:h-8 md:w-8" />
                            </Button>
                        ) : (
                            <Button onClick={handlePlay} className="rounded-full h-12 w-12 md:h-14 md:w-14 bg-blue-600 hover:bg-blue-700 shadow-xl transition-all active:scale-90">
                                <Play className="ml-1 h-6 w-6 md:h-8 md:w-8" />
                            </Button>
                        )}

                        <Button onClick={handleNext} variant="ghost" size="icon" disabled={currentStep === lesson.steps.length - 1} className="rounded-full h-10 w-10 md:h-12 md:w-12 hover:bg-slate-100">
                            <SkipForward className="h-5 w-5 md:h-6 md:w-6" />
                        </Button>
                    </div>

                    <div className="flex-1">
                        <Slider
                            value={[currentStep]}
                            max={lesson.steps.length - 1}
                            step={1}
                            onValueChange={(val) => handleStepJump(val[0])}
                            className="cursor-pointer"
                        />
                        <div className="flex justify-between mt-2 text-[8px] md:text-[9px] font-black uppercase text-slate-400 tracking-widest">
                            <span>Intro</span>
                            <span className="text-blue-600 font-bold">Progress: {Math.round((currentStep / (lesson.steps.length - 1)) * 100)}%</span>
                            <span>Conclusion</span>
                        </div>
                    </div>

                    <div className="hidden md:block">
                        <Button variant="outline" size="sm" onClick={() => handleStepJump(0)} className="rounded-lg gap-2 text-xs font-bold border-slate-200">
                            <RefreshCw className="h-3 w-3" /> Start Over
                        </Button>
                    </div>
                </div>
            </div>

            {/* Sidebar Controls & Teacher Panel */}
            <div className="flex-1 flex flex-col gap-6 overflow-hidden min-w-[280px] md:min-w-[320px]">
                
                {/* Teacher's Voice Box */}
                <Card className="bg-white border-slate-200 shadow-md rounded-2xl overflow-hidden flex flex-col max-h-[30%] lg:max-h-[40%]">
                    <div className="bg-slate-900 px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Volume2 className="h-4 w-4 text-blue-400" />
                            <span className="text-[10px] font-black text-white uppercase tracking-wider">Teacher Transcript</span>
                        </div>
                        {isSpeaking && <div className="flex gap-0.5"><div className="w-1 h-3 bg-blue-400 animate-pulse" /><div className="w-1 h-3 bg-blue-400 animate-pulse delay-75" /><div className="w-1 h-3 bg-blue-400 animate-pulse delay-150" /></div>}
                    </div>
                    <CardContent className="p-4 overflow-y-auto bg-slate-50 flex-1">
                        <p className="text-xs md:text-sm font-medium leading-relaxed text-slate-700 italic">
                            "{currentVoiceText}"
                        </p>
                    </CardContent>
                </Card>

                {/* Progress Roadmap */}
                <Card className="bg-white border-slate-200 shadow-md rounded-2xl flex-1 flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                        <Layout className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-bold text-slate-900">Lesson Roadmap</span>
                    </div>
                    <CardContent className="p-4 overflow-y-auto space-y-3 flex-1 custom-scrollbar">
                        {lesson.steps.map((step, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleStepJump(idx)}
                                className={cn(
                                    "w-full flex items-center gap-4 p-3 rounded-xl transition-all text-left group",
                                    idx === currentStep 
                                        ? "bg-blue-50 border border-blue-100" 
                                        : idx < currentStep 
                                            ? "bg-slate-50/50 grayscale opacity-60 hover:opacity-100" 
                                            : "hover:bg-slate-50"
                                )}
                            >
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors shadow-sm",
                                    idx === currentStep ? "bg-blue-600 text-white" : "bg-white text-slate-400 border"
                                )}>
                                    {idx < currentStep ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={cn(
                                        "text-xs font-bold leading-tight truncate",
                                        idx === currentStep ? "text-blue-900" : "text-slate-600"
                                    )}>
                                        Step {idx + 1}
                                    </p>
                                    <p className="text-[10px] text-slate-400 truncate font-medium">
                                        {step.elements.length} components
                                    </p>
                                </div>
                                {idx === currentStep && <Play className="h-3 w-3 text-blue-600 animate-pulse" />}
                            </button>
                        ))}
                    </CardContent>
                    
                    {/* Recommended Resource Footer */}
                    <div className="p-4 bg-slate-50 border-t border-slate-100">
                        <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:bg-blue-50 transition-colors group">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                                <BookOpen className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] font-black text-blue-600 uppercase">Related Quiz</p>
                                <p className="text-[11px] font-bold text-slate-900 group-hover:text-blue-700 transition-colors">Test This Topic</p>
                            </div>
                            <ArrowRight className="h-3 w-3 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
