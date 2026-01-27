'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, query, where } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-mcqs-seed';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2 } from 'lucide-react';

function SeedingStatus({ isLoading, isDone, title, description, seededCount }: { isLoading: boolean, isDone: boolean, title: string, description: string, seededCount: number }) {
    return (
        <Card className="w-full">
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>
              {description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-lg font-semibold">
                {isLoading && !isDone && (
                    <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Seeding...
                    </>
                )}
                {isDone && (
                     <>
                        <Check className="mr-2 h-5 w-5 text-green-500" />
                        Seeding Complete
                    </>
                )}
            </div>
            {isDone && <p className="text-sm text-muted-foreground mt-2">{seededCount > 0 ? `Added ${seededCount} new records.` : `Data was already present.`}</p>}
          </CardContent>
        </Card>
    )
}

export default function SeedPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const [isFlashcardLoading, setIsFlashcardLoading] = useState(true);
  const [isFlashcardDone, setIsFlashcardDone] = useState(false);
  const [flashcardCount, setFlashcardCount] = useState(0);
  
  const [isMcqLoading, setIsMcqLoading] = useState(true);
  const [isMcqDone, setIsMcqDone] = useState(false);
  const [mcqCount, setMcqCount] = useState(0);

  useEffect(() => {
    const handleSeedFlashcards = async () => {
      setIsFlashcardLoading(true);
      try {
        const flashcardsCollection = collection(firestore, 'flashcards');
        
        const q = query(flashcardsCollection, where("exam", "==", "NEET"), where("subject", "==", "Biology"), where("chapter", "==", "Cell Structure and Function"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.docs.length >= neetBiologyFlashcards.length) {
            setFlashcardCount(0)
            toast({
                title: "Flashcard data already exists!",
            });
        } else {
          const batch = writeBatch(firestore);
          neetBiologyFlashcards.forEach((flashcard) => {
            const docRef = doc(flashcardsCollection);
            batch.set(docRef, flashcard);
          });

          await batch.commit();
          setFlashcardCount(neetBiologyFlashcards.length);
          toast({
            title: "Success!",
            description: `Seeded ${neetBiologyFlashcards.length} Biology flashcards.`,
          });
        }
      } catch (error) {
        console.error("Error seeding flashcards:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        toast({
          title: "Error seeding flashcards",
          description: errorMessage,
          variant: "destructive"
        });
      } finally {
        setIsFlashcardLoading(false);
        setIsFlashcardDone(true);
      }
    };

    const handleSeedMCQs = async () => {
        setIsMcqLoading(true);
        try {
          const mcqsCollection = collection(firestore, 'mcqs');
          
          const q = query(mcqsCollection, where("exam", "==", "NEET"), where("subject", "==", "Biology"), where("chapter", "==", "Cell Structure and Function"));
          const querySnapshot = await getDocs(q);
    
          if (querySnapshot.docs.length >= neetBiologyMCQs.length) {
            setMcqCount(0);
            toast({
              title: "MCQ data already exists!",
            });
          } else {
            const batch = writeBatch(firestore);
            neetBiologyMCQs.forEach((mcq) => {
              const docRef = doc(mcqsCollection);
              batch.set(docRef, mcq);
            });
    
            await batch.commit();
            setMcqCount(neetBiologyMCQs.length);
            toast({
              title: "Success!",
              description: `Seeded ${neetBiologyMCQs.length} Biology MCQs.`,
            });
          }
        } catch (error) {
          console.error("Error seeding MCQs:", error);
          const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
          toast({
            title: "Error seeding MCQs",
            description: errorMessage,
            variant: "destructive"
          });
        } finally {
            setIsMcqLoading(false);
            setIsMcqDone(true);
        }
      };

      if(firestore) {
        handleSeedFlashcards();
        handleSeedMCQs();
      }
  }, [firestore, toast]);


  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-center justify-center py-16">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-8">
        <div className="text-center">
            <h1 className="text-3xl font-bold">Seeding Database</h1>
            <p className="text-muted-foreground mt-2">Populating Firestore with initial study content. This runs automatically.</p>
        </div>
        <SeedingStatus 
            isLoading={isFlashcardLoading}
            isDone={isFlashcardDone}
            title="NEET Biology Flashcards"
            description="Sample flashcards for 'Cell Structure and Function'."
            seededCount={flashcardCount}
        />
         <SeedingStatus 
            isLoading={isMcqLoading}
            isDone={isMcqDone}
            title="NEET Biology MCQs"
            description="Sample MCQs for 'Cell Structure and Function'."
            seededCount={mcqCount}
        />
      </div>
    </div>
  );
}
