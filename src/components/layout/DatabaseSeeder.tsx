'use client';

import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, writeBatch, getDocs, limit, query } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetChemistryFlashcards } from '@/lib/neet-chemistry-flashcards-seed';
import { neetPhysicsFlashcards } from '@/lib/neet-physics-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';
import { neetChemistryMCQs } from '@/lib/neet-chemistry-mcqs-seed';
import { neetPhysicsMCQs } from '@/lib/neet-physics-mcqs-seed';

const SEED_FLAG = 'database_seeded_v1';

export function DatabaseSeeder() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    const performSeedCheck = async () => {
      if (!firestore || isSeeding) return;

      const hasBeenSeeded = localStorage.getItem(SEED_FLAG);
      if (hasBeenSeeded) {
        return;
      }

      setIsSeeding(true);

      try {
        // Check if the database is truly empty to avoid re-seeding on different browsers/devices
        const flashcardsCheck = await getDocs(query(collection(firestore, 'flashcards'), limit(1)));
        if (!flashcardsCheck.empty) {
          localStorage.setItem(SEED_FLAG, 'true');
          setIsSeeding(false);
          return;
        }

        toast({
          title: 'Database Setup',
          description: 'Populating the app with initial study data. This may take a moment...',
        });

        const allFlashcards = [
          ...neetBiologyFlashcards,
          ...neetChemistryFlashcards,
          ...neetPhysicsFlashcards,
        ];

        const allMCQs = [
          ...neetBiologyMCQs,
          ...neetChemistryMCQs,
          ...neetPhysicsMCQs,
        ];
        
        let batch = writeBatch(firestore);
        let opCount = 0;

        // Seed Flashcards
        const flashcardsCollection = collection(firestore, 'flashcards');
        allFlashcards.forEach(item => {
          batch.set(collection(flashcardsCollection).doc(), item);
          opCount++;
        });

        // Seed MCQs
        const mcqsCollection = collection(firestore, 'mcqs');
        allMCQs.forEach(item => {
          batch.set(collection(mcqsCollection).doc(), item);
          opCount++;
        });

        if (opCount > 0) {
          await batch.commit();
        }

        localStorage.setItem(SEED_FLAG, 'true');
        toast({
          title: 'Seeding Complete',
          description: 'The database has been populated successfully.',
        });

      } catch (error) {
        console.error('Automatic seeding failed:', error);
        toast({
          variant: 'destructive',
          title: 'Seeding Failed',
          description: 'Could not automatically populate the database. Please check console for errors.',
        });
      } finally {
        setIsSeeding(false);
      }
    };

    performSeedCheck();
  }, [firestore, toast, isSeeding]);

  return null; // This component does not render anything
}
