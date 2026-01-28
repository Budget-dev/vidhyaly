'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { collection, query, where, type Firestore } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { useCollection } from '@/firebase/firestore/use-collection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, ChevronRight } from 'lucide-react';
import { Chapter } from '@/lib/types';
import { useState, useEffect, useMemo } from 'react';

const ChapterListSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
    {[...Array(9)].map((_, i) => (
      <Card key={i}>
        <CardHeader className="flex-row items-center justify-between gap-4">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-7 w-7 rounded-full" />
        </CardHeader>
        <CardContent className="flex justify-between items-center">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-5 w-5 rounded-full" />
        </CardContent>
      </Card>
    ))}
  </div>
);

export default function SubjectPage() {
  const params = useParams();
  const subject = params.subject as string;
  const [firestore, setFirestore] = useState<Firestore | null>(null);
  const { isUserLoading } = useUser();

  useEffect(() => {
    const services = getFirebaseServices();
    setFirestore(services.firestore);
  }, []);

  const chaptersQuery = useMemo(() => {
    if (isUserLoading || !firestore || !subject) return null;
    // Removed orderBy to avoid needing a composite index. Sorting is now done on the client.
    return query(
      collection(firestore, 'chapters'),
      where('exam', '==', 'NEET'),
      where('subject', '==', subject)
    );
  }, [firestore, subject, isUserLoading]);

  const { data: chapters, isLoading, error } = useCollection<Chapter>(chaptersQuery);
  
  const sortedChapters = useMemo(() => {
    if (!chapters) return [];
    return [...chapters].sort((a, b) => a.chapterName.localeCompare(b.chapterName));
  }, [chapters]);


  const decodedSubject = decodeURIComponent(subject);
  const isPageLoading = isLoading || isUserLoading;

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          {decodedSubject} Flashcards
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Select a chapter to start your revision.
        </p>
      </div>

      {isPageLoading && <ChapterListSkeleton />}

      {!isPageLoading && !error && sortedChapters.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {sortedChapters.map((chapter) => (
            <Link
              href={`/flashcards/neet/${subject}/${encodeURIComponent(chapter.chapterName)}`}
              key={chapter.id}
              className="group block"
            >
              <Card className="h-full flex flex-col justify-between transform transition-transform duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-soft">
                <CardHeader className="flex-row items-start justify-between gap-4">
                  <CardTitle className="text-lg font-bold text-primary">{chapter.chapterName}</CardTitle>
                  <BookOpen className="w-7 h-7 text-accent shrink-0" />
                </CardHeader>
                <CardContent className="flex justify-between items-end">
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <BookOpen className="h-4 w-4" /> {chapter.flashcardCount} Flashcards
                  </p>
                  <ChevronRight className="w-5 h-5 text-muted-foreground transform transition-transform group-hover:translate-x-1" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
      
      {!isPageLoading && (sortedChapters.length === 0 || error) && (
        <div className="text-center py-16">
            <h2 className="text-2xl font-semibold text-primary mb-2">No Chapters Found</h2>
            <p className="text-muted-foreground">
                {error ? `An error occurred: ${error.message}` : `There are no chapters available for ${decodedSubject} yet. Check back soon!`}
            </p>
        </div>
      )}

      <div className="text-center mt-16">
        <p className="text-sm text-muted-foreground">
          Note: Study materials are for NEET revision practice based on NCERT concepts.
        </p>
      </div>
    </div>
  );
}
