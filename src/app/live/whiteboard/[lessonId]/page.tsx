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
import { FileQuestion, RefreshCw, ChevronLeft } from 'lucide-react';

const PlayerSkeleton = () => (
    <div className="w-full h-full flex flex-col gap-6">
        <Skeleton className="w-full flex-1 rounded-xl" />
        <Skeleton className="w-full h-32 rounded-xl" />
        <div className="flex justify-center gap-4">
            <Skeleton className="h-12 w-40 rounded-full" />
        </div>
    </div>
);

export default function WhiteboardPage() {
    const params = useParams();
    const lessonId = params.lessonId as string;
    const [firestore, setFirestore] = useState<Firestore | null>(null);

    useEffect(() => {
        const { firestore } = getFirebaseServices();
        setFirestore(firestore);
    }, []);
    
    const lessonRef = useMemo(() => {
        if (!firestore || !lessonId) return null;
        return doc(firestore, 'lessons', lessonId);
    }, [firestore, lessonId]);

    const { data: lesson, isLoading, error } = useDoc<WhiteboardLessonOutput>(lessonRef);
    
    return (
        <div className="container mx-auto max-w-6xl py-6 px-4 h-[calc(100vh-80px)] flex flex-col overflow-hidden">
            <div className="mb-4 flex items-center justify-between">
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/live" className="flex items-center gap-2">
                        <ChevronLeft className="h-4 w-4" /> Back to Classroom
                    </Link>
                </Button>
                {lesson && (
                    <div className="text-right">
                        <h1 className="text-sm font-bold text-primary uppercase tracking-tight">AI Generated Session</h1>
                        <p className="text-[10px] text-muted-foreground font-mono">{lesson.lessonId}</p>
                    </div>
                )}
            </div>

            {isLoading && <PlayerSkeleton />}
            
            {error && (
                 <div className="m-auto text-center max-w-sm">
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FileQuestion className="h-8 w-8 text-red-500" />
                    </div>
                    <h2 className="text-xl font-bold text-primary">Connection Lost</h2>
                    <p className="text-muted-foreground mt-2 text-sm">We couldn't reach the classroom servers. Please check your internet connection.</p>
                     <Button asChild variant="outline" className="mt-6 w-full">
                        <Link href="/live">Exit to Classroom</Link>
                    </Button>
                </div>
            )}
            
            {!isLoading && !error && lesson && (
                <WhiteboardPlayer lesson={lesson} />
            )}

             {!isLoading && !error && !lesson && (
                 <div className="m-auto text-center flex flex-col items-center max-w-md">
                    <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mb-6">
                        <FileQuestion className="h-10 w-10 text-muted-foreground opacity-30" />
                    </div>
                    <h2 className="text-2xl font-bold text-primary">Lesson Not Ready</h2>
                    <p className="text-muted-foreground mt-2 text-sm">
                        The classroom board is currently empty. This happens if the session was interrupted or the lesson ID is invalid.
                    </p>
                    <div className="grid grid-cols-2 gap-4 mt-8 w-full">
                        <Button asChild variant="outline">
                            <Link href="/live">Create New</Link>
                        </Button>
                        <Button onClick={() => window.location.reload()} variant="secondary">
                            <RefreshCw className="mr-2 h-4 w-4" /> Retry Sync
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
