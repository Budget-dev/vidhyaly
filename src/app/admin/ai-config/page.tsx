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
import { doc, setDoc, serverTimestamp, writeBatch, collection } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const AVAILABLE_MODELS = [
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'openai/gpt-4o', label: 'GPT-4o' },
  { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'google/gemini-flash-1.5', label: 'Gemini 1.5 Flash' },
  { value: 'google/gemini-pro-1.5', label: 'Gemini 1.5 Pro' },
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

        // IDEMPOTENT WRITE
        await setDoc(userRef, {
          id: user.uid,
          username: user.displayName || 'Learner',
          email: user.email,
          ...updateData
        }, { merge: true }).catch(err => {
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: userRef.path,
            operation: 'write',
            requestResourceData: updateData
          }));
        });
      }

      toast({
        title: isGlobal ? "Global Config Updated" : "Workspace Saved",
        description: `Your settings are now active.`,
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

      flashcards.forEach((card) => {
        const cardRef = doc(collection(firestore, 'flashcards'));
        batch.set(cardRef, { ...card, status: 'published', createdAt: serverTimestamp() });
      });

      mcqs.forEach((mcq) => {
        const mcqRef = doc(collection(firestore, 'mcqs'));
        batch.set(mcqRef, { ...mcq, status: 'published', createdAt: serverTimestamp() });
      });

      await batch.commit();
      toast({ title: "Database Seeded", description: "Curriculum is now live!" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Seeding Failed", description: e.message });
    } finally {
      setIsSeeding(false);
    }
  };

  if (isUserLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-black flex items-center gap-3">
          <Globe className="text-primary" />
          ADMIN AI CONFIG
        </h1>
      </div>

      <div className="grid gap-6">
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>Global / Personal Keys</CardTitle>
            <CardDescription>Update OpenRouter credentials using idempotent setDoc.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>OpenRouter API Key</Label>
              <Input type="password" placeholder="sk-or-v1-..." value={newKey} onChange={(e) => setNewKey(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Model</Label>
              <Select value={preferredModel} onValueChange={setPreferredModel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_MODELS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between p-4 bg-secondary/30 border-t">
            <Button variant="outline" onClick={() => handleSave(false)} disabled={isSaving || !newKey.trim()}>
                Save Personal
            </Button>
            <Button variant="default" onClick={() => handleSave(true)} disabled={isSaving || !newKey.trim()}>
                Set Global Default
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-dashed border-2">
            <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2"><Database className="h-4 w-4" /> Curriculum Seeds</CardTitle>
            </CardHeader>
            <CardContent>
                <Button onClick={handleSeed} disabled={isSeeding} className="w-full">
                    {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Seed Curriculum"}
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}