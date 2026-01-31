'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCollection } from '@/firebase/firestore/use-collection';
import { getFirebaseServices } from '@/firebase/config';
import { collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, FolderTree, BookOpen, Layers, ListTodo } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SyllabusManagerPage() {
  const { firestore } = getFirebaseServices();
  const { toast } = useToast();
  const [newSubject, setNewSubject] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // For this prototype, we'll implement the Subject manager. 
  // Enterprise scale would include sections, units, chapters, and lessons.
  const subjectsQuery = query(collection(firestore, 'syllabus_subjects'), orderBy('orderIndex', 'asc'));
  const { data: subjects, isLoading } = useCollection(subjectsQuery);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(firestore, 'syllabus_subjects'), {
        name: newSubject.trim(),
        orderIndex: (subjects?.length || 0) + 1,
        status: 'active',
        createdAt: serverTimestamp(),
      });
      setNewSubject('');
      toast({ title: 'Success', description: 'New subject added to the hierarchy.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-primary">Syllabus Architect</h1>
        <p className="text-muted-foreground">Manage the immutable hierarchy of the NEET curriculum.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Hierarchy Overview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderTree className="h-5 w-5 text-[#8B5CF6]" />
              Hierarchy Tree
            </CardTitle>
            <CardDescription>Visual map of all subjects, units, and chapters.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoading ? (
                <p className="text-sm text-muted-foreground animate-pulse">Loading structure...</p>
              ) : (subjects?.length || 0) === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-xl">
                  <Layers className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm font-bold">No subjects defined yet.</p>
                </div>
              ) : (
                subjects?.map((subject) => (
                  <div key={subject.id} className="p-4 rounded-lg border bg-secondary/20 flex items-center justify-between group transition-all hover:border-[#8B5CF6]">
                    <div className="flex items-center gap-4">
                      <div className="h-8 w-8 rounded bg-background border flex items-center justify-center font-black text-xs text-[#8B5CF6]">
                        {subject.orderIndex}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{subject.name}</p>
                        <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Subject Node</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                      Manage Units
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Action Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Quick Add Subject</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddSubject} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subjectName">Subject Name</Label>
                  <Input 
                    id="subjectName" 
                    placeholder="e.g. Organic Chemistry" 
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                  />
                </div>
                <Button className="w-full bg-[#8B5CF6] font-bold" disabled={isSubmitting}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add to Tree
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-[#0A0E27] text-white border-none">
            <CardContent className="pt-6">
              <h4 className="font-black text-xs uppercase tracking-[0.2em] mb-4 text-[#8B5CF6]">Curriculum Status</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="opacity-60">Total Lessons</span>
                  <span className="font-bold">0</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="opacity-60">Published Chapters</span>
                  <span className="font-bold">0</span>
                </div>
                <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-xs font-bold text-green-400">
                  <FolderTree className="h-3 w-3" />
                  Hierarchy Synchronized
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}