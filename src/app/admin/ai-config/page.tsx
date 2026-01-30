'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { saveAIConfig, getAIConfig } from '@/ai/actions/admin-actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Key, Save, RefreshCw, Loader2, Bot } from 'lucide-react';
import Link from 'next/link';

export default function AIConfigPage() {
  const { user, isUserLoading } = useUser();
  const [newKey, setNewKey] = useState('');
  const [currentConfig, setCurrentConfig] = useState<{ maskedKey: string; exists: boolean } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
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
    if (!newKey.trim()) return;
    setIsSaving(true);
    try {
      await saveAIConfig(newKey);
      toast({
        title: "Configuration Saved",
        description: "The new API key is now active across all AI services.",
      });
      setNewKey('');
      await fetchConfig();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message,
      });
    } finally {
      setIsSaving(false);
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
        <Button variant="outline" size="sm" onClick={fetchConfig} disabled={isLoadingConfig}>
          {isLoadingConfig ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </div>

      <div className="grid gap-6">
        {/* Status Card */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Credentials</CardTitle>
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
          </CardContent>
        </Card>

        {/* Update Card */}
        <Card>
          <CardHeader>
            <CardTitle>Update API Key</CardTitle>
            <CardDescription>
              Enter a new Google Gemini API Key. This will override existing environment variables immediately without a redeploy.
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
            <p>• Ensure your key has access to <strong>Gemini 1.5 Flash</strong>.</p>
            <p>• If you see "Authentication Failed" errors, check the key permissions in Google AI Studio.</p>
            <p>• Key overrides in Firestore take priority over <code>.env</code> settings.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
