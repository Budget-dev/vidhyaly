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
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import type { WhiteboardLessonOutput } from '@/lib/types';

const lessonFormSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  chapter: z.string().min(1, 'Chapter is required.'),
  topic: z.string().min(1, 'Topic is required.'),
});

type LessonFormInput = z.infer<typeof lessonFormSchema>;

export default function LiveTeacherPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedLesson, setGeneratedLesson] = useState<WhiteboardLessonOutput | null>(null);
  const { toast } = useToast();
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
    setGeneratedLesson(null);
    try {
      // 1. Generate lesson from AI
      const result = await generateWhiteboardLesson(data);
      
      // 2. Display the generated lesson for manual seeding
      setGeneratedLesson(result);

      toast({
        title: 'Lesson Generated!',
        description: `Scroll down to see the lesson JSON. You can copy this to seed your database.`,
      });

    } catch (error) {
      console.error('Lesson generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'An AI error occurred while generating the lesson. Please try again.',
      });
    } finally {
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
                Generate Lesson
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {generatedLesson && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Generated Lesson JSON</CardTitle>
            <CardDescription>
              Copy the content below and manually add it as a new document in your Firestore 'lessons' collection. Use the `lessonId` as the document ID.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="p-4 bg-secondary rounded-md overflow-x-auto text-sm">
              {JSON.stringify(generatedLesson, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
