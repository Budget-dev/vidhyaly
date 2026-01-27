'use client';

import { useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, query, where } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-mcqs-seed';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2 } from 'lucide-react';

export default function SeedPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const [isFlashcardLoading, setIsFlashcardLoading] = useState(false);
  const [isFlashcardDone, setIsFlashcardDone] = useState(false);
  
  const [isMcqLoading, setIsMcqLoading] = useState(false);
  const [isMcqDone, setIsMcqDone] = useState(false);

  const handleSeedFlashcards = async () => {
    setIsFlashcardLoading(true);
    setIsFlashcardDone(false);

    try {
      const flashcardsCollection = collection(firestore, 'flashcards');
      
      const q = query(flashcardsCollection, where("exam", "==", "NEET"), where("subject", "==", "Biology"), where("chapter", "==", "Cell Structure and Function"));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.docs.length >= neetBiologyFlashcards.length) {
        toast({
          title: "Flashcard data already exists!",
          description: "The Biology flashcards for 'Cell Structure and Function' have already been seeded.",
        });
        setIsFlashcardDone(true);
        setIsFlashcardLoading(false);
        return;
      }

      const batch = writeBatch(firestore);
      neetBiologyFlashcards.forEach((flashcard) => {
        const docRef = doc(flashcardsCollection);
        batch.set(docRef, flashcard);
      });

      await batch.commit();

      toast({
        title: "Success!",
        description: `Seeded ${neetBiologyFlashcards.length} Biology flashcards.`,
      });
      setIsFlashcardDone(true);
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
    }
  };
  
  const handleSeedMCQs = async () => {
    setIsMcqLoading(true);
    setIsMcqDone(false);

    try {
      const mcqsCollection = collection(firestore, 'mcqs');
      
      const q = query(mcqsCollection, where("exam", "==", "NEET"), where("subject", "==", "Biology"), where("chapter", "==", "Cell Structure and Function"));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.docs.length >= neetBiologyMCQs.length) {
        toast({
          title: "MCQ data already exists!",
          description: "The Biology MCQs for 'Cell Structure and Function' have already been seeded.",
        });
        setIsMcqDone(true);
        setIsMcqLoading(false);
        return;
      }

      const batch = writeBatch(firestore);
      neetBiologyMCQs.forEach((mcq) => {
        const docRef = doc(mcqsCollection);
        batch.set(docRef, mcq);
      });

      await batch.commit();

      toast({
        title: "Success!",
        description: `Seeded ${neetBiologyMCQs.length} Biology MCQs.`,
      });
      setIsMcqDone(true);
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
    }
  };


  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-center justify-center py-16">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-8 md:grid-cols-2">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Seed Flashcards</CardTitle>
            <CardDescription>
              Populate the database with the initial set of NEET Biology flashcards. This should only be done once.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={handleSeedFlashcards} disabled={isFlashcardLoading || isFlashcardDone} className="w-full">
              {isFlashcardLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Seeding...
                </>
              ) : isFlashcardDone ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Seeding Complete
                </>
              ) : (
                'Seed Biology Flashcards'
              )}
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Seed MCQs</CardTitle>
            <CardDescription>
              Populate the database with the initial set of NEET Biology MCQs for practice. This should only be done once.
            </CardDescription>
          </CardHeader>
          <CardFooter>
             <Button onClick={handleSeedMCQs} disabled={isMcqLoading || isMcqDone} className="w-full">
              {isMcqLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Seeding...
                </>
              ) : isMcqDone ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Seeding Complete
                </>
              ) : (
                'Seed Biology MCQs'
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
