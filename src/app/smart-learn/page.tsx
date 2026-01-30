'use client';

import { useState, useEffect, useRef } from 'react';
import { generateFlowchartFromImage } from '@/ai/actions/generate-flowchart-from-image';
import { explainImageWithText } from '@/ai/actions/explain-image-with-text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Loader2, Wand2, FileQuestion, MessageSquare, Workflow } from 'lucide-react';
import Image from 'next/image';
import mermaid from 'mermaid';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { LoadingAnimation } from '@/components/ui/loading-animation';

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'loose',
});

export default function SmartLearnPage() {
  const [question, setQuestion] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);

  const [explanation, setExplanation] = useState<string | null>(null);
  const [flowchart, setFlowchart] = useState<string | null>(null);
  const [view, setView] = useState<'explanation' | 'flowchart' | null>(null);
  
  const [isLoading, setIsLoading] = useState(false); 
  const [isGeneratingFlowchart, setIsGeneratingFlowchart] = useState(false); 

  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mermaidRef = useRef<HTMLDivElement>(null);
  const [mermaidKey, setMermaidKey] = useState(0);

  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (view === 'flowchart' && flowchart && mermaidRef.current) {
      mermaidRef.current.innerHTML = flowchart;
      try {
        mermaid.run({
            nodes: [mermaidRef.current],
        });
      } catch (e) {
        console.error("Mermaid rendering error:", e);
        toast({
            variant: "destructive",
            title: "Flowchart Error",
            description: "Could not render the generated flowchart."
        })
      }
    }
  }, [view, flowchart, mermaidKey, toast]);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: 'destructive',
          title: 'File Too Large',
          description: 'Please select an image file smaller than 4MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        setImagePreview(URL.createObjectURL(file));
        setImageDataUri(dataUri);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageDataUri || !question.trim() || !user) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please upload an image and ask a question.',
      });
      return;
    }

    setIsLoading(true);
    setExplanation(null);
    setFlowchart(null);
    setView(null);

    try {
      const result = await explainImageWithText({
        userId: user.uid,
        imageDataUri,
        question,
      });
      setExplanation(result.explanation);
      setView('explanation');
    } catch (error: any) {
      console.error('Explanation generation error:', error);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: error.message || 'Failed to generate an explanation. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateFlowchart = async () => {
    if (!imageDataUri || !question.trim() || !user) return;
    
    setView('flowchart');

    if (flowchart) return;

    setIsGeneratingFlowchart(true);
    try {
      const result = await generateFlowchartFromImage({
        userId: user.uid,
        imageDataUri,
        question,
      });
      setFlowchart(result.flowchart);
      setMermaidKey(prev => prev + 1);
    } catch (error: any) {
      console.error('Flowchart generation error:', error);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: error.message || 'Failed to generate flowchart. Please try again.',
      });
      setView('explanation');
    } finally {
      setIsGeneratingFlowchart(false);
    }
  };


  const handleCardClick = () => {
    fileInputRef.current?.click();
  }

  if (isUserLoading) {
    return (
        <div className="container mx-auto flex flex-col items-center justify-center min-h-screen">
            <LoadingAnimation />
        </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4">
        <div className="text-center">
          <Wand2 className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 text-2xl font-bold">Authentication Required</h2>
          <p className="mt-2 text-muted-foreground">Please log in to use the Smart Learn feature.</p>
          <Button asChild className="mt-6">
            <Link href="/login">Log In</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          Smart Learn
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Upload an image, ask a question, and get a simple explanation or a flowchart.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <Card>
          <CardHeader>
            <CardTitle>1. Upload Content</CardTitle>
            <CardDescription>Select an image of a diagram, text, or problem.</CardDescription>
          </CardHeader>
          <CardContent>
            <Input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="hidden"
            />
            <div
              onClick={handleCardClick}
              className="mt-2 flex justify-center items-center flex-col rounded-lg border-2 border-dashed border-muted h-64 p-4 text-center cursor-pointer hover:border-primary hover:bg-secondary/50 transition-colors"
            >
              {imagePreview ? (
                <div className="relative w-full h-full">
                  <Image
                    src={imagePreview}
                    alt="Selected content preview"
                    fill
                    className="object-contain rounded-md"
                  />
                </div>
              ) : (
                <>
                  <UploadCloud className="h-12 w-12 text-muted-foreground" />
                  <p className="mt-2 text-sm font-semibold text-primary">Click to upload</p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 4MB</p>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>2. Ask a Question</CardTitle>
              <CardDescription>What concept do you want to understand from the image?</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., 'Explain the process of glycolysis shown in this diagram.'"
                rows={4}
              />
            </CardContent>
          </Card>
          <Button type="submit" size="lg" className="w-full font-bold" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-5 w-5" />
            )}
            Get Explanation
          </Button>
        </form>
      </div>

       <div className="mt-12">
        {isLoading && (
            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Generating Explanation...</CardTitle>
                    <CardDescription>The AI is analyzing your image and question.</CardDescription>
                </CardHeader>
                <CardContent className="min-h-[200px] flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </CardContent>
            </Card>
        )}

        {!isLoading && explanation && (
            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Generated Answer</CardTitle>
                    <div className="flex items-center gap-2 pt-2 border-t mt-4">
                        <Button variant={view === 'explanation' ? 'secondary' : 'ghost'} size="sm" onClick={() => setView('explanation')}>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Explanation
                        </Button>
                        <Button variant={view === 'flowchart' ? 'secondary' : 'ghost'} size="sm" onClick={handleGenerateFlowchart}>
                             <Workflow className="mr-2 h-4 w-4" />
                            Flowchart
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="min-h-[200px] pt-6">
                    {view === 'explanation' && (
                        <div className="prose prose-sm max-w-none text-muted-foreground">
                            <p>{explanation}</p>
                        </div>
                    )}
                    {view === 'flowchart' && (
                        <div className="flex items-center justify-center">
                            {isGeneratingFlowchart && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
                            {flowchart && !isGeneratingFlowchart && (
                                <div key={mermaidKey} ref={mermaidRef} className="mermaid w-full text-center">
                                    {flowchart}
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        )}

        {!isLoading && !explanation && (
            <Card className="mt-12 bg-secondary/50 border-dashed">
                <CardContent className="py-12 flex flex-col items-center justify-center text-center">
                    <FileQuestion className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 font-semibold text-muted-foreground">Your explanation will appear here.</p>
                </CardContent>
            </Card>
        )}
      </div>

    </div>
  );
}
