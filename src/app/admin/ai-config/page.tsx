'use client';

import { useState, useMemo, useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { validateOpenRouterKey, getSeedData, getUserAIConfig } from '@/ai/actions/admin-actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Globe, Database, Loader2, FileUp, Trash2, Zap, ShieldCheck, CheckCircle2, Activity } from 'lucide-react';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, serverTimestamp, writeBatch, collection, addDoc, query, orderBy, deleteDoc } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import { StudyPDF } from '@/lib/types';

const AVAILABLE_MODELS = [
  { value: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'openai/gpt-4o', label: 'GPT-4o' },
  { value: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'google/gemini-flash-1.5', label: 'Gemini 1.5 Flash' },
];

const SUBJECTS = ['Biology', 'Physics', 'Chemistry'];

export default function AIConfigPage() {
  const { user, isUserLoading } = useUser();
  const [newKey, setNewKey] = useState('');
  const [preferredModel, setPreferredModel] = useState('openai/gpt-4o-mini');
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [currentConfig, setCurrentConfig] = useState<any>(null);
  
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfSubject, setPdfSubject] = useState('Biology');
  const [pdfUrl, setPdfUrl] = useState('');
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);

  const { toast } = useToast();
  const { firestore } = getFirebaseServices();

  const pdfsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'pdfs'), orderBy('uploadDate', 'desc'));
  }, [firestore]);

  const { data: pdfs, isLoading: isLoadingPdfs } = useCollection<StudyPDF>(pdfsQuery);

  const refreshConfig = async () => {
    if (user) {
      const config = await getUserAIConfig(user.uid);
      setCurrentConfig(config);
    }
  };

  useEffect(() => {
    refreshConfig();
  }, [user]);

  const handleSave = async (isGlobal = false) => {
    if (!newKey.trim() || !user) return;
    setIsSaving(true);
    try {
      // Validate key connectivity before saving
      await validateOpenRouterKey(newKey.trim());

      if (isGlobal) {
        const globalRef = doc(firestore, 'settings', 'ai');
        const globalData = {
          apiKey: newKey.trim(), // Force standardized field name
          preferredModel: preferredModel,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid
        };
        await setDoc(globalRef, globalData, { merge: true });
      } else {
        const userRef = doc(firestore, 'users', user.uid);
        const updateData = {
          apiKey: newKey.trim(), // Force standardized field name
          preferredModel: preferredModel,
          updatedAt: serverTimestamp(),
        };

        await setDoc(userRef, {
          id: user.uid,
          username: user.displayName || 'Learner',
          email: user.email,
          ...updateData
        }, { merge: true });
      }

      toast({
        title: isGlobal ? "Global Key Activated" : "Personal Key Saved",
        description: `Database updated with standardized 'apiKey' field.`,
      });
      setNewKey('');
      await refreshConfig();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authorization Failed",
        description: error.message || "Ensure key is valid.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfTitle || !pdfUrl || !user || !firestore) {
      toast({ variant: "destructive", title: "Missing Data", description: "Title and URL are required." });
      return;
    }

    setIsUploadingPdf(true);
    try {
      const capitalizedSubject = pdfSubject.charAt(0).toUpperCase() + pdfSubject.slice(1).toLowerCase();
      
      await addDoc(collection(firestore, 'pdfs'), {
        title: pdfTitle,
        subject: capitalizedSubject,
        url: pdfUrl,
        uploadDate: serverTimestamp(),
        uploadedBy: user.uid,
      });

      toast({ title: "PDF Added", description: "Document published to library." });
      setPdfTitle('');
      setPdfUrl('');
    } catch (e: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: e.message });
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const handleDeletePdf = async (id: string) => {
    if (!confirm('Delete this PDF?')) return;
    try {
      await deleteDoc(doc(firestore, 'pdfs', id));
      toast({ title: "Deleted", description: "PDF removed." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const handleSeed = async () => {
    if (!user) return;
    setIsSeeding(true);
    try {
      const { flashcards, mcqs } = await getSeedData();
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
      toast({ title: "Database Seeded", description: "Curriculum live!" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Seeding Failed", description: e.message });
    } finally {
      setIsSeeding(false);
    }
  };

  if (isUserLoading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-black flex items-center gap-3 uppercase tracking-tighter text-primary">
          <Globe className="text-primary" />
          Admin Workspace
        </h1>
      </div>

      <div className="grid gap-8">
        <Card className="shadow-soft border-2 border-primary/10">
          <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500 fill-amber-500" />
                Global Intelligence Gateway
                </CardTitle>
                {currentConfig && (
                    <span className="text-[10px] font-black uppercase bg-secondary px-3 py-1 rounded-full flex items-center gap-2 border">
                        {currentConfig.isUsingGlobal ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <Activity className="h-3 w-3" />}
                        {currentConfig.maskedKey}
                    </span>
                )}
            </div>
            <CardDescription>All students without personal keys will use this shared community token.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="admin-api-key">OpenRouter API Key</Label>
              <Input 
                id="admin-api-key"
                type="password" 
                placeholder="sk-or-v1-..." 
                value={newKey} 
                onChange={(e) => setNewKey(e.target.value)} 
                autoComplete="current-password"
              />
            </div>
            <div className="space-y-2">
              <Label>Default Intelligence Model</Label>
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
            <Button variant="ghost" onClick={refreshConfig} className="text-xs font-bold">
                <RefreshCw className="h-3 w-3 mr-2" /> Check Database
            </Button>
            <Button variant="default" onClick={() => handleSave(true)} disabled={isSaving || !newKey.trim()} className="font-bold">
                {isSaving ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
                Sync Global Key
            </Button>
          </CardFooter>
        </Card>

        <Card className="shadow-soft border-2 border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp className="h-5 w-5 text-primary" />
              Document Library Manager
            </CardTitle>
            <CardDescription>Upload material URLs directly to student subject paths.</CardDescription>
          </CardHeader>
          <form onSubmit={handleUploadPdf}>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pdf-title">Document Title</Label>
                  <Input id="pdf-title" placeholder="e.g. Molecular Basis of Inheritance" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Subject Path</Label>
                  <Select value={pdfSubject} onValueChange={setPdfSubject}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="pdf-url">PDF / Document URL</Label>
                <Input id="pdf-url" type="url" placeholder="https://..." value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} required />
              </div>
              <Button type="submit" disabled={isUploadingPdf} className="w-full font-bold h-12 shadow-lg">
                {isUploadingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileUp className="mr-2 h-4 w-4" />}
                Publish to Library
              </Button>

              <div className="pt-6 border-t mt-6">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Live Materials</h4>
                <div className="space-y-2">
                  {isLoadingPdfs ? <Loader2 className="animate-spin h-4 w-4 mx-auto" /> : 
                   pdfs?.length === 0 ? <p className="text-xs text-muted-foreground text-center">No documents uploaded.</p> :
                   pdfs?.map(pdf => (
                     <div key={pdf.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border group">
                       <div className="min-w-0">
                         <p className="text-sm font-bold truncate">{pdf.title}</p>
                         <p className="text-[10px] uppercase font-black text-primary">{pdf.subject}</p>
                       </div>
                       <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeletePdf(pdf.id)}>
                         <Trash2 className="h-4 w-4" />
                       </Button>
                     </div>
                   ))
                  }
                </div>
              </div>
            </CardContent>
          </form>
        </Card>

        <Card className="border-dashed border-2">
            <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground"><Database className="h-4 w-4" /> System Core Seeds</CardTitle>
            </CardHeader>
            <CardContent>
                <Button variant="outline" onClick={handleSeed} disabled={isSeeding} className="w-full">
                    {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Seed NEET Core Bank"}
                </Button>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

const RefreshCw = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
);