'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { collection, query, where, type Firestore } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { useCollection } from '@/firebase/firestore/use-collection';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  BookOpen, 
  ChevronRight, 
  GraduationCap, 
  Globe, 
  Layers, 
  Microscope, 
  Leaf, 
  Activity, 
  Users, 
  Dna, 
  ShieldPlus, 
  FlaskConical, 
  Trees,
  Search
} from 'lucide-react';
import { NEETFlashcard } from '@/lib/types';
import { useState, useEffect, useMemo } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

/**
 * Helper to get a relevant icon for Biology Units.
 */
function getUnitIcon(unitName: string) {
  const name = unitName.toLowerCase();
  if (name.includes('diversity')) return Globe;
  if (name.includes('structural organisation')) return Layers;
  if (name.includes('cell')) return Microscope;
  if (name.includes('plant physiology')) return Leaf;
  if (name.includes('human physiology')) return Activity;
  if (name.includes('reproduction')) return Users;
  if (name.includes('genetics')) return Dna;
  if (name.includes('welfare')) return ShieldPlus;
  if (name.includes('biotechnology')) return FlaskConical;
  if (name.includes('ecology')) return Trees;
  return GraduationCap;
}

export default function SubjectFlashcardsPage() {
  const params = useParams();
  const subject = params.subject as string;
  const [firestore, setFirestore] = useState<Firestore | null>(null);
  const { isUserLoading } = useUser();

  useEffect(() => {
    const services = getFirebaseServices();
    setFirestore(services.firestore);
  }, []);

  const flashcardsQuery = useMemo(() => {
    if (!firestore || !subject) return null;
    return query(
      collection(firestore, 'flashcards'),
      where('exam', '==', 'NEET'),
      where('subject', '==', subject)
    );
  }, [firestore, subject]);

  const { data: allCards, isLoading } = useCollection<NEETFlashcard>(flashcardsQuery);
  
  const groupedUnits = useMemo(() => {
    if (!allCards) return [];
    
    const units: Record<string, { name: string, lessons: Record<string, { name: string, count: number }> }> = {};
    
    allCards.forEach(card => {
      const unitName = card.unit || "General Foundation";
      const lessonName = card.chapter;
      
      if (!units[unitName]) units[unitName] = { name: unitName, lessons: {} };
      if (!units[unitName].lessons[lessonName]) {
        units[unitName].lessons[lessonName] = { name: lessonName, count: 0 };
      }
      units[unitName].lessons[lessonName].count++;
    });

    // Sort units numerically by "UNIT X" prefix if present
    return Object.values(units).sort((a, b) => {
      const aNum = parseInt(a.name.match(/\d+/)?.[0] || '0');
      const bNum = parseInt(b.name.match(/\d+/)?.[0] || '0');
      if (aNum !== bNum) return aNum - bNum;
      return a.name.localeCompare(b.name);
    });
  }, [allCards]);

  const decodedSubject = decodeURIComponent(subject);

  if (isLoading || isUserLoading) {
    return (
      <div className="container mx-auto py-16 px-4 max-w-4xl">
        <Skeleton className="h-12 w-1/2 mx-auto mb-12" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          {decodedSubject} <span className="text-gradient">Curriculum</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Explore the official syllabus units and master every lesson.
        </p>
      </div>

      {groupedUnits.length > 0 ? (
        <Accordion type="single" collapsible className="w-full space-y-4">
          {groupedUnits.map((unit, unitIdx) => {
            const UnitIcon = getUnitIcon(unit.name);
            return (
              <AccordionItem key={unitIdx} value={`unit-${unitIdx}`} className="border rounded-xl px-4 bg-card shadow-sm overflow-hidden transition-all hover:border-primary/20">
                <AccordionTrigger className="hover:no-underline py-6">
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-3 rounded-xl bg-primary/5 text-primary">
                      <UnitIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-primary leading-tight">{unit.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {Object.keys(unit.lessons).length} Lessons available
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                    {Object.values(unit.lessons).sort((a, b) => a.name.localeCompare(b.name)).map((lesson, lIdx) => (
                      <Link
                        key={lIdx}
                        href={`/flashcards/neet/${subject}/${encodeURIComponent(lesson.name)}`}
                        className="group block"
                      >
                        <Card className="h-full border-border/50 hover:border-accent hover:shadow-soft transition-all">
                          <CardContent className="p-4 flex items-center justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-sm truncate group-hover:text-accent transition-colors">{lesson.name}</p>
                              <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1 font-semibold uppercase tracking-wider">
                                <BookOpen className="h-3 w-3" /> {lesson.count} Flashcards
                              </p>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0 ml-2" />
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      ) : (
        <div className="text-center py-20 border-2 border-dashed rounded-2xl bg-secondary/10">
          <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <h2 className="text-xl font-bold">Curriculum Empty</h2>
          <p className="text-muted-foreground max-w-xs mx-auto mt-2">Use the Admin Panel to seed the Biology syllabus and questions.</p>
        </div>
      )}
    </div>
  );
}
