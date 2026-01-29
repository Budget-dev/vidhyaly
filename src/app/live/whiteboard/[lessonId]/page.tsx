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
        return doc(firestore, 'lessons', lessonId);
    }, [firestore, lessonId]);

    const { data: lesson, isLoading, error } = useDoc<WhiteboardLessonOutput>(lessonRef);
    
    return (
        <div className="container mx-auto max-w-5xl py-8 px-4 h-[calc(100vh-80px)] flex flex-col">
            {isLoading && <PlayerSkeleton />}
            
            {error && (
                 <div className="m-auto text-center">
                    <h2 className="text-2xl font-bold text-destructive">Error Loading Lesson</h2>
                    <p className="text-muted-foreground mt-2">Could not load the lesson data. It might not exist or there was a network issue.</p>
                     <Button asChild variant="outline" className="mt-4">
                        <Link href="/live">Go Back</Link>
                    </Button>
                </div>
            )}
            
            {!isLoading && !error && lesson && (
                <WhiteboardPlayer lesson={lesson} />
            )}

             {!isLoading && !error && !lesson && (
                 <div className="m-auto text-center">
                    <h2 className="text-2xl font-bold text-primary">Lesson Not Found</h2>
                    <p className="text-muted-foreground mt-2">The requested lesson could not be found.</p>
                     <Button asChild variant="outline" className="mt-4">
                        <Link href="/live">Create a New Lesson</Link>
                    </Button>
                </div>
            )}
        </div>
    );
}
