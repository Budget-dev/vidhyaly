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
    <div className="w-full h-full flex gap-6 p-6">
        <div className="flex-[3] space-y-4">
            <Skeleton className="w-full h-full rounded-2xl" />
        </div>
        <div className="flex-1 space-y-4 hidden lg:block">
            <Skeleton className="w-full h-48 rounded-xl" />
            <Skeleton className="w-full h-full rounded-xl" />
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
        
        // Lock body scroll for dashboard feel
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

    const lessonRef = useMemo(() => {
        if (!firestore || !lessonId) return null;
        return doc(firestore, 'lessons', lessonId);
    }, [firestore, lessonId]);

    const { data: lesson, isLoading, error } = useDoc<WhiteboardLessonOutput>(lessonRef);
    
    return (
        <div className="fixed inset-0 top-16 bg-[#f5f7fa] flex flex-col overflow-hidden">
            {/* Immersive Header */}
            <div className="flex-shrink-0 bg-white border-b px-6 py-3 flex items-center justify-between shadow-sm z-20">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" asChild className="hover:bg-slate-100">
                        <Link href="/live" className="flex items-center gap-2 font-semibold">
                            <ChevronLeft className="h-4 w-4" /> Exit
                        </Link>
                    </Button>
                    <div className="h-6 w-px bg-slate-200 hidden sm:block" />
                    <div>
                        <h1 className="text-sm font-bold text-slate-900 leading-tight">AI Physics Classroom</h1>
                        <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                            {lesson?.lessonId || 'Loading Lesson...'}
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={toggleFullscreen}
                        className="hidden sm:flex items-center gap-2 border-slate-200"
                    >
                        {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                        <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
                    </Button>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-md">
                        S
                    </div>
                </div>
            </div>

            <div className="flex-1 relative overflow-hidden flex flex-col">
                {isLoading && <PlayerSkeleton />}
                
                {error && (
                     <div className="m-auto text-center max-w-sm p-8 bg-white rounded-2xl shadow-xl">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileQuestion className="h-8 w-8 text-red-500" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">Classroom Sync Error</h2>
                        <p className="text-slate-500 mt-2 text-sm leading-relaxed">
                            We couldn't connect to the AI teaching node. Please check your internet connection.
                        </p>
                         <Button asChild variant="default" className="mt-6 w-full py-6 font-bold">
                            <Link href="/live">Return to Dashboard</Link>
                        </Button>
                    </div>
                )}
                
                {!isLoading && !error && lesson && (
                    <WhiteboardPlayer lesson={lesson} />
                )}

                 {!isLoading && !error && !lesson && (
                     <div className="m-auto text-center flex flex-col items-center max-w-md p-8 bg-white rounded-2xl shadow-xl">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                            <FileQuestion className="h-10 w-10 text-slate-300" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Lesson Expired</h2>
                        <p className="text-slate-500 mt-2 text-sm leading-relaxed">
                            This classroom session has expired or the requested topic was not found in our curriculum.
                        </p>
                        <div className="grid grid-cols-1 gap-3 mt-8 w-full">
                            <Button asChild variant="default" className="w-full py-6 font-bold">
                                <Link href="/live">Start New Lesson</Link>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
