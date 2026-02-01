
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
import { ShieldAlert, Key, Loader2, Bot, CheckCircle2, AlertTriangle, Globe, Trash2, Sparkles, Zap } from 'lucide-react';
import Link from 'next/link';
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, updateDoc, setDoc, serverTimestamp, deleteField } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const AVAILABLE_MODELS = [
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Recommended)' },
  { value: 'openai/gpt-4o', label: 'GPT-4o (Standard)' },
  { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'google/gemini-flash-1.5', label: 'Gemini 1.5 Flash' },
  { value: 'google/gemini-pro-1.5', label: 'Gemini 1.5 Pro' },
];

export default function AIWorkspacePage() {
  const { user, isUserLoading } = useUser();
  const [newKey, setNewKey] = useState('');
  const [preferredModel, setPreferredModel] = useState('openai/gpt-4o-mini');
  const [currentConfig, setCurrentConfig] = useState<{ maskedKey: string; exists: boolean; preferredModel: string; rawKey?: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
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

  const handleSave = async () => {
    if (!newKey.trim() || !user) return;
    setIsSaving(true);
    try {
      // 1. Validate the key with a probe
      await validateOpenRouterKey(newKey.trim());

      const { firestore } = getFirebaseServices();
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

      toast({
        title: "Workspace Activated",
        description: "Your personal OpenRouter settings are now active.",
      });
      setNewKey('');
      await fetchConfig();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Validation Failed",
        description: error.message || "Ensure your API key is valid and has credits.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveKey = async () => {
    if (!user || !currentConfig?.exists) return;
    setIsDeleting(true);
    try {
      const { firestore } = getFirebaseServices();
      const userRef = doc(firestore, 'users', user.uid);
      
      const updateData = {
        geminiApiKey: deleteField(),
        updatedAt: serverTimestamp(),
      };

      await updateDoc(userRef, updateData).catch(err => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: userRef.path,
          operation: 'update',
          requestResourceData: updateData
        }));
      });

      toast({
        title: "Key Removed",
        description: "Your personal key has been cleared. Reverting to system defaults.",
      });
      await fetchConfig();
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isUserLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></div>;

  if (!user) {
    return (
      <div className="container mx-auto py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-primary uppercase tracking-tighter">Identity Verification Required</h1>
        <p className="text-muted-foreground mt-2 font-medium">Log in to unlock your personal AI Workspace.</p>
        <Button asChild className="mt-6 font-bold h-12 bg-primary"><Link href="/login">Authenticate Now</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <div className="mb-10 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
            <div className="p-2 bg-[#8B5CF6]/10 rounded-lg">
                <Sparkles className="h-6 w-6 text-[#8B5CF6]" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-primary uppercase">AI Workspace</h1>
        </div>
        <p className="text-muted-foreground font-medium">Connect your personal OpenRouter account for unrestricted AI tutoring.</p>
      </div>

      <div className="grid gap-8">
        {/* CURRENT STATUS */}
        <Card className="border-primary/10 bg-slate-50/50 shadow-soft overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4">
             {currentConfig?.exists ? (
                <div className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full border border-green-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-wider">Active Workspace</span>
                </div>
             ) : (
                <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-200 text-slate-600 rounded-full border border-slate-300">
                    <Globe className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-wider">System Default</span>
                </div>
             )}
          </div>
          <CardHeader>
            <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-400">Current Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="p-2 bg-slate-100 rounded-lg"><Key className="h-5 w-5 text-slate-500" /></div>
                <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Access Token</p>
                    <code className="text-sm font-mono font-bold text-primary">{isLoadingConfig ? '...' : (currentConfig?.maskedKey || 'No personal key detected')}</code>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="p-2 bg-[#8B5CF6]/10 rounded-lg"><Bot className="h-5 w-5 text-[#8B5CF6]" /></div>
                <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Inference Engine</p>
                    <span className="text-sm font-bold text-primary">{currentConfig?.preferredModel}</span>
                </div>
              </div>
            </div>
          </CardContent>
          {currentConfig?.exists && (
            <CardFooter className="bg-red-50/50 border-t border-red-100 p-4 justify-between">
                <p className="text-[10px] font-bold text-red-600 uppercase tracking-tight">Danger Zone</p>
                <Button variant="ghost" size="sm" onClick={handleRemoveKey} disabled={isDeleting} className="h-8 text-red-600 hover:text-red-700 hover:bg-red-100 font-bold">
                    {isDeleting ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <Trash2 className="h-3 w-3 mr-2" />}
                    Disconnect Workspace
                </Button>
            </CardFooter>
          )}
        </Card>

        {/* SETUP FORM */}
        <Card className="shadow-soft border-2 border-[#8B5CF6]/10">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500 fill-amber-500" />
                Configure Connection
            </CardTitle>
            <CardDescription className="font-medium">Obtain your API key from <a href="https://openrouter.ai/keys" target="_blank" className="text-[#8B5CF6] underline hover:text-[#7C3AED]">OpenRouter.ai</a></CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="apiKey" className="text-xs font-black uppercase tracking-wider text-slate-500">OpenRouter API Key</Label>
              <Input id="apiKey" type="password" placeholder="sk-or-v1-..." value={newKey} onChange={(e) => setNewKey(e.target.value)} className="h-12 text-sm font-mono focus-visible:ring-[#8B5CF6]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model" className="text-xs font-black uppercase tracking-wider text-slate-500">Preferred LLM</Label>
              <Select value={preferredModel} onValueChange={setPreferredModel}>
                <SelectTrigger id="model" className="h-12 font-bold focus:ring-[#8B5CF6]">
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_MODELS.map((m) => (
                    <SelectItem key={m.value} value={m.value} className="font-medium">{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter className="bg-slate-50/80 border-t p-6">
            <Button onClick={handleSave} disabled={isSaving || !newKey.trim()} className="w-full h-12 bg-[#8B5CF6] hover:bg-[#7C3AED] shadow-xl shadow-[#8B5CF6]/20 font-black uppercase tracking-widest text-xs transition-all active:scale-[0.98]">
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldAlert className="mr-2 h-4 w-4" />}
                Validate & Save Connection
            </Button>
          </CardFooter>
        </Card>

        {/* INFO FOOTER */}
        <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/30 text-center">
            <AlertTriangle className="h-6 w-6 text-amber-500 mx-auto mb-3" />
            <h4 className="text-xs font-black uppercase tracking-tighter text-primary mb-1">Privacy Notice</h4>
            <p className="text-[10px] text-muted-foreground font-bold leading-relaxed max-w-sm mx-auto">
                Your API keys are stored directly in your Firebase User Profile and are only used to authenticate your personal requests to OpenRouter. We never share or leak your keys.
            </p>
        </div>
      </div>
    </div>
  );
}
