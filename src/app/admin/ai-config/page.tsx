
'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { getUserAIConfig, saveUserAIConfig } from '@/ai/actions/admin-actions';
import { checkAIServiceStatus } from '@/ai/actions/check-status';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Key, Save, RefreshCw, Loader2, Bot, CheckCircle2, AlertTriangle, Cpu } from 'lucide-react';
import Link from 'next/link';

export default function AIConfigPage() {
  const { user, isUserLoading } = useUser();
  const [newKey, setNewKey] = useState('');
  const [preferredModel, setPreferredModel] = useState('gemini-1.5-flash');
  const [currentConfig, setCurrentConfig] = useState<{ maskedKey: string; exists: boolean; preferredModel: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message?: string } | null>(null);
  const { toast } = useToast();

  const fetchConfig = async () => {
    if (!user) return;
    setIsLoadingConfig(true);
    try {
      const config = await getUserAIConfig(user.uid);
      setCurrentConfig(config as any);
      if (config.preferredModel) setPreferredModel(config.preferredModel);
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
    setTestResult(null);
    try {
      await saveUserAIConfig(user.uid, newKey.trim(), preferredModel);
      toast({
        title: "Configuration Saved",
        description: "Your personalized AI settings are now active.",
      });
      setNewKey('');
      await fetchConfig();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Validation Failed",
        description: error.message || "Ensure your API key is valid and has Gemini access.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await checkAIServiceStatus();
      setTestResult(result);
      if (result.success) {
        toast({ title: "Connected", description: "Your AI key is talking to Google correctly." });
      }
    } catch (e: any) {
      setTestResult({ success: false, message: e.message });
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
            <Cpu className="text-primary" />
            AI Workspace Settings
          </h1>
          <p className="text-muted-foreground mt-1">Configure your personal Gemini API key and model preferences.</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleTestConnection} disabled={isTesting || isLoadingConfig}>
          {isTesting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Test My Key
        </Button>
      </div>

      <div className="grid gap-6">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              Active Profile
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

        <Card>
          <CardHeader>
            <CardTitle>Update AI Provider</CardTitle>
            <CardDescription>Enter your Gemini API key from Google AI Studio. This key is stored securely and used only for your requests.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="apiKey">Gemini API Key</Label>
              <Input id="apiKey" type="password" placeholder="AIzaSy..." value={newKey} onChange={(e) => setNewKey(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Preferred Model</Label>
              <Select value={preferredModel} onValueChange={setPreferredModel}>
                <SelectTrigger id="model">
                  <SelectValue placeholder="Select a model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gemini-1.5-flash">Gemini 1.5 Flash (Fastest)</SelectItem>
                  <SelectItem value="gemini-1.5-pro">Gemini 1.5 Pro (Most Capable)</SelectItem>
                  <SelectItem value="gemini-pro">Gemini 1.0 Pro (Most Compatible)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground mt-1">If your key doesn't have 1.5 access, the system will automatically try 1.0 Pro.</p>
            </div>
          </CardContent>
          <CardFooter className="bg-secondary/30 border-t flex justify-between items-center p-4">
            <p className="text-xs text-muted-foreground">Changes take effect immediately.</p>
            <Button onClick={handleSave} disabled={isSaving || !newKey.trim()}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Update My Settings
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
