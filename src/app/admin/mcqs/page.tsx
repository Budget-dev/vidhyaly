'use client';

import { useState, useMemo } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { getFirebaseServices } from '@/firebase/config';
import { collection, query, addDoc, serverTimestamp, orderBy, where, writeBatch, doc } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Plus, Database, FileJson, Loader2, Search, CheckCircle2, Archive, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function MCQManagerPage() {
  const { user } = useUser();
  const { firestore } = getFirebaseServices();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  
  const [formData, setFormData] = useState({
    subject: 'Biology',
    chapter: '',
    question: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    difficulty: 'Medium',
    explanation: '',
    status: 'published'
  });

  const mcqsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'mcqs'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: mcqs, isLoading } = useCollection(mcqsQuery);

  const handleSubmitSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.question || !firestore || !user) return;

    setIsSubmitting(true);
    const colRef = collection(firestore, 'mcqs');
    const data = {
      ...formData,
      exam: 'NEET',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid
    };

    addDoc(colRef, data)
      .then(() => {
        setFormData({ ...formData, question: '', explanation: '', options: ['', '', '', ''] });
        toast({ title: "MCQ Added", description: "Question saved to master bank." });
      })
      .catch(err => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data
        }));
      })
      .finally(() => setIsSubmitting(false));
  };

  const handleBulkCommit = async () => {
    if (!jsonInput.trim() || !firestore || !user) return;
    setIsSubmitting(true);
    try {
      const parsed = JSON.parse(jsonInput);
      const items = Array.isArray(parsed) ? parsed : (parsed.mcqs || []);
      
      if (items.length === 0) throw new Error("No MCQs found in JSON");
      if (items.length > 300) throw new Error("Batch size limit exceeded (Max 300)");

      const batch = writeBatch(firestore);
      items.forEach((item: any) => {
        const ref = item.id ? doc(firestore, 'mcqs', item.id) : doc(collection(firestore, 'mcqs'));
        batch.set(ref, {
          ...item,
          exam: 'NEET',
          status: item.status || 'published',
          createdAt: item.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: user.uid
        }, { merge: true });
      });

      await batch.commit();
      toast({ title: "Bulk Sync Complete", description: `Processed ${items.length} MCQs successfully.` });
      setJsonInput('');
    } catch (e: any) {
      toast({ variant: "destructive", title: "Bulk Error", description: e.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-primary">MCQ Master Bank</h1>
          <p className="text-muted-foreground">Manage India NEET curriculum questions via CRUD or Bulk JSON.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-widest flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" /> Single Entry
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitSingle} className="space-y-4">
                <div className="space-y-2">
                  <Label>Question</Label>
                  <Textarea value={formData.question} onChange={e => setFormData({...formData, question: e.target.value})} placeholder="Question text..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Subject</Label>
                    <Select value={formData.subject} onValueChange={v => setFormData({...formData, subject: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Biology">Biology</SelectItem>
                        <SelectItem value="Physics">Physics</SelectItem>
                        <SelectItem value="Chemistry">Chemistry</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Chapter</Label>
                    <Input value={formData.chapter} onChange={e => setFormData({...formData, chapter: e.target.value})} placeholder="e.g. Cell Division" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Options</Label>
                  {formData.options.map((opt, i) => (
                    <div key={i} className="flex gap-2">
                      <Input value={opt} onChange={e => {
                        const next = [...formData.options];
                        next[i] = e.target.value;
                        setFormData({...formData, options: next});
                      }} placeholder={`Option ${i+1}`} />
                      <Button type="button" variant={formData.correctIndex === i ? "default" : "outline"} onClick={() => setFormData({...formData, correctIndex: i})} className="shrink-0">Correct</Button>
                    </div>
                  ))}
                </div>
                <Button className="w-full font-black uppercase tracking-widest text-[10px] h-12" disabled={isSubmitting}>
                  Save to Bank
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-widest flex items-center gap-2">
                <FileJson className="h-4 w-4 text-primary" /> Bulk JSON Terminal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea 
                className="font-mono text-[10px] h-48 bg-white" 
                value={jsonInput} 
                onChange={e => setJsonInput(e.target.value)} 
                placeholder='{ "mcqs": [...] }' 
              />
              <Button onClick={handleBulkCommit} disabled={isSubmitting} className="w-full bg-slate-900">
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Commit JSON Batch"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="xl:col-span-2 overflow-hidden">
          <CardHeader className="bg-secondary/30 border-b">
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm uppercase tracking-widest">Inventory Log</CardTitle>
              <span className="text-[10px] font-bold text-muted-foreground">{mcqs?.length || 0} Total Records</span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[800px] overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hierarchy</TableHead>
                    <TableHead>Question Preview</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-12"><Loader2 className="animate-spin mx-auto" /></TableCell></TableRow>
                  ) : (
                    mcqs?.map(m => (
                      <TableRow key={m.id}>
                        <TableCell>
                          <p className="text-[10px] font-black uppercase text-primary">{m.subject}</p>
                          <p className="text-[9px] text-muted-foreground truncate max-w-[120px]">{m.chapter}</p>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <p className="text-xs font-bold line-clamp-2">{m.question}</p>
                        </TableCell>
                        <TableCell>
                          <div className={cn(
                            "flex items-center gap-1.5 px-2 py-0.5 rounded-full border w-fit",
                            m.status === 'published' ? "bg-green-50 text-green-700 border-green-100" : "bg-slate-100 text-slate-600 border-slate-200"
                          )}>
                            {m.status === 'published' ? <CheckCircle2 className="h-3 w-3" /> : <Archive className="h-3 w-3" />}
                            <span className="text-[9px] font-black uppercase">{m.status}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">Edit</Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}