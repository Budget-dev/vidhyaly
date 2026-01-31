'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getFirebaseServices } from '@/firebase/config';
import { collection, query, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import { Plus, Search, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export default function FlashcardManagerPage() {
  const { firestore } = getFirebaseServices();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setNewCard] = useState({
    front: '',
    back: '',
    difficulty: 'medium',
    status: 'draft',
    lessonId: 'all'
  });

  const cardsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'flashcards'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: cards, isLoading } = useCollection(cardsQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.front || !formData.back || !firestore) return;

    setIsSubmitting(true);
    const colRef = collection(firestore, 'flashcards');
    const data = {
      ...formData,
      createdAt: serverTimestamp(),
    };

    addDoc(colRef, data)
      .then(() => {
        setNewCard({ ...formData, front: '', back: '' });
        setIsSubmitting(false);
      })
      .catch(async (serverError) => {
        setIsSubmitting(false);
        const permissionError = new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-primary">Flashcard Master</h1>
          <p className="text-muted-foreground">Author and manage verified flashcards for students.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="font-bold"><Search className="mr-2 h-4 w-4" /> Filter Bank</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <Card className="xl:col-span-1 border-2 border-primary/10">
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-widest flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#8B5CF6]" />
                Create New Card
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label>Front (Question/Concept)</Label>
                <Textarea 
                    placeholder="Describe the concept..." 
                    value={formData.front}
                    onChange={(e) => setNewCard({...formData, front: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Back (Explanation/Answer)</Label>
                <Textarea 
                    placeholder="Detailed explanation..." 
                    value={formData.back}
                    onChange={(e) => setNewCard({...formData, back: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Difficulty</Label>
                    <Select value={formData.difficulty} onValueChange={(val) => setNewCard({...formData, difficulty: val})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="easy">Easy</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={formData.status} onValueChange={(val) => setNewCard({...formData, status: val})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
              </div>
              <Button className="w-full bg-[#8B5CF6] font-bold h-12 shadow-lg" disabled={isSubmitting}>
                Save to Master Bank
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader className="border-b bg-secondary/10">
            <CardTitle className="text-sm flex items-center justify-between">
                Current Inventory
                <span className="text-xs font-normal text-muted-foreground">{cards?.length || 0} Total Cards</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Front Content</TableHead>
                  <TableHead>Back Content</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">Loading bank...</TableCell></TableRow>
                ) : (cards?.length || 0) === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">No cards authored yet.</TableCell></TableRow>
                ) : (
                  cards?.map((fc) => (
                    <TableRow key={fc.id}>
                      <TableCell className="max-w-[200px] truncate font-bold text-sm">{fc.front}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">{fc.back}</TableCell>
                      <TableCell>
                        <span className={cn(
                          "text-[10px] font-black uppercase px-2 py-0.5 rounded border",
                          fc.difficulty === 'hard' ? "bg-red-50 text-red-600 border-red-100" : 
                          fc.difficulty === 'medium' ? "bg-blue-50 text-blue-600 border-blue-100" : 
                          "bg-green-50 text-green-600 border-green-100"
                        )}>
                          {fc.difficulty}
                        </span>
                      </TableCell>
                      <TableCell>
                        {fc.status === 'published' ? (
                          <span className="flex items-center gap-1 text-green-600 text-xs font-bold">
                            <CheckCircle2 className="h-3 w-3" /> Published
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-600 text-xs font-bold">
                            <Clock className="h-3 w-3" /> Draft
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
