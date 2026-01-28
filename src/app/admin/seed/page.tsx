'use client';

import { useCallback, useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, query, where } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetChemistryFlashcards } from '@/lib/neet-chemistry-flashcards-seed';
import { neetPhysicsFlashcards } from '@/lib/neet-physics-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';
import { neetChemistryMCQs } from '@/lib/neet-chemistry-mcqs-seed';
import { neetPhysicsMCQs } from '@/lib/neet-physics-mcqs-seed';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Loader2, Info, AlertTriangle, Database, Rocket } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

type SeedStatus = 'idle' | 'seeding' | 'seeded' | 'error';
type SeedTaskName = 'Biology Flashcards' | 'Chemistry Flashcards' | 'Physics Flashcards' | 'Biology MCQs' | 'Chemistry MCQs' | 'Physics MCQs' | 'Chapter Metadata';

interface SeedTask {
  name: SeedTaskName;
  status: SeedStatus;
}

const initialTasks: SeedTask[] = [
    { name: 'Biology Flashcards', status: 'idle' },
    { name: 'Chemistry Flashcards', status: 'idle' },
    { name: 'Physics Flashcards', status: 'idle' },
    { name: 'Biology MCQs', status: 'idle' },
    { name: 'Chemistry MCQs', status: 'idle' },
    { name: 'Physics MCQs', status: 'idle' },
    { name: 'Chapter Metadata', status: 'idle' },
];

