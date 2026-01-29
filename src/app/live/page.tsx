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
import type { WhiteboardLessonOutput } from '@/lib/types';

const lessonFormSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  chapter: z.string().min(1, 'Chapter is required.'),
  topic: z.string().min(1, 'Topic is required.'),
});

type LessonFormInput = z.infer<typeof lessonFormSchema>;

export default function LiveTeacherPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [lessonData, setLessonData] = useState<WhiteboardLessonOutput | null>(null);
  const { toast } = useToast();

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
    setLessonData(null);
    try {
      const result = await generateWhiteboardLesson(data);
      setLessonData(result);
      toast({
        title: 'Lesson Generated!',
        description: `Your lesson on ${data.topic} is ready.`,
      });
    } catch (error) {
      console.error('Lesson generation error:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'The AI failed to generate the lesson. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          Live AI Teacher
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Enter a topic, and our AI will generate a step-by-step whiteboard lesson for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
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

        <Card className="md:col-span-1 h-full">
            <CardHeader>
                <CardTitle>Generated Lesson Data</CardTitle>
                <CardDescription>
                The raw JSON output from the AI will appear here.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="bg-secondary rounded-md p-4 h-[450px] overflow-y-auto">
                    {isLoading && <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                    {lessonData && (
                        <pre className="text-xs whitespace-pre-wrap">
                            {JSON.stringify(lessonData, null, 2)}
                        </pre>
                    )}
                    {!isLoading && !lessonData && (
                        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                            Lesson output will be shown here.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
