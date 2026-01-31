'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { getUserAIConfig, validateOpenRouterKey } from '@/ai/actions/admin-actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Key, Save, RefreshCw, Loader2, Bot, CheckCircle2, AlertTriangle, Globe } from 'lucide-react';
import Link from 'next/link';
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const AVAILABLE_MODELS = [
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'openai/gpt-4o', label: 'GPT-4o' },
  { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'anthropic/claude-3-opus', label: 'Claude 3 Opus' },
  { value: 'google/gemini-flash-1.5', label: 'Gemini 1.5 Flash' },
  { value: 'google/gemini-pro-1.5', label: 'Gemini 1.5 Pro' },
  { value: 'meta-llama/llama-3.1-70b-instruct', label: 'Llama 3.1 70B' },
  { value: 'meta-llama/llama-3.1-8b-instruct', label: 'Llama 3.1 8B' },
];

export default function AIConfigPage() {
  const { user, isUserLoading } = useUser();
  const [newKey, setNewKey] = useState('');
  const [preferredModel, setPreferredModel] = useState('openai/gpt-4o-mini');
  const [currentConfig, setCurrentConfig] = useState<{ maskedKey: string; exists: boolean; preferredModel: string; rawKey?: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message?: string } | null>(null);
  const [isSettingGlobal, setIsSettingGlobal] = useState(false);
  const { toast } = useToast();

  const fetchConfig = async () => {
    if (!user) return;
    setIsLoadingConfig(true);
    try {
      const config = await getUserAIConfig(user.uid);
      setCurrentConfig(config as any);
      if (config.preferredModel) setPreferredModel(config.preferredModel);
    } catch (e) {
      console.error("Failed to load config");
    } finally {
      setIsLoadingConfig(false);
    }
  };

  useEffect(() => {
    if (user) fetchConfig();
  }, [user]);

  const handleSave = async (isGlobal = false) => {
    if (!newKey.trim() || !user) return;
    setIsSaving(true);
    setTestResult(null);
    try {
      await validateOpenRouterKey(newKey.trim());

      const { firestore } = getFirebaseServices();
      
      if (isGlobal) {
        // Update the global settings document
        const globalRef = doc(firestore, 'settings', 'ai');
        await setDoc(globalRef, {
          apiKey: newKey.trim(),
          preferredModel: preferredModel,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid
        }, { merge: true });
      } else {
        // Update user-specific profile
        const userRef = doc(firestore, 'users', user.uid);
        const updateData = {
          geminiApiKey: newKey.trim(),
          preferredModel: preferredModel,
          updatedAt: serverTimestamp(),
        };

        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          await setDoc(userRef, {
            id: user.uid,
            createdAt: serverTimestamp(),
            username: user.displayName || 'Learner',
            email: user.email,
            ...updateData
          });
        } else {
          await updateDoc(userRef, updateData);
        }
      }

      toast({
        title: isGlobal ? "Global Config Updated" : "Workspace Saved",
        description: `Your ${isGlobal ? 'system-wide' : 'personalized'} AI settings are now active.`,
      });
      setNewKey('');
      await fetchConfig();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Configuration Failed",
        description: error.message || "Ensure your API key is valid.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    const keyToTest = newKey.trim() || currentConfig?.rawKey;

    if (!keyToTest) {
      setIsTesting(false);
      toast({ variant: "destructive", title: "Missing Key", description: "Please enter or save a key before testing." });
      return;
    }

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${keyToTest.trim()}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://quizpro.ai",
          "X-Title": "QuizPro Client Test"
        },
        body: JSON.stringify({
          model: preferredModel,
          messages: [{ role: "user", content: "Respond with exactly 'OK'." }],
          max_tokens: 5
        })
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.error?.message || `Error ${response.status}`;
        setTestResult({ success: false, message: msg });
        toast({ variant: "destructive", title: "Connection Failed", description: msg });
      } else {
        setTestResult({ success: true });
        toast({ title: "Success", description: "Your API key is working perfectly." });
      }
    } catch (e: any) {
      const msg = e.message || "Network error. Check console.";
      setTestResult({ success: false, message: msg });
      toast({ variant: "destructive", title: "Test Failed", description: msg });
    } finally {
      setIsTesting(false);
    }
  };

  if (isUserLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  if (!user) {
    return (
      <div className="container mx-auto py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold">Authentication Required</h1>
        <p className="text-muted-foreground mt-2">Log in to manage your AI preferences.</p>
        <Button asChild className="mt-6"><Link href="/login">Log In</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Globe className="text-primary" />
            AI Workspace Settings
          </h1>
          <p className="text-muted-foreground mt-1">Configure your personal OpenRouter API key and model preferences.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleTestConnection} disabled={isTesting || isLoadingConfig}>
          {isTesting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Test My Key
        </Button>
      </div>

      <div className="grid gap-6">
        <Card className="border-primary/20 bg-primary/5 shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              Active Provider: OpenRouter
              {currentConfig?.exists ? (
                <span className="flex items-center text-green-600 text-xs gap-1"><CheckCircle2 className="h-3 w-3" /> User Key Active</span>
              ) : (
                <span className="flex items-center text-muted-foreground text-xs gap-1"><AlertTriangle className="h-3 w-3" /> Using System Default</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Key className="h-5 w-5 text-primary" />
                <code className="text-lg font-mono font-bold">{isLoadingConfig ? '...' : currentConfig?.maskedKey}</code>
              </div>
              <div className="flex items-center gap-3">
                <Bot className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold">Active Model: {currentConfig?.preferredModel}</span>
              </div>
            </div>
            {testResult && !testResult.success && (
              <div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-xs text-destructive font-mono">
                {testResult.message}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>Update Provider Credentials</CardTitle>
            <CardDescription>Enter your API key from <a href="https://openrouter.ai" target="_blank" className="text-primary underline">openrouter.ai</a>. This key is used only for your requests.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="apiKey">OpenRouter API Key</Label>
              <Input id="apiKey" type="password" placeholder="sk-or-v1-..." value={newKey} onChange={(e) => setNewKey(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Preferred Model</Label>
              <Select value={preferredModel} onValueChange={setPreferredModel}>
                <SelectTrigger id="model">
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_MODELS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground mt-1">Switch models instantly. Changes apply globally across the app.</p>
            </div>
          </CardContent>
          <CardFooter className="bg-secondary/30 border-t flex flex-col gap-4 p-4">
            <div className="flex w-full justify-between items-center">
                <p className="text-xs text-muted-foreground italic">Update your personal preferences below.</p>
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={handleTestConnection} disabled={isTesting || (!newKey && !currentConfig?.exists)}>
                        Test
                    </Button>
                    <Button size="sm" onClick={() => handleSave(false)} disabled={isSaving || !newKey.trim()}>
                    {isSaving && !isSettingGlobal ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save My Settings
                    </Button>
                </div>
            </div>
            
            <div className="pt-4 border-t border-border/50 w-full">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[10px] text-amber-600 font-bold">
                        <AlertTriangle className="h-3 w-3" />
                        ADMIN FEATURE
                    </div>
                    <Button 
                        variant="secondary" 
                        size="sm" 
                        className="bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-200"
                        onClick={() => handleSave(true)} 
                        disabled={isSaving || !newKey.trim()}
                    >
                        {isSaving && isSettingGlobal ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Globe className="mr-2 h-4 w-4" />}
                        Set as System Default
                    </Button>
                </div>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
