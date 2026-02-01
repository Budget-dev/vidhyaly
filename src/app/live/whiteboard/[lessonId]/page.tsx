'use client';

import { useParams } from 'next/navigation';
import { useMemo, useState, useEffect } from 'react';
import { doc, type Firestore } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useDoc } from '@/firebase/firestore/use-doc';
import { WhiteboardLessonOutput } from '@/lib/types';
import { WhiteboardPlayer } from '@/components/whiteboard/WhiteboardPlayer';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileQuestion, Maximize, Minimize, ChevronLeft } from 'lucide-react';

const PlayerSkeleton = () => (
    <div className="w-full h-full flex flex-col lg:flex-row gap-6 p-6">
        <div className="flex-[3] space-y-4">
            <Skeleton className="w-full h-full rounded-2xl" />
        </div>
        <div className="flex-1 space-y-4 hidden lg:block">
            <Skeleton className="w-full h-48 rounded-2xl" />
            <Skeleton className="w-full h-full rounded-2xl" />
        </div>
    </div>
);

export default function WhiteboardPage() {
    const params = useParams();
    const lessonId = params.lessonId as string;
    const [firestore, setFirestore] = useState<Firestore | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const { firestore } = getFirebaseServices();
        setFirestore(firestore);
        
        // Dashboard feel - ensure no page scroll
        document.body.style.overflow = 'hidden';
        
        const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', handleFsChange);
        
        return () => {
            document.body.style.overflow = 'auto';
            document.removeEventListener('fullscreenchange', handleFsChange);
        };
    }, []);
    
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    };

    // STABLE REF: Memoized to prevent hook trigger loops
    const lessonRef = useMemo(() => {
        if (!firestore || !lessonId) return null;
        return doc(firestore, 'lessons', lessonId);
    }, [firestore, lessonId]);

    const { data: lesson, isLoading, error } = useDoc<WhiteboardLessonOutput>(lessonRef);
    
    return (
        <div className="fixed inset-0 top-16 bg-[#f5f7fa] flex flex-col overflow-hidden">
            {/* Immersive Classroom Header */}
            <div className="flex-shrink-0 bg-white border-b px-6 py-3 flex items-center justify-between shadow-sm z-20">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" asChild className="hover:bg-slate-100 font-bold">
                        <Link href="/live" className="flex items-center gap-2">
                            <ChevronLeft className="h-4 w-4" /> Exit
                        </Link>
                    </Button>
                    <div className="h-6 w-px bg-slate-200 hidden sm:block" />
                    <div>
                        <h1 className="text-sm font-black text-slate-900 leading-tight uppercase tracking-tight">AI Academic Node</h1>
                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em] truncate max-w-[150px] sm:max-w-none">
                            {lesson?.lessonId?.replace(/_/g, ' ') || 'Loading Workspace...'}
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={toggleFullscreen}
                        className="hidden sm:flex items-center gap-2 border-slate-200 font-bold rounded-lg"
                    >
                        {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                        <span>{isFullscreen ? 'Exit Stage' : 'Immersive Mode'}</span>
                    </Button>
                    <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center text-xs font-black shadow-lg">
                        {lesson?.lessonId?.[0].toUpperCase() || 'V'}
                    </div>
                </div>
            </div>

            <div className="flex-1 relative overflow-hidden flex flex-col">
                {isLoading && <PlayerSkeleton />}
                
                {error && (
                     <div className="m-auto text-center max-w-sm p-10 bg-white rounded-3xl shadow-soft animate-in fade-in zoom-in-95 duration-500">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FileQuestion className="h-10 w-10 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Classroom Sync Error</h2>
                        <p className="text-slate-500 mt-3 text-sm leading-relaxed font-medium">
                            We couldn't connect to the AI teaching node. This usually happens due to model rate limits.
                        </p>
                         <Button asChild variant="default" className="mt-8 w-full h-14 font-black uppercase tracking-widest text-xs rounded-xl shadow-xl">
                            <Link href="/live">Return to Dashboard</Link>
                        </Button>
                    </div>
                )}
                
                {!isLoading && !error && lesson && (
                    <WhiteboardPlayer lesson={lesson} />
                )}

                 {!isLoading && !error && !lesson && (
                     <div className="m-auto text-center flex flex-col items-center max-w-md p-10 bg-white rounded-3xl shadow-soft animate-in zoom-in-95 duration-500">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                            <FileQuestion className="h-10 w-10 text-slate-300" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Lesson Expired</h2>
                        <p className="text-slate-500 mt-3 text-sm leading-relaxed font-medium">
                            The requested classroom session has been retired or moved. Please start a new generation.
                        </p>
                        <div className="grid grid-cols-1 gap-3 mt-10 w-full">
                            <Button asChild className="w-full h-14 font-black uppercase tracking-widest text-xs rounded-xl shadow-xl bg-primary">
                                <Link href="/live">Launch New Lesson</Link>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
