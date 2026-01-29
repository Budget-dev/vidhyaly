'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateWhiteboardLesson } from '@/ai/actions/generate-whiteboard-lesson';
import { useRouter } from 'next/navigation';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const lessonFormSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  chapter: z.string().min(1, 'Chapter is required.'),
  topic: z.string().min(1, 'Topic is required.'),
});

type LessonFormInput = z.infer<typeof lessonFormSchema>;

export default function LiveTeacherPage() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  const form = useForm<LessonFormInput>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      subject: 'Physics',
      chapter: 'Electrostatics',
      topic: 'Capacitance',
    },
  });

  const onSubmit = async (data: LessonFormInput) => {
    setIsLoading(true);
    try {
      // 1. Generate lesson from AI
      const result = await generateWhiteboardLesson(data);
      
      // 2. Save lesson to Firestore (non-blocking)
      const { firestore } = getFirebaseServices();
      const lessonId = result.lessonId;
      const lessonRef = doc(firestore, 'lessons', lessonId);
      
      const lessonData = {
        ...result,
        createdAt: serverTimestamp(),
      };

      setDoc(lessonRef, lessonData).catch(serverError => {
        const permissionError = new FirestorePermissionError({
          path: lessonRef.path,
          operation: 'create',
          requestResourceData: lessonData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });

      toast({
        title: 'Lesson Generated!',
        description: `Redirecting you to the whiteboard for ${data.topic}...`,
      });

      // 3. Redirect to the whiteboard player page optimistically
      router.push(`/live/whiteboard/${lessonId}`);

    } catch (error) {
      console.error('Lesson generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'An AI error occurred while generating the lesson. Please try again.',
      });
      setIsLoading(false);
    }
  };
  
  if (isUserLoading) {
     return <div className="container mx-auto flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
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
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create a New Lesson</CardTitle>
          <CardDescription>
            Tell the AI what you want to learn.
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
                Generate Lesson & Start Whiteboard
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
