'use client';

import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, query, where, limit } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-mcqs-seed';
import { neetChemistryMCQs } from '@/lib/neet-chemistry-mcqs-seed';
import { neetPhysicsMCQs } from '@/lib/neet-physics-mcqs-seed';
import { useToast } from '@/hooks/use-toast';

export function DataSeeder() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    if (!firestore || isSeeding) return;

    const hasSeeded = localStorage.getItem('databaseSeeded');
    if (hasSeeded === 'true') {
      return;
    }

    const seedAllData = async () => {
        setIsSeeding(true);
        toast({ title: "Starting database seeding...", description: "This will only run once." });

        const seedData = async (
            collectionName: string,
            seedArray: any[],
            subject: string,
        ) => {
            try {
                const dataCollection = collection(firestore, collectionName);
                const q = query(dataCollection, where("exam", "==", "NEET"), where("subject", "==", subject), limit(1));
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    const batch = writeBatch(firestore);
                    seedArray.forEach((item) => {
                        const docRef = doc(dataCollection);
                        batch.set(docRef, item);
                    });
                    await batch.commit();
                    toast({
                        title: "Seeding Success!",
                        description: `Added ${seedArray.length} ${subject} ${collectionName}.`,
                    });
                } else {
                     toast({ title: `Skipping Seed`, description: `${subject} ${collectionName} data already exists.` });
                }
            } catch (error) {
                console.error(`Error seeding ${subject} ${collectionName}:`, error);
                const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
                toast({
                    title: `Error seeding ${subject} ${collectionName}`,
                    description: errorMessage,
                    variant: "destructive"
                });
            }
        };

        await seedData("flashcards", neetBiologyFlashcards, "Biology");
        await seedData("mcqs", neetBiologyMCQs, "Biology");
        await seedData("mcqs", neetChemistryMCQs, "Chemistry");
        await seedData("mcqs", neetPhysicsMCQs, "Physics");
        
        localStorage.setItem('databaseSeeded', 'true');
        setIsSeeding(false);
        toast({ title: "Database seeding complete." });
    };

    seedAllData();

  }, [firestore, toast, isSeeding]);

  return null; // This component does not render anything
}
