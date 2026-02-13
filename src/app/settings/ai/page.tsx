'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { validateOpenRouterKey, testKeyDiagnostics } from '@/ai/actions/admin-actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Key, Loader2, CheckCircle2, Globe, Trash2, Zap, ShieldAlert, Activity, AlertCircle, Info } from 'lucide-react';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, serverTimestamp, deleteField } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { cn } from '@/lib/utils';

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
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  
  const { toast } = useToast();
  const { firestore } = getFirebaseServices();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const userRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user?.uid, !!firestore]);

  const { data: userProfile } = useDoc(userRef);

  const currentConfig = useMemo(() => {
    if (!userProfile) return { exists: false, maskedKey: 'None', preferredModel: 'openai/gpt-4o-mini', fullKey: '' };
    // Prioritize 'apiKey' field
    const key = userProfile.apiKey || userProfile.geminiApiKey || '';
    return {
      exists: !!key,
      fullKey: key,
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

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newKey.trim() || !user || !userRef) return;
    
    setIsSaving(true);
    try {
      await validateOpenRouterKey(newKey.trim());

      await setDoc(userRef, {
        id: user.uid,
        email: user.email,
        username: user.displayName || 'Learner',
        apiKey: newKey.trim(), // Use standardized field name for resolution bridge
        preferredModel: preferredModel,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({ title: "Workspace Activated", description: "Your OpenRouter key has been securely saved." });
      setNewKey('');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Update Failed", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const runConnectivityTest = async () => {
    const keyToTest = newKey.trim() || currentConfig.fullKey;
    if (!keyToTest) {
      toast({ variant: "destructive", title: "Nothing to Test", description: "Please enter a key or ensure one is saved." });
      return;
    }

    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await testKeyDiagnostics(keyToTest);
      setTestResult(result);
      if (result.success) {
        toast({ title: "Test Passed!", description: "Gateway communication is healthy." });
      } else {
        toast({ variant: "destructive", title: "Test Failed", description: result.error });
      }
    } catch (e: any) {
      setTestResult({ success: false, error: e.message });
    } finally {
      setIsTesting(false);
    }
  };

  const handleRemoveKey = async () => {
    if (!user || !userRef) return;
    setIsDeleting(true);
    try {
      await setDoc(userRef, {
        apiKey: deleteField(),
        geminiApiKey: deleteField(), 
        updatedAt: serverTimestamp(),
      }, { merge: true });
      toast({ title: "Key Removed", description: "Personal workspace disabled." });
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
        <p className="text-muted-foreground font-medium">Connect your personal OpenRouter intelligence gateway.</p>
      </div>

      <div className="grid gap-8 pb-32">
        <Card className="border-primary/10 bg-slate-50/50 shadow-soft">
          <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-400">Current Gateway</CardTitle>
                {currentConfig.exists ? (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase border border-green-200">
                        <CheckCircle2 className="h-3 w-3" /> User Provided
                    </span>
                ) : (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-200 text-slate-600 rounded-full text-[10px] font-black uppercase">
                        <Globe className="h-3 w-3" /> System Shared
                    </span>
                )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <Key className="h-5 w-5 text-slate-400" />
                <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">Active Token</p>
                    <code className="text-sm font-mono font-bold text-primary block truncate">{currentConfig.maskedKey}</code>
                </div>
            </div>
          </CardContent>
          {currentConfig.exists && (
            <CardFooter className="bg-red-50/50 border-t border-red-100 p-4 justify-between">
                <Button variant="outline" size="sm" onClick={runConnectivityTest} disabled={isTesting} className="font-bold">
                    {isTesting ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <Activity className="h-3 w-3 mr-2 text-primary" />}
                    Test Probe
                </Button>
                <Button variant="ghost" size="sm" onClick={handleRemoveKey} disabled={isDeleting} className="text-red-600 hover:text-red-700 hover:bg-red-100 font-bold">
                    <Trash2 className="h-3 w-3 mr-2" /> Disconnect Token
                </Button>
            </CardFooter>
          )}
        </Card>

        <Card className="shadow-soft border-2 border-[#8B5CF6]/10">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500 fill-amber-500" />
                Update OpenRouter Key
            </CardTitle>
            <CardDescription className="font-medium">Securely save your OpenRouter token to enable AI tutoring.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSave}>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="api-key">API Token</Label>
                <Input 
                  id="api-key"
                  type="password" 
                  placeholder="sk-or-v1-..." 
                  value={newKey} 
                  onChange={(e) => setNewKey(e.target.value)} 
                  className="h-12 font-mono" 
                  autoComplete="current-password"
                />
              </div>
              <div className="space-y-2">
                <Label>Intelligence Model</Label>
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
            <CardFooter className="bg-slate-50/80 border-t p-6 gap-3">
              <Button type="button" variant="outline" onClick={runConnectivityTest} disabled={isTesting || !newKey.trim()} className="h-12 font-bold flex-1">
                  {isTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Connection"}
              </Button>
              <Button type="submit" disabled={isSaving || !newKey.trim()} className="h-12 bg-primary hover:bg-slate-800 shadow-xl font-black uppercase tracking-widest text-xs flex-[2]">
                  {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldAlert className="mr-2 h-4 w-4" />}
                  Save to Workspace
              </Button>
            </CardFooter>
          </form>
        </Card>

        {testResult && (
          <Card className={cn("animate-in zoom-in-95 duration-300", testResult.success ? "border-green-200 bg-green-50/30" : "border-red-200 bg-red-50/30")}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                {testResult.success ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <AlertCircle className="h-4 w-4 text-red-600" />}
                Log Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 border-b pb-2">
                <span>GATEWAY:</span>
                <span className={testResult.success ? "text-green-600" : "text-red-600"}>{testResult.status}</span>
              </div>
              {!testResult.success && (
                <div className="p-3 bg-white rounded-lg border border-red-100 text-xs font-bold text-red-700 leading-relaxed">
                  <span className="text-[10px] text-red-400 block mb-1">DIAGNOSTIC ERROR:</span>
                  {testResult.error}
                </div>
              )}
              {testResult.success && (
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase">
                    <span className="text-slate-400">Response Model:</span>
                    <span className="text-slate-700">{testResult.model}</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-green-100 text-xs text-green-800 font-bold flex items-center gap-2">
                    <Info className="h-3.5 w-3.5" />
                    Key is authorized and working with OpenRouter.
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}