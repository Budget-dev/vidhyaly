'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Bot, Send, Terminal, ShieldAlert, Cpu, Settings2, Eraser, Loader2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const POPULAR_MODELS = [
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Fast)' },
  { value: 'openai/gpt-4o', label: 'GPT-4o (Standard)' },
  { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'google/gemini-pro-1.5', label: 'Gemini 1.5 Pro' },
  { value: 'meta-llama/llama-3.1-70b-instruct', label: 'Llama 3.1 70B' },
  { value: 'mistralai/mistral-large', label: 'Mistral Large' },
];

export default function AITesterPage() {
  const [apiKey, setApiKey] = useState('');
  const [modelId, setModelId] = useState('openai/gpt-4o-mini');
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful assistant.');
  const [userMessage, setUserMessage] = useState('');
  const [temperature, setTemperature] = useState([0.7]);
  const [response, setResponse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleTest = async () => {
    if (!apiKey || !userMessage || !modelId) {
      toast({
        variant: "destructive",
        title: "Missing Fields",
        description: "Please provide an API key, model ID, and message.",
      });
      return;
    }

    setIsLoading(true);
    setResponse(null);

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://quizpro.ai",
          "X-Title": "QuizPro Tester"
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          temperature: temperature[0]
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || "Inference failed.");
      }

      setResponse(data);
      toast({ title: "Response Received", description: "The model replied successfully." });
    } catch (error: any) {
      setResponse({ error: error.message });
      toast({
        variant: "destructive",
        title: "Test Failed",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearTest = () => {
    setUserMessage('');
    setResponse(null);
  };

  return (
    <div className="container mx-auto py-12 px-4 max-w-6xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Terminal className="text-primary" />
            AI Sandbox & Tester
          </h1>
          <p className="text-muted-foreground mt-1">Verify OpenRouter keys and model performance in a secure environment.</p>
        </div>
        <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">
          <ShieldAlert className="h-3 w-3 mr-1" />
          Developer Tool Only
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Configuration */}
        <div className="space-y-6">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Settings2 className="h-4 w-4" />
                Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="apiKey">OpenRouter API Key</Label>
                <Input 
                  id="apiKey" 
                  type="password" 
                  placeholder="sk-or-v1-..." 
                  value={apiKey} 
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="modelId">Model Identifier</Label>
                <Input 
                  id="modelId" 
                  list="popular-models"
                  placeholder="provider/model-id" 
                  value={modelId} 
                  onChange={(e) => setModelId(e.target.value)}
                />
                <datalist id="popular-models">
                  {POPULAR_MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </datalist>
              </div>
              <div className="space-y-2 pt-2">
                <div className="flex justify-between">
                  <Label>Temperature: {temperature[0]}</Label>
                </div>
                <Slider 
                  value={temperature} 
                  onValueChange={setTemperature} 
                  max={1} 
                  step={0.1} 
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-primary">Pro Tip</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Use this sandbox to benchmark <strong>Claude 3.5</strong> against <strong>GPT-4o</strong> for specific tutoring prompts before updating your global workspace settings.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Center/Right: Execution */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Cpu className="h-4 w-4" />
                Execution Area
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>System Prompt (Persona)</Label>
                <Textarea 
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  placeholder="e.g. You are a PhD Biology Professor..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>User Message (Test Case)</Label>
                <Textarea 
                  value={userMessage}
                  onChange={(e) => setUserMessage(e.target.value)}
                  placeholder="Type your test prompt here..."
                  rows={4}
                />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t bg-secondary/20 p-4">
              <Button variant="ghost" onClick={clearTest}>
                <Eraser className="h-4 w-4 mr-2" />
                Clear
              </Button>
              <Button onClick={handleTest} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                Run Inference
              </Button>
            </CardFooter>
          </Card>

          <Card className="shadow-soft border-primary/10">
            <CardHeader className="bg-secondary/30 border-b py-3">
              <CardTitle className="text-xs font-mono uppercase tracking-widest flex items-center justify-between">
                Output Stream
                {response && !response.error && <Badge className="bg-green-500">200 OK</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[300px] w-full bg-slate-950 p-4 font-mono text-sm">
                {!response && !isLoading && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <Info className="h-8 w-8 mb-2 opacity-20" />
                    <p>Execute a test to see results.</p>
                  </div>
                )}
                {isLoading && (
                  <div className="flex items-center gap-2 text-primary animate-pulse">
                    <span className="text-primary-foreground">_</span>
                    Waiting for OpenRouter gateway...
                  </div>
                )}
                {response && (
                  <div className={cn("whitespace-pre-wrap", response.error ? "text-red-400" : "text-slate-300")}>
                    {response.error ? (
                      `Error: ${response.error}`
                    ) : (
                      <>
                        <div className="text-green-400 mb-2 border-b border-white/10 pb-2">
                          [MODEL]: {response.model}
                          <br />
                          [TOKENS]: {response.usage?.total_tokens || 'N/A'}
                        </div>
                        {response.choices?.[0]?.message?.content}
                      </>
                    )}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
