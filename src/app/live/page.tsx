'use client';

import { useState, useEffect } from 'react';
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
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import type { WhiteboardLessonOutput } from '@/lib/types';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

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
      const lesson = await generateWhiteboardLesson({
        ...data,
        userId: user.uid
      });
      
      if (!lesson || !lesson.steps || lesson.steps.length === 0) {
          throw new Error("The AI Teacher couldn't structure this topic. Try rephrasing the topic or selecting a standard NEET subject.");
      }

      setGeneratedLesson(lesson);
      toast({
        title: 'Lesson Ready!',
        description: `The AI Teacher has prepared your lecture on "${data.topic}".`,
      });

    } catch (error: any) {
      console.error("Generation Failed:", error);
      toast({
        variant: 'destructive',
        title: 'Academic Sync Failed',
        description: error.message || 'The AI service is currently at capacity. Please try again in a few minutes or switch models in your AI Workspace.',
      });
    } finally {
        setIsLoading(false);
    }
  };
  
  if (isUserLoading) {
     return <div className="container mx-auto flex justify-center items-center min-h-[80vh]"><LoadingAnimation /></div>;
  }
  
  if (!user) {
    return (
       <div className="container mx-auto text-center py-24 px-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-3xl font-black text-primary uppercase tracking-tighter">Access Restricted</h2>
            <p className="text-muted-foreground mt-2 max-w-sm mx-auto font-medium">Log in to Vidhyaly to start interactive whiteboard lessons powered by AI.</p>
            <Button asChild className="mt-8 font-black uppercase tracking-widest text-xs h-14 px-12 rounded-xl shadow-xl bg-primary active:scale-95 transition-all">
                <Link href="/login">Authenticate to Continue</Link>
            </Button>
       </div>
    );
  }

  return (
    <div className="container mx-auto max-w-xl py-12 px-4 md:py-20 pb-32">
      <div className="text-center mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
        <h1 className="font-headline text-5xl font-black tracking-tighter text-primary uppercase">
          Live AI Teacher
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
          The ultimate interactive classroom. Enter any NEET topic and watch the AI explain it step-by-step.
        </p>
        {aiConfig && (
          <div className="flex justify-center mt-6">
            <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-primary/20 bg-primary/5 px-4 py-1.5 rounded-lg">
              {aiConfig.exists ? <ShieldCheck className="h-3 w-3 mr-2 text-green-600" /> : <Globe className="h-3 w-3 mr-2 text-primary" />}
              Bridge: {aiConfig.exists ? 'Personal Workspace' : 'System Default'}
            </Badge>
          </div>
        )}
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
                      <Input placeholder="e.g., Physics" {...field} className="h-14 font-bold rounded-xl border-2 focus-visible:ring-primary" />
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
                        <Input placeholder="e.g., Electrostatics" {...field} className="h-14 font-bold rounded-xl border-2 focus-visible:ring-primary" />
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
                        <Input placeholder="e.g., Capacitance" {...field} className="h-14 font-bold rounded-xl border-2 focus-visible:ring-primary" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              </div>
              <div className="bg-secondary/50 p-4 rounded-xl border-2 border-dashed flex items-start gap-3 my-2">
                <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-[10px] text-muted-foreground font-bold leading-relaxed">
                    Note: Complex formulas and diagrams may take up to 30 seconds to generate. Ensure you have a stable connection.
                </p>
              </div>
              <Button type="submit" size="lg" className="w-full font-black uppercase tracking-widest text-xs h-14 bg-primary shadow-xl hover:shadow-2xl transition-all active:scale-[0.98]" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-5 w-5" />
                )}
                Generate Session
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {generatedLesson && (
        <div className="mt-24 space-y-10 animate-in zoom-in-95 duration-500 pb-20">
          <div className="flex items-center gap-4 px-2">
            <div className="h-px flex-1 bg-slate-100" />
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <div className="h-px flex-1 bg-slate-100" />
          </div>
          <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 shadow-lg border-2">
              <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-green-800 dark:text-green-300 font-black tracking-tight">
                      <CheckCircle className="h-6 w-6" />
                      Lecture Prepared!
                  </CardTitle>
                  <CardDescription className="text-green-700 dark:text-green-400 font-bold">
                      The AI Teacher has indexed your lesson on "{form.getValues('topic')}".
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <Button asChild className="w-full font-black uppercase tracking-widest text-xs h-14 bg-green-600 hover:bg-green-700 text-white shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99]">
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
