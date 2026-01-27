'use client';

import { useState, useEffect, useRef } from 'react';
import { generateFlowchartFromImage } from '@/ai/actions/generate-flowchart-from-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Loader2, Wand2, FileQuestion } from 'lucide-react';
import Image from 'next/image';
import mermaid from 'mermaid';
import { useUser } from '@/firebase';
import Link from 'next/link';

mermaid.initialize({
  startOnLoad: false,
  theme: 'neutral',
  securityLevel: 'loose',
});

export default function SmartLearnPage() {
  const [question, setQuestion] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [flowchart, setFlowchart] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mermaidRef = useRef<HTMLDivElement>(null);
  // Use a key to force re-render of the mermaid div
  const [mermaidKey, setMermaidKey] = useState(0);

  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (flowchart && mermaidRef.current) {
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
  }, [flowchart, mermaidKey, toast]);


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
    if (!imageDataUri || !question.trim()) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please upload an image and ask a question.',
      });
      return;
    }

    setIsLoading(true);
    setFlowchart(null);

    try {
      const result = await generateFlowchartFromImage({
        imageDataUri,
        question,
      });
      setFlowchart(result.flowchart);
      setMermaidKey(prev => prev + 1); // Increment key to force re-render
    } catch (error) {
      console.error('Flowchart generation error:', error);
      toast({
        variant: 'destructive',
        title: 'AI Error',
        description: 'Failed to generate flowchart. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardClick = () => {
    fileInputRef.current?.click();
  }

  if (isUserLoading) {
    return (
        <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  if (!user) {
    return (
        <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4 text-center">
            <h2 className="text-3xl font-bold text-primary mb-4">Access Smart Learn</h2>
            <p className="text-lg text-muted-foreground mb-8">Please log in to generate flowcharts from your study materials.</p>
            <Button asChild size="lg">
                <Link href="/login">Log In to Continue</Link>
            </Button>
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
          Upload an image from your notes, ask a question, and get a simple flowchart explanation.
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
            Generate Flowchart
          </Button>
        </form>
      </div>

      {(isLoading || flowchart) && (
        <div className="mt-12">
            <Card className="w-full">
                <CardHeader>
                    <CardTitle>Generated Flowchart</CardTitle>
                    <CardDescription>Here is a simplified flowchart of the concept you asked about.</CardDescription>
                </CardHeader>
                <CardContent className="min-h-[200px] flex items-center justify-center">
                    {isLoading && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
                    {flowchart && (
                        <div key={mermaidKey} ref={mermaidRef} className="mermaid w-full text-center">
                            {flowchart}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      )}

      {!isLoading && !flowchart && (
        <Card className="mt-12 bg-secondary/50 border-dashed">
            <CardContent className="py-12 flex flex-col items-center justify-center text-center">
                <FileQuestion className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 font-semibold text-muted-foreground">Your flowchart will appear here.</p>
            </CardContent>
        </Card>
      )}

    </div>
  );
}
