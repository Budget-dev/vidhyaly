'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { getUserAIConfig, validateOpenRouterKey, getSeedData } from '@/ai/actions/admin-actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Key, Loader2, Bot, CheckCircle2, AlertTriangle, Globe, Database, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, updateDoc, setDoc, serverTimestamp, writeBatch, collection } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
  const [isSeeding, setIsSeeding] = useState(false);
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
    try {
      await validateOpenRouterKey(newKey.trim());

      const { firestore } = getFirebaseServices();
      
      if (isGlobal) {
        const globalRef = doc(firestore, 'settings', 'ai');
        const globalData = {
          apiKey: newKey.trim(),
          preferredModel: preferredModel,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid
        };
        await setDoc(globalRef, globalData, { merge: true }).catch(err => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: globalRef.path,
            operation: 'write',
            requestResourceData: globalData
          }));
        });
      } else {
        const userRef = doc(firestore, 'users', user.uid);
        const updateData = {
          geminiApiKey: newKey.trim(),
          preferredModel: preferredModel,
          updatedAt: serverTimestamp(),
        };

        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const createData = {
            id: user.uid,
            createdAt: serverTimestamp(),
            username: user.displayName || 'Learner',
            email: user.email,
            ...updateData
          };
          await setDoc(userRef, createData).catch(err => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: userRef.path,
              operation: 'create',
              requestResourceData: createData
            }));
          });
        } else {
          await updateDoc(userRef, updateData).catch(err => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: userRef.path,
              operation: 'update',
              requestResourceData: updateData
            }));
          });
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

  const handleSeed = async () => {
    if (!user) return;
    setIsSeeding(true);
    try {
      const { flashcards, mcqs } = await getSeedData();
      const { firestore } = getFirebaseServices();
      const batch = writeBatch(firestore);

      // 1. Seed Flashcards
      flashcards.forEach((card) => {
        const cardRef = doc(collection(firestore, 'flashcards'));
        batch.set(cardRef, { 
          ...card, 
          status: 'published',
          createdAt: serverTimestamp() 
        });
      });

      // 2. Seed MCQs
      mcqs.forEach((mcq) => {
        const mcqRef = doc(collection(firestore, 'mcqs'));
        batch.set(mcqRef, { 
          ...mcq, 
          status: 'published',
          createdAt: serverTimestamp() 
        });
      });

      // 3. Create Chapter Metadata for discovery
      const chaptersMap = new Map();
      flashcards.forEach(c => {
        const key = `${c.subject}_${c.chapter}`;
        if (!chaptersMap.has(key)) {
          chaptersMap.set(key, { 
            exam: 'NEET', 
            subject: c.subject, 
            unit: c.unit, 
            chapterName: c.chapter, 
            flashcardCount: 0, 
            mcqCount: 0 
          });
        }
        chaptersMap.get(key).flashcardCount++;
      });

      mcqs.forEach(m => {
        const key = `${m.subject}_${m.chapter}`;
        if (chaptersMap.has(key)) {
          chaptersMap.get(key).mcqCount++;
        }
      });

      chaptersMap.forEach((data, key) => {
        const chapterRef = doc(firestore, 'chapters', key.replace(/\s+/g, '_').toLowerCase());
        batch.set(chapterRef, data);
      });

      await batch.commit().catch(err => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'bulk-batch',
          operation: 'write'
        }));
      });

      toast({ title: "Database Seeded", description: "Biology curriculum and questions are now live!" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Seeding Failed", description: e.message });
    } finally {
      setIsSeeding(false);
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
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>Update Credentials</CardTitle>
            <CardDescription>Enter your API key from openrouter.ai. Changes apply instantly.</CardDescription>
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
            </div>
          </CardContent>
          <CardFooter className="bg-secondary/30 border-t flex flex-col gap-4 p-4">
            <div className="flex w-full justify-between items-center">
                <Button variant="ghost" size="sm" onClick={() => handleSave(false)} disabled={isSaving || !newKey.trim()}>
                    Save My Settings
                </Button>
                <Button 
                    variant="secondary" 
                    size="sm" 
                    className="bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-200"
                    onClick={() => handleSave(true)} 
                    disabled={isSaving || !newKey.trim()}
                >
                    Set as System Default
                </Button>
            </div>
          </CardFooter>
        </Card>

        {/* DATA UTILITIES */}
        <Card className="border-dashed border-2">
            <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Data Utilities
                </CardTitle>
                <CardDescription>Populate the app with sample data or seed the biology curriculum.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={handleSeed} disabled={isSeeding} className="w-full">
                    {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Seed Biology Curriculum
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
