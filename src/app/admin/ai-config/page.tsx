'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { getAIConfig } from '@/ai/actions/admin-actions';
import { checkAIServiceStatus } from '@/ai/actions/check-status';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Key, Save, RefreshCw, Loader2, Bot, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function AIConfigPage() {
  const { user, isUserLoading } = useUser();
  const [newKey, setNewKey] = useState('');
  const [currentConfig, setCurrentConfig] = useState<{ maskedKey: string; exists: boolean } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message?: string } | null>(null);
  const { toast } = useToast();

  const fetchConfig = async () => {
    setIsLoadingConfig(true);
    try {
      const config = await getAIConfig();
      setCurrentConfig(config);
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
      const { firestore } = getFirebaseServices();
      const configRef = doc(firestore, 'settings', 'ai');

      // Perform the write directly on the client to use the user's auth token
      await setDoc(configRef, {
        apiKey: newKey.trim(),
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({
        title: "Configuration Saved",
        description: "The new API key is now active across all AI services.",
      });
      setNewKey('');
      await fetchConfig();
    } catch (error: any) {
      console.error("Failed to save AI config:", error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "You might not have permission to modify system configuration.",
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
        toast({
          title: "Connection Verified",
          description: "The AI service is responding correctly.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Connection Failed",
          description: result.message || "The service returned an error.",
        });
      }
    } catch (e: any) {
      setTestResult({ success: false, message: e.message });
    } finally {
      setIsTesting(false);
    }
  };

  if (isUserLoading) return <div className="p-8 text-center">Loading...</div>;

  if (!user) {
    return (
      <div className="container mx-auto py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold">Admin Access Required</h1>
        <p className="text-muted-foreground mt-2">Please log in to manage system configuration.</p>
        <Button asChild className="mt-6">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Bot className="text-primary" />
            AI Configuration
          </h1>
          <p className="text-muted-foreground mt-1">Manage Gemini API keys and inference settings.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleTestConnection} disabled={isTesting || isLoadingConfig}>
            {isTesting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
            Test Connection
          </Button>
          <Button variant="ghost" size="sm" onClick={fetchConfig} disabled={isLoadingConfig}>
            <RefreshCw className={isLoadingConfig ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Status Card */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              Active Credentials
              {testResult?.success && <span className="flex items-center text-green-600 text-xs gap-1"><CheckCircle2 className="h-3 w-3" /> Verified</span>}
              {testResult && !testResult.success && <span className="flex items-center text-destructive text-xs gap-1"><AlertTriangle className="h-3 w-3" /> Issue Detected</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Key className="h-5 w-5 text-primary" />
              <code className="text-lg font-mono font-bold">
                {isLoadingConfig ? 'Checking...' : currentConfig?.maskedKey}
              </code>
            </div>
            {!isLoadingConfig && !currentConfig?.exists && (
              <p className="text-xs text-destructive mt-2 font-semibold">
                WARNING: No Firestore override found. System is using environment variables.
              </p>
            )}
            {testResult && !testResult.success && (
              <div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
                <p className="text-xs font-bold text-destructive flex items-center gap-2">
                  <XCircle className="h-3 w-3" /> Detailed Error:
                </p>
                <p className="text-xs text-destructive mt-1 font-mono break-words">
                  {testResult.message}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Update Card */}
        <Card>
          <CardHeader>
            <CardTitle>Update API Key</CardTitle>
            <CardDescription>
              Enter a new Google Gemini API Key. This will override existing environment variables immediately across all flows.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">New API Key</Label>
              <Input
                id="apiKey"
                type="password"
                placeholder="AIzaSy..."
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="bg-secondary/30 border-t flex justify-between items-center p-4">
            <p className="text-xs text-muted-foreground">Changes propagate instantly to all users.</p>
            <Button onClick={handleSave} disabled={isSaving || !newKey.trim()}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Configuration
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-dashed bg-secondary/10">
          <CardHeader>
            <CardTitle className="text-sm">Troubleshooting</CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-2 text-muted-foreground">
            <p>• Ensure your key has access to <strong>Gemini 1.5 Flash</strong> in Google AI Studio.</p>
            <p>• Use the <strong>Test Connection</strong> button after saving to verify connectivity.</p>
            <p>• <strong>Rate Limits:</strong> Free tier keys have strict per-minute limits.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
