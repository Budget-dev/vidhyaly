'use client';

import { useEffect, useState } from 'react';
import { useFirebase } from '@/firebase';
import { collection, doc, writeBatch, getDocs, query, where, limit } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-mcqs-seed';
import { neetChemistryMCQs } from '@/lib/neet-chemistry-mcqs-seed';
import { neetPhysicsMCQs } from '@/lib/neet-physics-mcqs-seed';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type SeedStatus = 'idle' | 'seeding' | 'seeded' | 'skipped' | 'error';

interface SeedTask {
  name: string;
  status: SeedStatus;
}

export default function SeedPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<SeedTask[]>([
    { name: 'Biology Flashcards', status: 'idle' },
    { name: 'Biology MCQs', status: 'idle' },
    { name: 'Chemistry MCQs', status: 'idle' },
    { name: 'Physics MCQs', status: 'idle' },
  ]);

  useEffect(() => {
    if (!firestore) return;

    const hasSeeded = localStorage.getItem('databaseSeeded');
    if (hasSeeded === 'true') {
        setTasks(prev => prev.map(task => ({ ...task, status: 'skipped' })));
        return;
    }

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
    
    const seedAllData = async () => {
        const seedData = async (
            collectionName: string,
            seedArray: any[],
            subject: string,
            taskName: string
        ) => {
            updateTaskStatus(taskName, 'seeding');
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
                    updateTaskStatus(taskName, 'seeded', `Added ${seedArray.length} items.`);
                } else {
                     updateTaskStatus(taskName, 'skipped', `Data already exists.`);
                }
            } catch (error) {
                console.error(`Error seeding ${taskName}:`, error);
                const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
                updateTaskStatus(taskName, 'error', errorMessage);
            }
        };

        await seedData("flashcards", neetBiologyFlashcards, "Biology", "Biology Flashcards");
        await seedData("mcqs", neetBiologyMCQs, "Biology", "Biology MCQs");
        await seedData("mcqs", neetChemistryMCQs, "Chemistry", "Chemistry MCQs");
        await seedData("mcqs", neetPhysicsMCQs, "Physics", "Physics MCQs");
        
        localStorage.setItem('databaseSeeded', 'true');
        toast({ title: "Database Seeding", description: "Process complete." });
    };

    seedAllData();

  }, [firestore, toast]);
  
  const getStatusIcon = (status: SeedStatus) => {
      switch(status) {
          case 'seeding':
              return <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-500" />;
          case 'seeded':
          case 'skipped':
              return <Check className="mr-2 h-5 w-5 text-green-500" />;
          case 'error':
              return <Check className="mr-2 h-5 w-5 text-red-500" />;
          default:
              return <Loader2 className="mr-2 h-5 w-5 animate-spin text-muted-foreground" />;
      }
  }
  
  const getStatusText = (status: SeedStatus) => {
      switch(status) {
            case 'seeding': return 'Seeding...';
            case 'seeded': return 'Completed';
            case 'skipped': return 'Already Seeded';
            case 'error': return 'Error';
            default: return 'Pending...';
      }
  }

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-center justify-center py-16 px-4">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-8">
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Automatic Database Seeding</CardTitle>
                <CardDescription>
                Your database is being populated with the initial set of questions and flashcards. This runs only once.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {tasks.map(task => (
                         <li key={task.name} className="flex items-center text-lg font-semibold">
                            {getStatusIcon(task.status)}
                            <span>{task.name}: </span>
                            <span className="ml-2 text-muted-foreground">{getStatusText(task.status)}</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