export default function SeedPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<SeedTask[]>(initialTasks);
  const [isSeeding, setIsSeeding] = useState(false);

  const getStatusIcon = (status: SeedStatus) => {
      switch(status) {
          case 'seeding':
              return <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-500" />;
          case 'seeded':
              return <Check className="mr-2 h-5 w-5 text-green-500" />;
          case 'error':
              return <AlertTriangle className="mr-2 h-5 w-5 text-red-500" />;
          case 'idle':
          default:
              return <Info className="mr-2 h-5 w-5 text-muted-foreground" />;
      }
  }
  
  const getStatusText = (status: SeedStatus) => {
      switch(status) {
            case 'seeding': return 'Seeding...';
            case 'seeded': return 'Completed';
            case 'error': return 'Error';
            case 'idle':
            default: return 'Idle';
      }
  }

  const updateTaskStatus = useCallback((name: SeedTaskName, status: SeedStatus, description?: string) => {
    setTasks(prev => prev.map(task => task.name === name ? { ...task, status } : task));
    if (description && status !== 'seeding') {
        toast({
            title: name,
            description,
            variant: status === 'error' ? 'destructive' : 'default',
        });
    }
  }, [toast]);

  const doSeedData = useCallback(async (collectionName: 'flashcards' | 'mcqs', seedArray: any[], subject: string, taskName: SeedTaskName) => {
    if (!firestore) return;
    updateTaskStatus(taskName, 'seeding');
    try {
        const dataCollection = collection(firestore, collectionName);
        const deleteQuery = query(dataCollection, where("subject", "==", subject));
        const toDeleteSnapshot = await getDocs(deleteQuery);
        
        let batch = writeBatch(firestore);
        let count = 0;

        if (!toDeleteSnapshot.empty) {
            toDeleteSnapshot.forEach(doc => {
                batch.delete(doc.ref);
                count++;
                if (count >= 499) { // Firestore batch limit
                    batch.commit();
                    batch = writeBatch(firestore);
                    count = 0;
                }
            });
        }
        
        seedArray.forEach((item) => {
            const docRef = doc(dataCollection);
            batch.set(docRef, item);
            count++;
            if (count >= 499) {
                batch.commit();
                batch = writeBatch(firestore);
                count = 0;
            }
        });

        await batch.commit(); // Commit any remaining operations
        updateTaskStatus(taskName, 'seeded', `Seeded ${seedArray.length} items.`);
    } catch (error) {
        console.error(`Error seeding ${taskName}:`, error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        updateTaskStatus(taskName, 'error', errorMessage);
    }
  }, [firestore, updateTaskStatus]);

  const doSeedChapterMetadata = useCallback(async () => {
    if (!firestore) return;
    const taskName = 'Chapter Metadata';
    updateTaskStatus(taskName, 'seeding');
    try {
        const metadataCollection = collection(firestore, 'chapterMetadata');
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
  }, [firestore, updateTaskStatus]);

  const handleSeedAllData = useCallback(async () => {
    if (!firestore) return;
    setIsSeeding(true);
    toast({ title: "Database Seeding", description: "Starting full data refresh...", icon: <Database className="h-5 w-5" /> });
    setTasks(initialTasks.map(t => ({...t, status: 'idle'}))); // Reset status
    
    await Promise.all([
        doSeedData("flashcards", neetBiologyFlashcards, "Biology", "Biology Flashcards"),
        doSeedData("flashcards", neetChemistryFlashcards, "Chemistry", "Chemistry Flashcards"),
        doSeedData("flashcards", neetPhysicsFlashcards, "Physics", "Physics Flashcards"),
        doSeedData("mcqs", neetBiologyMCQs, "Biology", "Biology MCQs"),
        doSeedData("mcqs", neetChemistryMCQs, "Chemistry", "Chemistry MCQs"),
        doSeedData("mcqs", neetPhysicsMCQs, "Physics", "Physics MCQs")
    ]);
    
    // This MUST run after all other data has been seeded
    await doSeedChapterMetadata();
    
    toast({ title: "Database Seeding Complete", description: "All data has been refreshed." });
    setIsSeeding(false);
  }, [firestore, doSeedData, doSeedChapterMetadata, toast]);

  const handleIndividualSeed = useCallback(async (collectionName: 'flashcards' | 'mcqs', seedArray: any[], subject: string, taskName: SeedTaskName) => {
    setIsSeeding(true);
    await doSeedData(collectionName, seedArray, subject, taskName);
    // Regenerate metadata after any individual seed operation
    await doSeedChapterMetadata();
    setIsSeeding(false);
  }, [doSeedData, doSeedChapterMetadata]);

  const handleMetadataSeed = useCallback(async () => {
    setIsSeeding(true);
    await doSeedChapterMetadata();
    setIsSeeding(false);
  }, [doSeedChapterMetadata]);

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-start justify-center py-16 px-4">
      <div className="grid w-full max-w-4xl grid-cols-1 gap-8">
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Database Seeding Controls</CardTitle>
                <CardDescription>
                Manually trigger seeding for public NEET study materials. Seeding data will delete existing flashcards/MCQs for a subject and replace them with the new set.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Card className="flex flex-col">
                        <CardHeader>
                            <CardTitle>Full Database Seed</CardTitle>
                            <CardDescription>This is the fastest way to do a complete refresh. Clears and seeds all flashcards, MCQs, and metadata. Usually takes less than 20 seconds.</CardDescription>
                        </CardHeader>
                        <CardFooter className="mt-auto">
                            <Button size="lg" className="w-full" onClick={handleSeedAllData} disabled={isSeeding}>
                                {isSeeding ? <Loader2 className="mr-2 h-5 w-5 animate-spin"/> : <Database className="mr-2 h-5 w-5" />}
                                Seed All Data
                            </Button>
                        </CardFooter>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle>Selective Seeding</CardTitle>
                            <CardDescription>Run individual seeding tasks. Useful for updating specific subjects. Regenerates chapter metadata afterwards.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                           <Button variant="outline" onClick={() => handleIndividualSeed('flashcards', neetBiologyFlashcards, 'Biology', 'Biology Flashcards')} disabled={isSeeding}>Biology Flashcards</Button>
                           <Button variant="outline" onClick={() => handleIndividualSeed('mcqs', neetBiologyMCQs, 'Biology', 'Biology MCQs')} disabled={isSeeding}>Biology MCQs</Button>
                           <Button variant="outline" onClick={() => handleIndividualSeed('flashcards', neetChemistryFlashcards, 'Chemistry', 'Chemistry Flashcards')} disabled={isSeeding}>Chemistry Flashcards</Button>
                           <Button variant="outline" onClick={() => handleIndividualSeed('mcqs', neetChemistryMCQs, 'Chemistry', 'Chemistry MCQs')} disabled={isSeeding}>Chemistry MCQs</Button>
                           <Button variant="outline" onClick={() => handleIndividualSeed('flashcards', neetPhysicsFlashcards, 'Physics', 'Physics Flashcards')} disabled={isSeeding}>Physics Flashcards</Button>
                           <Button variant="outline" onClick={() => handleIndividualSeed('mcqs', neetPhysicsMCQs, 'Physics', 'Physics MCQs')} disabled={isSeeding}>Physics MCQs</Button>
                           <Button variant="secondary" className="col-span-2" onClick={handleMetadataSeed} disabled={isSeeding}>
                                <Rocket className="mr-2 h-4 w-4" />
                                Regenerate Chapter Metadata Only
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <Separator className="my-8" />
                
                <div>
                    <h3 className="text-lg font-semibold mb-4">Seeding Status</h3>
                    <ul className="space-y-4">
                        {tasks.map(task => (
                            <li key={task.name} className="flex items-center text-md font-semibold">
                                {getStatusIcon(task.status)}
                                <span>{task.name}: </span>
                                <span className="ml-2 font-medium text-muted-foreground">{getStatusText(task.status)}</span>
                            </li>
                        ))}
                    </ul>
                </div>

            </CardContent>
        </Card>
      </div>
    </div>
  );
}
