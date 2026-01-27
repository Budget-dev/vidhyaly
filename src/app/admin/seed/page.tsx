'use client';

import { useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, addDoc, writeBatch, getDocs, query, where } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-flashcards-seed';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2 } from 'lucide-react';

export default function SeedPage() {
  const { firestore } = useFirebase();
  const [isLoading, setIsLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const { toast } = useToast();

  const handleSeed = async () => {
    setIsLoading(true);
    setIsDone(false);

    try {
      const flashcardsCollection = collection(firestore, 'flashcards');
      
      // Check if data for this chapter already exists to prevent duplicates
      const q = query(flashcardsCollection, where("exam", "==", "NEET"), where("subject", "==", "Biology"), where("chapter", "==", "Cell Structure and Function"));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        toast({
          title: "Data already exists!",
          description: "The flashcards for 'Cell Structure and Function' have already been seeded.",
          variant: "destructive"
        });
        setIsLoading(false);
        return;
      }

      // Use a batch write for efficiency
      const batch = writeBatch(firestore);
      neetBiologyFlashcards.forEach((flashcard) => {
        const docRef = addDoc(flashcardsCollection, flashcard)._key.path.segments.reduce((acc, s) => acc ? doc(acc, s) : doc(flashcardsCollection, s));
        batch.set(docRef, flashcard);
      });

      await batch.commit();

      toast({
        title: "Success!",
        description: `Seeded ${neetBiologyFlashcards.length} Biology flashcards.`,
      });
      setIsDone(true);
    } catch (error) {
      console.error("Error seeding database:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      toast({
        title: "Error seeding database",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-center justify-center py-16">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Seed Firestore Database</CardTitle>
          <CardDescription>
            Click the button below to populate the Firestore database with the initial set of NEET flashcards. This should only be done once.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSeed} disabled={isLoading || isDone} className="w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Seeding...
              </>
            ) : isDone ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Seeding Complete
              </>
            ) : (
              'Seed NEET Biology Flashcards'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
