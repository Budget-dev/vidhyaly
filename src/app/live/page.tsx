'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, Wand2, Play, CheckCircle, ShieldCheck, Globe, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateWhiteboardLesson } from '@/ai/actions/generate-whiteboard-lesson';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import type { WhiteboardLessonOutput } from '@/lib/types';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import { Badge } from '@/components/ui/badge';

const lessonFormSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  chapter: z.string().min(1, 'Chapter is required.'),
  topic: z.string().min(1, 'Topic is required.'),
});

type LessonFormInput = z.infer<typeof lessonFormSchema>;

export default function LiveTeacherPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [generatedLesson, setGeneratedLesson] = useState<WhiteboardLessonOutput | null>(null);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const form = useForm<LessonFormInput>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      subject: 'Biology',
      chapter: 'Genetics',
      topic: 'DNA Replication',
    },
  });

  const onSubmit = async (data: LessonFormInput) => {
    if (!user) return;
    setIsLoading(true);
    setGeneratedLesson(null);
    
    try {
      const result = await generateWhiteboardLesson({
        ...data,
        userId: user.uid
      });
      
      if ('error' in result) {
        throw new Error(result.error);
      }

      setGeneratedLesson(result);
      toast({
        title: 'Lesson Ready!',
        description: `The AI Teacher has prepared your lecture.`,
      });

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: error.message || 'The AI service is currently unavailable.',
      });
    } finally {
        setIsLoading(false);
    }
  };
  
  if (isUserLoading || !user) {
     return <div className="container mx-auto flex justify-center items-center min-h-[80vh]"><LoadingAnimation /></div>;
  }

  return (
    <div className="container mx-auto max-w-xl py-12 px-4 md:py-20 pb-32">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-black tracking-tighter text-primary uppercase">
          Live AI Teacher
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
          The ultimate interactive classroom. Enter any NEET topic and watch the AI explain it step-by-step.
        </p>
      </div>

      <Card className="shadow-soft border-slate-100 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary" />
        <CardHeader className="bg-slate-50/50 pb-8">
          <CardTitle className="text-lg font-black uppercase tracking-tight">Lesson Architect</CardTitle>
          <CardDescription className="font-medium">
            Lessons are generated once and cached for the global community.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Subject Area</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Physics" {...field} className="h-14 font-bold rounded-xl border-2" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="chapter"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Chapter</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., Cell" {...field} className="h-14 font-bold rounded-xl border-2" />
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
                        <FormLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Specific Topic</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., DNA" {...field} className="h-14 font-bold rounded-xl border-2" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>
              <Button type="submit" size="lg" className="w-full font-black uppercase tracking-widest text-xs h-14 bg-primary shadow-xl" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5" />}
                Generate Session
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {generatedLesson && (
        <div className="mt-24 space-y-10 animate-in zoom-in-95 duration-500 pb-20">
          <Card className="bg-green-50 border-green-200 shadow-lg border-2">
              <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-green-800 font-black tracking-tight">
                      <CheckCircle className="h-6 w-6" />
                      Lecture Prepared!
                  </CardTitle>
                  <CardDescription className="text-green-700 font-bold">
                      The AI Teacher has prepared your lesson on "{form.getValues('topic')}".
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <Button asChild className="w-full font-black uppercase tracking-widest text-xs h-14 bg-green-600 hover:bg-green-700">
                      <Link href={`/live/whiteboard/${generatedLesson.lessonId}`}>
                          <Play className="mr-2 h-5 w-5 fill-current" />
                          Enter Digital Classroom
                      </Link>
                  </Button>
              </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}