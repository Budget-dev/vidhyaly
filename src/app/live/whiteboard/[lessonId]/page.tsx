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
import { FileQuestion, Loader2 } from 'lucide-react';

const PlayerSkeleton = () => (
    <div className="w-full h-full flex flex-col gap-4">
        <Skeleton className="w-full aspect-video rounded-lg" />
        <Skeleton className="w-full h-24 rounded-lg" />
        <div className="flex justify-center gap-4">
            <Skeleton className="h-12 w-24 rounded-md" />
            <Skeleton className="h-12 w-24 rounded-md" />
            <Skeleton className="h-12 w-24 rounded-md" />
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
        // The lessonId in the URL might be encoded or mismatched case-wise.
        // We ensure consistency by targeting exactly what was passed.
        return doc(firestore, 'lessons', lessonId);
    }, [firestore, lessonId]);

    const { data: lesson, isLoading, error } = useDoc<WhiteboardLessonOutput>(lessonRef);
    
    return (
        <div className="container mx-auto max-w-5xl py-8 px-4 h-[calc(100vh-80px)] flex flex-col">
            {isLoading && <PlayerSkeleton />}
            
            {error && (
                 <div className="m-auto text-center">
                    <h2 className="text-2xl font-bold text-destructive">Error Loading Lesson</h2>
                    <p className="text-muted-foreground mt-2">Could not connect to the classroom. Please check your network.</p>
                     <Button asChild variant="outline" className="mt-4">
                        <Link href="/live">Go Back</Link>
                    </Button>
                </div>
            )}
            
            {!isLoading && !error && lesson && (
                <WhiteboardPlayer lesson={lesson} />
            )}

             {!isLoading && !error && !lesson && (
                 <div className="m-auto text-center flex flex-col items-center">
                    <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
                        <FileQuestion className="h-10 w-10 text-muted-foreground opacity-50" />
                    </div>
                    <h2 className="text-2xl font-bold text-primary">Lesson Not Found</h2>
                    <p className="text-muted-foreground mt-2 max-w-xs">
                        The classroom board is empty. This might be due to a generation failure or a synchronization delay.
                    </p>
                    <div className="flex gap-4 mt-8">
                        <Button asChild variant="outline">
                            <Link href="/live">Create New Lesson</Link>
                        </Button>
                        <Button onClick={() => window.location.reload()} variant="secondary">
                            <RefreshCw className="mr-2 h-4 w-4" /> Retry
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

import { RefreshCw } from 'lucide-react';
