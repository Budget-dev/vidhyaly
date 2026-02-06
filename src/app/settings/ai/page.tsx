'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { validateOpenRouterKey } from '@/ai/actions/admin-actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Key, Loader2, CheckCircle2, Globe, Trash2, Zap, ShieldAlert } from 'lucide-react';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, serverTimestamp, deleteField } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';

const AVAILABLE_MODELS = [
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Fast)' },
  { value: 'openai/gpt-4o', label: 'GPT-4o (Standard)' },
  { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'google/gemini-flash-1.5', label: 'Gemini 1.5 Flash' },
];

export default function AIWorkspacePage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [newKey, setNewKey] = useState('');
  const [preferredModel, setPreferredModel] = useState('openai/gpt-4o-mini');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const { firestore } = getFirebaseServices();

  // AUTH GUARD
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  // STABLE REFERENCE: Essential to prevent useDoc from triggering infinite loops
  const userRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user?.uid, !!firestore]);

  const { data: userProfile } = useDoc(userRef);

  const currentConfig = useMemo(() => {
    if (!userProfile) return { exists: false, maskedKey: 'None', preferredModel: 'openai/gpt-4o-mini' };
    const key = userProfile.geminiApiKey || '';
    return {
      exists: !!key,
      maskedKey: key.length > 10 
        ? `${key.substring(0, 6)}...${key.substring(key.length - 4)}` 
        : 'None',
      preferredModel: userProfile.preferredModel || 'openai/gpt-4o-mini'
    };
  }, [userProfile]);

  useEffect(() => {
    if (userProfile?.preferredModel) {
      setPreferredModel(userProfile.preferredModel);
    }
  }, [userProfile?.preferredModel]);

  const handleSave = async () => {
    if (!newKey.trim() || !user || !userRef) return;
    
    setIsSaving(true);
    try {
      // 1. Validate with provider before saving
      await validateOpenRouterKey(newKey.trim());

      // 2. Perform idempotent save to Firestore
      await setDoc(userRef, {
        id: user.uid,
        email: user.email,
        username: user.displayName || 'Learner',
        geminiApiKey: newKey.trim(),
        preferredModel: preferredModel,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({
        title: "Workspace Activated",
        description: "Your API key has been securely saved and validated.",
      });
      setNewKey('');
    } catch (error: any) {
      console.error("Save failed:", error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "Could not save your configuration.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveKey = async () => {
    if (!user || !userRef) return;
    setIsDeleting(true);
    try {
      await setDoc(userRef, {
        geminiApiKey: deleteField(),
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({ title: "Key Removed", description: "Personal workspace disabled. Falling back to system defaults." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    } finally {
      setIsDeleting(false);
    }
  };

  if (isUserLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <div className="mb-10">
        <h1 className="text-3xl font-black tracking-tighter text-primary uppercase">AI Workspace</h1>
        <p className="text-muted-foreground font-medium">Manage your personal AI inference credentials.</p>
      </div>

      <div className="grid gap-8">
        <Card className="border-primary/10 bg-slate-50/50 shadow-soft">
          <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-400">Current Status</CardTitle>
                {currentConfig.exists ? (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase border border-green-200">
                        <CheckCircle2 className="h-3 w-3" /> Active
                    </span>
                ) : (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-200 text-slate-600 rounded-full text-[10px] font-black uppercase">
                        <Globe className="h-3 w-3" /> System Default
                    </span>
                )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <Key className="h-5 w-5 text-slate-400" />
                <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Masked Key</p>
                    <code className="text-sm font-mono font-bold text-primary block truncate">{currentConfig.maskedKey}</code>
                </div>
            </div>
          </CardContent>
          {currentConfig.exists && (
            <CardFooter className="bg-red-50/50 border-t border-red-100 p-4 justify-end">
                <Button variant="ghost" size="sm" onClick={handleRemoveKey} disabled={isDeleting} className="text-red-600 hover:text-red-700 hover:bg-red-100 font-bold">
                    <Trash2 className="h-3 w-3 mr-2" /> Disconnect Key
                </Button>
            </CardFooter>
          )}
        </Card>

        <Card className="shadow-soft border-2 border-[#8B5CF6]/10">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500 fill-amber-500" />
                Connect Personal Key
            </CardTitle>
            <CardDescription className="font-medium">Update or replace your OpenRouter API key. This key will be prioritized for all AI tutoring tasks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>OpenRouter API Key</Label>
              <Input type="password" placeholder="sk-or-v1-..." value={newKey} onChange={(e) => setNewKey(e.target.value)} className="h-12 font-mono" />
            </div>
            <div className="space-y-2">
              <Label>Model Preference</Label>
              <Select value={preferredModel} onValueChange={setPreferredModel}>
                <SelectTrigger className="h-12 font-bold">
                  <SelectValue />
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
            <Button onClick={handleSave} disabled={isSaving || !newKey.trim()} className="w-full h-12 bg-[#8B5CF6] hover:bg-[#7C3AED] shadow-xl font-black uppercase tracking-widest text-xs">
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldAlert className="mr-2 h-4 w-4" />}
                Validate & Save Workspace
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}