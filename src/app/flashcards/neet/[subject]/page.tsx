'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { collection, query, where } from 'firebase/firestore';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { NEETFlashcard } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Book, ChevronRight } from 'lucide-react';

type ChapterInfo = {
  name: string;
  cardCount: number;
};

const ChapterListSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
    {[...Array(9)].map((_, i) => (
      <Card key={i}>
        <CardHeader className="flex-row items-center gap-4">
          <Skeleton className="w-8 h-8 rounded-full" />
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="flex justify-between items-center">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-5 w-5 rounded-full" />
        </CardContent>
      </Card>
    ))}
  </div>
);


export default function SubjectPage() {
  const params = useParams();
  const subject = params.subject as string;
  const { firestore } = useFirebase();

  const flashcardsQuery = useMemoFirebase(() => {
    if (!firestore || !subject) return null;
    return query(
      collection(firestore, 'flashcards'),
      where('exam', '==', 'NEET'),
      where('subject', '==', subject)
    );
  }, [firestore, subject]);

  const { data: flashcards, isLoading, error } = useCollection<Omit<NEETFlashcard, 'id'>>(flashcardsQuery);

  const chapters = useMemo<ChapterInfo[]>(() => {
    if (!flashcards) return [];
    const chapterNames = [...new Set(flashcards.map((card) => card.chapter))];
    return chapterNames.map((name) => ({
      name,
      cardCount: flashcards.filter((card) => card.chapter === name).length,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [flashcards]);

  const decodedSubject = decodeURIComponent(subject);

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          {decodedSubject} Chapters
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Select a chapter to start your revision.
        </p>
      </div>

      {isLoading && <ChapterListSkeleton />}

      {!isLoading && !error && chapters.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {chapters.map((chapter) => (
            <Link
              href={`/flashcards/neet/${subject}/${encodeURIComponent(chapter.name)}`}
              key={chapter.name}
              className="group block"
            >
              <Card className="h-full flex flex-col justify-between transform transition-transform duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-soft">
                <CardHeader className="flex-row items-center gap-4">
                   <Book className="w-8 h-8 text-accent" />
                  <CardTitle className="text-lg font-bold text-primary">{chapter.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">{chapter.cardCount} Cards</p>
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
          Note: These flashcards are for NEET revision practice based on NCERT concepts.
        </p>
      </div>
    </div>
  );
}
