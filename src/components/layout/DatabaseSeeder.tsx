'use client';

import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, limit, query } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetChemistryFlashcards } from '@/lib/neet-chemistry-flashcards-seed';
import { neetPhysicsFlashcards } from '@/lib/neet-physics-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';
import { neetChemistryMCQs } from '@/lib/neet-chemistry-mcqs-seed';
import { neetPhysicsMCQs } from '@/lib/neet-physics-mcqs-seed';

const SEED_FLAG = 'database_seeded_v2_auto';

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
        const flashcardsCheck = await getDocs(query(collection(firestore, 'flashcards'), limit(1)));
        if (!flashcardsCheck.empty) {
          localStorage.setItem(SEED_FLAG, 'true');
          setIsSeeding(false);
          return;
        }

        toast({
          title: 'Initializing Database',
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

        const commitBatch = async () => {
            await batch.commit();
            batch = writeBatch(firestore);
            opCount = 0;
        }

        // Seed Flashcards
        const flashcardsCollection = collection(firestore, 'flashcards');
        for (const item of allFlashcards) {
          const newDocRef = doc(flashcardsCollection);
          batch.set(newDocRef, item);
          opCount++;
          if (opCount >= 499) await commitBatch();
        }

        // Seed MCQs
        const mcqsCollection = collection(firestore, 'mcqs');
        for (const item of allMCQs) {
          const newDocRef = doc(mcqsCollection);
          batch.set(newDocRef, item);
          opCount++;
          if (opCount >= 499) await commitBatch();
        }

        // Generate and Seed Chapter Metadata
        const chapterData = new Map<string, { exam: string; subject: string; chapterName: string; flashcardCount: number; mcqCount: number }>();
        
        const processItems = (items: any[], type: 'flashcard' | 'mcq') => {
            items.forEach(item => {
                const key = `${item.subject}-${item.chapter}`;
                if (!chapterData.has(key)) {
                    chapterData.set(key, { exam: 'NEET', subject: item.subject, chapterName: item.chapter, flashcardCount: 0, mcqCount: 0 });
                }
                const data = chapterData.get(key)!;
                if (type === 'flashcard') data.flashcardCount++;
                else if (type === 'mcq') data.mcqCount++;
            });
        };

        processItems(allFlashcards, 'flashcard');
        processItems(allMCQs, 'mcq');

        const metadataCollection = collection(firestore, 'chapterMetadata');
        const metadataToSeed = Array.from(chapterData.values());
        
        for (const item of metadataToSeed) {
            const newDocRef = doc(metadataCollection);
            batch.set(newDocRef, item);
            opCount++;
            if (opCount >= 499) await commitBatch();
        }

        if (opCount > 0) {
          await batch.commit();
        }

        localStorage.setItem(SEED_FLAG, 'true');
        toast({
          title: 'Database Ready',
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

    if(firestore) {
      performSeedCheck();
    }
  }, [firestore, toast, isSeeding]);

  return null;
}
