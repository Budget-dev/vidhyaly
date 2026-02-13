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

    const surfaceHeight = useMemo(() => {
        if (!elements || elements.length === 0) return 100;
        const maxY = elements.reduce((max, el) => Math.max(max, el.position.y), 0);
        return Math.max(100, maxY + 30);
    }, [elements]);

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
            className="relative w-full h-full bg-white rounded-3xl overflow-auto border-[14px] border-slate-950 shadow-2xl transition-all duration-500"
        >
            <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:32px_32px] z-0" />
            
            <div 
                className="relative w-full p-10 md:p-16 z-10"
                style={{ height: `${surfaceHeight}%`, minHeight: '100%' }}
            >
                {elements.map((el, index) => {
                    const safeX = Math.max(15, Math.min(85, el.position.x));
                    
                    return (
                        <div
                            key={index}
                            className={cn(
                                "absolute transition-all duration-1000 ease-out animate-in fade-in zoom-in-95 slide-in-from-bottom-2 text-center break-words",
                                el.type === 'text' ? 'text-slate-900 font-bold' : 'text-blue-700 font-mono italic',
                                'text-xs sm:text-sm md:text-base lg:text-lg'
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
                                <div className="bg-blue-50/80 px-4 py-2 md:px-6 md:py-3 rounded-2xl border-2 border-blue-100 shadow-lg backdrop-blur-md">
                                    <code className="text-blue-900 font-black">{el.latex}</code>
                                </div>
                            )}
                        </div>
                    );
                })}

                {elements.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-200">
                        <BookOpen className="h-32 w-32 opacity-10 mb-6" />
                        <p className="text-2xl font-black tracking-[0.4em] uppercase opacity-10">Classroom Standby</p>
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
    const [isDataLoaded, setIsDataLoaded] = useState(false);

    const progressRef = useMemo(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid, 'progress', lesson.lessonId);
    }, [firestore, user, lesson.lessonId]);

    const { data: userProgress, isLoading: isProgressLoading } = useDoc<UserProgress>(progressRef);

    useEffect(() => {
        if (!isProgressLoading) {
            if (userProgress && currentStep === 0 && !isPlaying) {
                setCurrentStep(userProgress.currentStep);
            }
            setIsDataLoaded(true);
        }
    }, [userProgress, isProgressLoading, isPlaying]);

    const activeElements = useMemo(() => {
        if (!lesson?.steps) return [];
        return lesson.steps
            .slice(0, currentStep + 1)
            .flatMap(step => step.elements || []);
    }, [currentStep, lesson]);

    const saveProgress = useCallback(() => {
        if (!user || !progressRef || !lesson) return;
        const isComp = currentStep === lesson.steps.length - 1;
        const progressData = {
            lessonId: lesson.lessonId,
            currentStep: currentStep,
            completed: isComp,
            lastUpdated: serverTimestamp(),
        };
        
        setDoc(progressRef, progressData, { merge: true }).catch((err) => {
            // Emitted by global error architecture
        });
    }, [user, progressRef, currentStep, lesson]);

    useEffect(() => {
        if (isDataLoaded) {
            const timer = setTimeout(saveProgress, 5000);
            return () => clearTimeout(timer);
        }
    }, [currentStep, saveProgress, isDataLoaded]);

    const playNextStep = useCallback(() => {
        if (!lesson?.steps || currentStep >= lesson.steps.length) {
            setIsPlaying(false);
            setIsFinished(true);
            return;
        }
        
        const step = lesson.steps[currentStep];
        if (!step) return;

        window.speechSynthesis.cancel();
        
        const cleanedVoice = step.voice.replace(/[#$%\!&*()={}\[\]<>|\\\/_\-+\*]/g, ' ');
        const utterance = new SpeechSynthesisUtterance(cleanedVoice);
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
    }, [currentStep, lesson, isPlaying]);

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
        if (currentStep < (lesson?.steps?.length || 0) - 1) setCurrentStep(prev => prev + 1);
    };
    
    const handleStepJump = (idx: number) => {
        handlePause();
        setIsFinished(lesson?.steps ? idx === lesson.steps.length - 1 : false);
        setCurrentStep(idx);
    };

    const currentVoiceText = lesson?.steps?.[currentStep]?.voice || "Session ended.";

    return (
        <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden p-4 md:p-8 gap-8">
            <div className="flex-[3] flex flex-col gap-6 min-h-0">
                <div className="flex-1 relative min-h-0">
                    <Whiteboard elements={activeElements} />
                    
                    {/* Data guard to prevent premature overlay flashes during Firestore sync */}
                    {isFinished && isDataLoaded && (
                        <div className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-md flex items-center justify-center animate-in fade-in zoom-in-95 rounded-[2.5rem] p-6">
                            <Card className="max-w-sm w-full border-none shadow-2xl bg-white p-2">
                                <CardContent className="pt-10 text-center px-8 pb-8">
                                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border-4 border-white">
                                        <CheckCircle2 className="h-10 w-10" />
                                    </div>
                                    <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tighter uppercase">Session Mastered</h3>
                                    <p className="text-slate-500 text-sm mb-10 leading-relaxed font-bold">
                                        Your academic progress for this topic has been permanently recorded.
                                    </p>
                                    <div className="grid grid-cols-1 gap-3">
                                        <Button onClick={() => { handleStepJump(0); handlePlay(); }} size="lg" className="w-full bg-blue-600 hover:bg-blue-700 h-14 font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl transition-all active:scale-95">
                                            <RefreshCw className="mr-2 h-4 w-4" /> Relive Lecture
                                        </Button>
                                        <Button variant="outline" asChild className="w-full h-12 rounded-2xl font-bold border-2">
                                            <Link href="/live">Exit Classroom</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>

                <div className="h-24 md:h-28 bg-white rounded-[2rem] shadow-2xl border border-slate-100 px-6 md:px-10 flex items-center gap-6 md:gap-10">
                    <div className="flex items-center gap-2">
                        <Button onClick={handlePrev} variant="ghost" size="icon" disabled={currentStep === 0} className="rounded-full h-12 w-12 hover:bg-slate-100">
                            <SkipBack className="h-6 w-6" />
                        </Button>
                        
                        {isPlaying ? (
                            <Button onClick={handlePause} className="rounded-full h-14 w-14 md:h-16 md:w-16 bg-slate-950 hover:bg-slate-800 shadow-2xl transition-all active:scale-90">
                                <Pause className="h-8 w-8 text-white" />
                            </Button>
                        ) : (
                            <Button onClick={handlePlay} className="rounded-full h-14 w-14 md:h-16 md:w-16 bg-blue-600 hover:bg-blue-700 shadow-2xl transition-all active:scale-90">
                                <Play className="ml-1 h-8 w-8 text-white" />
                            </Button>
                        )}

                        <Button onClick={handleNext} variant="ghost" size="icon" disabled={lesson?.steps ? currentStep === lesson.steps.length - 1 : true} className="rounded-full h-12 w-12 hover:bg-slate-100">
                            <SkipForward className="h-6 w-6" />
                        </Button>
                    </div>

                    <div className="flex-1">
                        <Slider
                            value={[currentStep]}
                            max={lesson?.steps ? lesson.steps.length - 1 : 0}
                            step={1}
                            onValueChange={(val) => handleStepJump(val[0])}
                            className="cursor-pointer"
                        />
                        <div className="flex justify-between mt-3 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                            <span>Intro</span>
                            <span className="text-blue-600">Completion: {Math.round((currentStep / ((lesson?.steps?.length || 1) - 1)) * 100)}%</span>
                            <span>Outro</span>
                        </div>
                    </div>

                    <div className="hidden md:block">
                        <Button variant="outline" size="sm" onClick={() => handleStepJump(0)} className="rounded-xl gap-2 text-[10px] font-black uppercase tracking-widest border-2 px-6 h-12">
                            <RefreshCw className="h-4 w-4" /> Start Over
                        </Button>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col gap-8 overflow-hidden min-w-[300px] md:min-w-[360px]">
                <Card className="bg-white border-none shadow-soft rounded-[2rem] overflow-hidden flex flex-col max-h-[35%] lg:max-h-[45%] border-t-[10px] border-slate-950">
                    <div className="bg-slate-950 px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Volume2 className="h-5 w-5 text-blue-400" />
                            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Live Transcript</span>
                        </div>
                        {isSpeaking && <div className="flex gap-1"><div className="w-1 h-4 bg-blue-400 animate-pulse" /><div className="w-1 h-4 bg-blue-400 animate-pulse delay-100" /><div className="w-1 h-4 bg-blue-400 animate-pulse delay-200" /></div>}
                    </div>
                    <CardContent className="p-6 overflow-y-auto bg-slate-50/50 flex-1">
                        <p className="text-sm md:text-base font-bold leading-relaxed text-slate-800 italic">
                            "{currentVoiceText}"
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-none shadow-soft rounded-[2rem] flex-1 flex flex-col overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex items-center gap-3">
                        <Layout className="h-5 w-5 text-blue-600" />
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">Curriculum Index</span>
                    </div>
                    <CardContent className="p-4 overflow-y-auto space-y-3 flex-1 custom-scrollbar">
                        {lesson?.steps?.map((step, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleStepJump(idx)}
                                className={cn(
                                    "w-full flex items-center gap-5 p-4 rounded-2xl transition-all text-left group",
                                    idx === currentStep 
                                        ? "bg-blue-50 border-2 border-blue-100 shadow-inner" 
                                        : idx < currentStep 
                                            ? "bg-slate-50 opacity-60 hover:opacity-100" 
                                            : "hover:bg-slate-50"
                                )}
                            >
                                <div className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition-all shadow-sm border-2",
                                    idx === currentStep ? "bg-blue-600 text-white border-blue-400 scale-110" : "bg-white text-slate-400 border-slate-100"
                                )}>
                                    {idx < currentStep ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={cn(
                                        "text-xs font-black uppercase tracking-tight truncate",
                                        idx === currentStep ? "text-blue-900" : "text-slate-600"
                                    )}>
                                        Segment {idx + 1}
                                    </p>
                                    <p className="text-[10px] text-slate-400 truncate font-bold uppercase tracking-widest mt-1">
                                        {step.elements?.length || 0} Assets
                                    </p>
                                </div>
                                {idx === currentStep && <div className="h-2 w-2 rounded-full bg-blue-600 animate-ping" />}
                            </button>
                        ))}
                    </CardContent>
                    
                    <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                        <Link href="/practice" className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-200 shadow-lg cursor-pointer hover:bg-blue-50 transition-all group active:scale-95">
                            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Mastery Check</p>
                                <p className="text-xs font-black text-slate-900 group-hover:text-blue-700 transition-colors uppercase">Practice MCQs</p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </Link>
                    </div>
                </Card>
            </div>
        </div>
    );
}
