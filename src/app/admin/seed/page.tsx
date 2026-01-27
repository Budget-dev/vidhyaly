'use client';

import { useState, useEffect } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, query, where, limit } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-mcqs-seed';
import { neetChemistryMCQs } from '@/lib/neet-chemistry-mcqs-seed';
import { neetPhysicsMCQs } from '@/lib/neet-physics-mcqs-seed';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2 } from 'lucide-react';
import { NEETMCQ } from '@/lib/types';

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
                {!isLoading && isDone && (
                     <>
                        <Check className="mr-2 h-5 w-5 text-green-500" />
                        Seeding Complete
                    </>
                )}
            </div>
            {isDone && <p className="text-sm text-muted-foreground mt-2">{seededCount > 0 ? `Added ${seededCount} new records.` : `Data for this subject was already present in the database.`}</p>}
          </CardContent>
        </Card>
    )
}

export default function SeedPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const [isFlashcardLoading, setIsFlashcardLoading] = useState(false);
  const [isFlashcardDone, setIsFlashcardDone] = useState(false);
  const [flashcardCount, setFlashcardCount] = useState(0);
  
  const [isBioMcqLoading, setIsBioMcqLoading] = useState(false);
  const [isBioMcqDone, setIsBioMcqDone] = useState(false);
  const [bioMcqCount, setBioMcqCount] = useState(0);

  const [isChemMcqLoading, setIsChemMcqLoading] = useState(false);
  const [isChemMcqDone, setIsChemMcqDone] = useState(false);
  const [chemMcqCount, setChemMcqCount] = useState(0);

  const [isPhyMcqLoading, setIsPhyMcqLoading] = useState(false);
  const [isPhyMcqDone, setIsPhyMcqDone] = useState(false);
  const [phyMcqCount, setPhyMcqCount] = useState(0);

  useEffect(() => {
    if (!firestore) return;

    const seedData = async (
        collectionName: string,
        seedArray: any[],
        subject: string,
        setLoading: React.Dispatch<React.SetStateAction<boolean>>,
        setDone: React.Dispatch<React.SetStateAction<boolean>>,
        setCount: React.Dispatch<React.SetStateAction<number>>
    ) => {
        setLoading(true);
        let count = 0;
        try {
            const dataCollection = collection(firestore, collectionName);
            // More specific query to check for existence
            const q = query(dataCollection, where("exam", "==", "NEET"), where("subject", "==", subject), limit(1));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                const batch = writeBatch(firestore);
                seedArray.forEach((item) => {
                    const docRef = doc(dataCollection);
                    batch.set(docRef, item);
                });
                await batch.commit();
                count = seedArray.length;
                toast({
                    title: "Success!",
                    description: `Seeded ${seedArray.length} ${subject} ${collectionName}.`,
                });
            } else {
                 toast({ title: `${subject} ${collectionName} data already exists!` });
            }
        } catch (error) {
            console.error(`Error seeding ${subject} ${collectionName}:`, error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            toast({
                title: `Error seeding ${subject} ${collectionName}`,
                description: errorMessage,
                variant: "destructive"
            });
        } finally {
            setCount(count);
            setLoading(false);
            setDone(true);
        }
    };
    
    seedData("flashcards", neetBiologyFlashcards, "Biology", setIsFlashcardLoading, setIsFlashcardDone, setFlashcardCount);
    seedData("mcqs", neetBiologyMCQs, "Biology", setIsBioMcqLoading, setIsBioMcqDone, setBioMcqCount);
    seedData("mcqs", neetChemistryMCQs, "Chemistry", setIsChemMcqLoading, setIsChemMcqDone, setChemMcqCount);
    seedData("mcqs", neetPhysicsMCQs, "Physics", setIsPhyMcqLoading, setIsPhyMcqDone, setPhyMcqCount);

  }, [firestore, toast]);


  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-center justify-center py-16 px-4">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-8">
        <div className="text-center">
            <h1 className="text-3xl font-bold">Seeding Database</h1>
            <p className="mx-auto mt-2 max-w-3xl text-muted-foreground">
                Populating Firestore with initial study content. The process runs automatically and handles each subject—Biology, Chemistry, and Physics—independently. There is no mixing of data; each subject's flashcards and MCQs are seeded into their correct collections separately. The status for each is shown below.
            </p>
        </div>
        <SeedingStatus 
            isLoading={isFlashcardLoading}
            isDone={isFlashcardDone}
            title="NEET Biology Flashcards"
            description="Seeds flashcards for the Biology subject into the 'flashcards' collection."
            seededCount={flashcardCount}
        />
         <SeedingStatus 
            isLoading={isBioMcqLoading}
            isDone={isBioMcqDone}
            title="NEET Biology MCQs"
            description="Seeds sample MCQs for the Biology subject into the 'mcqs' collection."
            seededCount={bioMcqCount}
        />
        <SeedingStatus 
            isLoading={isChemMcqLoading}
            isDone={isChemMcqDone}
            title="NEET Chemistry MCQs"
            description="Seeds sample MCQs for the Chemistry subject into the 'mcqs' collection."
            seededCount={chemMcqCount}
        />
        <SeedingStatus 
            isLoading={isPhyMcqLoading}
            isDone={isPhyMcqDone}
            title="NEET Physics MCQs"
            description="Seeds sample MCQs for the Physics subject into the 'mcqs' collection."
            seededCount={phyMcqCount}
        />
      </div>
    </div>
  );
}
