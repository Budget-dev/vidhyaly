'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMemo } from 'react';
import { collection, query, where } from 'firebase/firestore';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Brain, ChevronRight } from 'lucide-react';
import { NEETMCQ } from '@/lib/types';

type ChapterData = {
  chapterName: string;
  mcqCount: number;
};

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

export default function SubjectPracticePage() {
  const params = useParams();
  const subject = params.subject as string;
  const { firestore } = useFirebase();

  const mcqsQuery = useMemoFirebase(() => {
    if (!firestore || !subject) return null;
    return query(
      collection(firestore, 'mcqs'),
      where('exam', '==', 'NEET'),
      where('subject', '==', subject)
    );
  }, [firestore, subject]);

  const { data: mcqs, isLoading, error } = useCollection<NEETMCQ>(mcqsQuery);

  const chapters = useMemo(() => {
    if (!mcqs) return [];
    
    const chapterMap = new Map<string, ChapterData>();
    mcqs.forEach(mcq => {
      if (!chapterMap.has(mcq.chapter)) {
        chapterMap.set(mcq.chapter, {
          chapterName: mcq.chapter,
          mcqCount: 0,
        });
      }
      chapterMap.get(mcq.chapter)!.mcqCount++;
    });
    
    const sortedChapters = Array.from(chapterMap.values());
    sortedChapters.sort((a, b) => a.chapterName.localeCompare(b.chapterName));
    return sortedChapters;
  }, [mcqs]);

  const decodedSubject = decodeURIComponent(subject);

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          {decodedSubject} MCQs
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Select a chapter to start practicing.
        </p>
      </div>

      {isLoading && <ChapterListSkeleton />}

      {!isLoading && !error && chapters.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {chapters.map((chapter) => (
            <Link
              href={`/practice/neet/${subject}/${encodeURIComponent(chapter.chapterName)}`}
              key={chapter.chapterName}
              className="group block"
            >
              <Card className="h-full flex flex-col justify-between transform transition-transform duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-soft">
                <CardHeader className="flex-row items-start justify-between gap-4">
                  <CardTitle className="text-lg font-bold text-primary">{chapter.chapterName}</CardTitle>
                  <Brain className="w-7 h-7 text-accent shrink-0" />
                </CardHeader>
                <CardContent className="flex justify-between items-end">
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                     <Brain className="h-4 w-4" /> {chapter.mcqCount} MCQs
                  </p>
                  <ChevronRight className="w-5 h-5 text-muted-foreground transform transition-transform group-hover:translate-x-1" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
      
      {!isLoading && (chapters.length === 0 || error) && (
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
