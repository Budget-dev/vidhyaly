
'use client';

import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, query, where } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetChemistryFlashcards } from '@/lib/neet-chemistry-flashcards-seed';
import { neetPhysicsFlashcards } from '@/lib/neet-physics-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';
import { neetChemistryMCQs } from '@/lib/neet-chemistry-mcqs-seed';
import { neetPhysicsMCQs } from '@/lib/neet-physics-mcqs-seed';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Loader2, Info, AlertTriangle, Database } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type SeedStatus = 'idle' | 'checking' | 'seeding' | 'seeded' | 'skipped' | 'error';

interface SeedTask {
  name: string;
  status: SeedStatus;
}

export default function SeedPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<SeedTask[]>([
    { name: 'Biology Flashcards', status: 'idle' },
    { name: 'Chemistry Flashcards', status: 'idle' },
    { name: 'Physics Flashcards', status: 'idle' },
    { name: 'Biology MCQs', status: 'idle' },
    { name: 'Chemistry MCQs', status: 'idle' },
    { name: 'Physics MCQs', status: 'idle' },
    { name: 'Chapter Metadata', status: 'idle' },
  ]);
  const [isSeedingRun, setIsSeedingRun] = useState(false);

  useEffect(() => {
    if (!firestore || isSeedingRun) return;
    setIsSeedingRun(true); // Ensure this runs only once per page load

    const updateTaskStatus = (name: string, status: SeedStatus, description?: string) => {
        setTasks(prev => prev.map(task => task.name === name ? { ...task, status } : task));
        if (description) {
            toast({
                title: name,
                description,
                variant: status === 'error' ? 'destructive' : 'default',
            });
        }
    };

    const seedChapterMetadata = async () => {
        const taskName = 'Chapter Metadata';
        updateTaskStatus(taskName, 'seeding');
        try {
            const metadataCollection = collection(firestore, 'chapterMetadata');
            
            // Delete existing metadata to ensure a clean seed
            const deleteQuery = query(metadataCollection, where("exam", "==", "NEET"));
            const toDeleteSnapshot = await getDocs(deleteQuery);
            if (!toDeleteSnapshot.empty) {
                const deleteBatch = writeBatch(firestore);
                toDeleteSnapshot.forEach(doc => deleteBatch.delete(doc.ref));
                await deleteBatch.commit();
            }
            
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

            processItems(neetBiologyFlashcards, 'flashcard');
            processItems(neetChemistryFlashcards, 'flashcard');
            processItems(neetPhysicsFlashcards, 'flashcard');
            processItems(neetBiologyMCQs, 'mcq');
            processItems(neetChemistryMCQs, 'mcq');
            processItems(neetPhysicsMCQs, 'mcq');

            const metadataToSeed = Array.from(chapterData.values());
            const batch = writeBatch(firestore);
            metadataToSeed.forEach((item) => {
                const docRef = doc(metadataCollection);
                batch.set(docRef, item);
            });
            await batch.commit();

            updateTaskStatus(taskName, 'seeded', `Generated metadata for ${metadataToSeed.length} chapters.`);
        } catch (error) {
            console.error(`Error seeding ${taskName}:`, error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            updateTaskStatus(taskName, 'error', errorMessage);
        }
    };
    
    const seedData = async (
            collectionName: string,
            seedArray: any[],
            subject: string,
            taskName: string
        ) => {
            updateTaskStatus(taskName, 'seeding');
            try {
                const dataCollection = collection(firestore, collectionName);

                // Delete existing data for the subject to ensure a clean seed
                const deleteQuery = query(dataCollection, where("subject", "==", subject));
                const toDeleteSnapshot = await getDocs(deleteQuery);
                if (!toDeleteSnapshot.empty) {
                    const deleteBatch = writeBatch(firestore);
                    toDeleteSnapshot.forEach(doc => deleteBatch.delete(doc.ref));
                    await deleteBatch.commit();
                }

                // Seed new data
                const seedBatch = writeBatch(firestore);
                seedArray.forEach((item) => {
                    const docRef = doc(dataCollection);
                    seedBatch.set(docRef, item);
                });
                await seedBatch.commit();
                updateTaskStatus(taskName, 'seeded', `Successfully seeded ${seedArray.length} items.`);
            } catch (error) {
                console.error(`Error seeding ${taskName}:`, error);
                const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
                updateTaskStatus(taskName, 'error', errorMessage);
            }
        };

    const seedAllData = async () => {
        toast({ title: "Database Seeding", description: "Starting full data refresh. This may take a moment.", icon: <Database className="h-5 w-5" /> });
        
        const seedingPromises = [
            seedData("flashcards", neetBiologyFlashcards, "Biology", "Biology Flashcards"),
            seedData("flashcards", neetChemistryFlashcards, "Chemistry", "Chemistry Flashcards"),
            seedData("flashcards", neetPhysicsFlashcards, "Physics", "Physics Flashcards"),
            seedData("mcqs", neetBiologyMCQs, "Biology", "Biology MCQs"),
            seedData("mcqs", neetChemistryMCQs, "Chemistry", "Chemistry MCQs"),
            seedData("mcqs", neetPhysicsMCQs, "Physics", "Physics MCQs")
        ];

        await Promise.all(seedingPromises);
        
        await seedChapterMetadata();
        
        toast({ title: "Database Seeding Complete", description: "All data has been successfully refreshed." });
    };

    seedAllData();

  }, [firestore, toast, isSeedingRun]);
  
  const getStatusIcon = (status: SeedStatus) => {
      switch(status) {
          case 'checking':
          case 'seeding':
              return <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-500" />;
          case 'seeded':
              return <Check className="mr-2 h-5 w-5 text-green-500" />;
          case 'skipped':
              return <Info className="mr-2 h-5 w-5 text-yellow-500" />;
          case 'error':
              return <AlertTriangle className="mr-2 h-5 w-5 text-red-500" />;
          default:
              return <Loader2 className="mr-2 h-5 w-5 animate-spin text-muted-foreground" />;
      }
  }
  
  const getStatusText = (status: SeedStatus) => {
      switch(status) {
            case 'checking': return 'Preparing...';
            case 'seeding': return 'Seeding data...';
            case 'seeded': return 'Completed';
            case 'skipped': return 'Skipped';
            case 'error': return 'Error';
            default: return 'Pending...';
      }
  }

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-center justify-center py-16 px-4">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-8">
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Full Database Seed</CardTitle>
                <CardDescription>
                This page will clear and re-seed the entire public database for NEET flashcards, MCQs, and chapter metadata. This ensures your app has a fresh and complete dataset.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {tasks.map(task => (
                         <li key={task.name} className="flex items-center text-lg font-semibold">
                            {getStatusIcon(task.status)}
                            <span>{task.name}: </span>
                            <span className="ml-2 font-medium text-muted-foreground">{getStatusText(task.status)}</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

    
