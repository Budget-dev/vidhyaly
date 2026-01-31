
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Wand2, Play, CheckCircle, ShieldCheck, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateWhiteboardLesson } from '@/ai/actions/generate-whiteboard-lesson';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import type { WhiteboardLessonOutput } from '@/lib/types';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Badge } from '@/components/ui/badge';

const lessonFormSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  chapter: z.string().min(1, 'Chapter is required.'),
  topic: z.string().min(1, 'Topic is required.'),
});

type LessonFormInput = z.infer<typeof lessonFormSchema>;

export default function LiveTeacherPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedLesson, setGeneratedLesson] = useState<WhiteboardLessonOutput | null>(null);
  const [aiConfig, setAiConfig] = useState<{ exists: boolean; preferredModel: string } | null>(null);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (user) {
      getUserAIConfig(user.uid).then(config => setAiConfig(config as any));
    }
  }, [user]);

  const form = useForm<LessonFormInput>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      subject: 'Physics',
      chapter: 'Electrostatics',
      topic: 'Capacitance',
    },
  });

  const onSubmit = async (data: LessonFormInput) => {
    if (!user) return;
    setIsLoading(true);
    setGeneratedLesson(null);
    
    try {
      // Step 1: Call Server Action to generate or fetch cached lesson
      const { lesson, isNew } = await generateWhiteboardLesson({
        ...data,
        userId: user.uid
      });
      
      if (isNew) {
        const { firestore } = getFirebaseServices();
        const lessonRef = doc(firestore, 'lessons', lesson.lessonId);
        const firestoreData = {
          ...lesson,
          createdAt: serverTimestamp(),
        };
        
        // Step 2: Write newly generated lesson to client (to pass Auth context to Security Rules)
        // Note: Mutation is NOT awaited to leverage optimistic updates and background sync.
        setDoc(lessonRef, firestoreData)
          .then(() => {
            setGeneratedLesson(lesson);
            toast({
              title: 'Lesson Ready!',
              description: `Your lesson on "${data.topic}" is ready to view.`,
            });
          })
          .catch(async (serverError) => {
            // Construct and emit contextual Permission Error for the write operation
            const permissionError = new FirestorePermissionError({
              path: lessonRef.path,
              operation: 'create',
              requestResourceData: firestoreData
            });
            errorEmitter.emit('permission-error', permissionError);
          });
      } else {
        setGeneratedLesson(lesson);
        toast({
          title: 'Lesson Ready!',
          description: `Your lesson on "${data.topic}" is ready to view.`,
        });
      }

    } catch (error: any) {
      // Handle standard permission errors that might be thrown from the Server Action call
      if (error.code === 'permission-denied' || error.message?.toLowerCase().includes('permission')) {
        const permissionError = new FirestorePermissionError({
          path: `lessons/${data.subject}_${data.chapter}_${data.topic}`.toLowerCase().replace(/\s+/g, '_'),
          operation: 'get'
        });
        errorEmitter.emit('permission-error', permissionError);
      } else {
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: error.message || 'An error occurred while generating the lesson. Please try again.',
        });
      }
    } finally {
        setIsLoading(false);
    }
  };
  
  if (isUserLoading) {
     return <div className="container mx-auto flex justify-center items-center h-screen"><LoadingAnimation /></div>;
  }
  
  if (!user) {
    return (
       <div className="container mx-auto text-center py-16">
            <h2 className="text-2xl font-bold">Please Log In</h2>
            <p className="text-muted-foreground mt-2">You need to be logged in to use the AI Teacher.</p>
            <Button asChild className="mt-4">
                <Link href="/login">Log In</Link>
            </Button>
       </div>
    );
  }

  return (
    <div className="container mx-auto max-w-xl py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          Live AI Teacher
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Enter a topic, and our AI will generate a step-by-step whiteboard lesson for you to watch.
        </p>
        {aiConfig && (
          <div className="flex justify-center mt-4">
            <Badge variant="outline" className="text-[10px] border-primary/20 bg-primary/5">
              {aiConfig.exists ? <ShieldCheck className="h-3 w-3 mr-1 text-green-600" /> : <Globe className="h-3 w-3 mr-1" />}
              AI Bridge: {aiConfig.exists ? 'Personal Workspace' : 'System Default'}
            </Badge>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create a New Lesson</CardTitle>
          <CardDescription>
            Tell the AI what you want to learn. If a lesson already exists, it will be loaded instantly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Physics" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="chapter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chapter</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Electrostatics" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topic</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Capacitance" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" size="lg" className="w-full font-bold" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-5 w-5" />
                )}
                Generate Lesson
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {generatedLesson && (
        <Card className="mt-8 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                    <CheckCircle className="h-6 w-6" />
                    Lesson Ready!
                </CardTitle>
                <CardDescription className="text-green-600 dark:text-green-400">
                    Your lesson has been generated and saved. You can start learning now or come back to it later.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button asChild className="w-full font-bold">
                    <Link href={`/live/whiteboard/${generatedLesson.lessonId}`}>
                        <Play className="mr-2 h-5 w-5" />
                        Start Lesson
                    </Link>
                </Button>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
