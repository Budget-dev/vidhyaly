
'use client';

import { useMemo, useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { collection, query, where, type Firestore } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { useCollection } from '@/firebase/firestore/use-collection';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ChevronRight, 
  Search,
  FileText,
  Clock,
  ExternalLink
} from 'lucide-react';
import { StudyPDF } from '@/lib/types';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

export default function SubjectMaterialsPage() {
  const params = useParams();
  const subject = params.subject as string;
  const [firestore, setFirestore] = useState<Firestore | null>(null);
  const { isUserLoading } = useUser();

  useEffect(() => {
    const services = getFirebaseServices();
    setFirestore(services.firestore);
  }, []);

  const decodedSubject = useMemo(() => decodeURIComponent(subject || ''), [subject]);

  const pdfsQuery = useMemo(() => {
    if (!firestore || !decodedSubject) return null;
    // We remove orderBy temporarily to avoid Indexing errors masquerading as Permission errors
    return query(
      collection(firestore, 'pdfs'),
      where('subject', '==', decodedSubject)
    );
  }, [firestore, decodedSubject]);

  const { data: pdfs, isLoading } = useCollection<StudyPDF>(pdfsQuery);
  
  // Sort manually in memory to ensure UI consistency without requiring a composite index
  const sortedPdfs = useMemo(() => {
    if (!pdfs) return [];
    return [...pdfs].sort((a, b) => {
      const dateA = a.uploadDate?.toDate?.() || new Date(0);
      const dateB = b.uploadDate?.toDate?.() || new Date(0);
      return dateB.getTime() - dateA.getTime();
    });
  }, [pdfs]);

  if (isLoading || isUserLoading) {
    return (
      <div className="container mx-auto py-16 px-4 max-w-4xl">
        <Skeleton className="h-12 w-1/2 mx-auto mb-12" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          {decodedSubject} <span className="text-gradient">Library</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground font-medium">
          Direct access to high-yield notes and professional study documents.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {sortedPdfs.length > 0 ? (
          sortedPdfs.map((pdf) => (
            <Link
              key={pdf.id}
              href={`/revisions?pdfId=${pdf.id}&url=${encodeURIComponent(pdf.url)}`}
              className="group block"
            >
              <div className="custom-card min-h-[auto] hover:border-[#8B5CF6] transition-all p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="p-3 rounded-xl bg-primary/5 text-primary group-hover:bg-[#8B5CF6]/10 group-hover:text-[#8B5CF6] transition-colors shrink-0">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-lg text-primary truncate group-hover:text-[#8B5CF6] transition-colors">
                        {pdf.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <Badge variant="secondary" className="text-[8px] h-4 font-black uppercase px-1.5 bg-slate-100 text-slate-500">
                          PDF Resource
                        </Badge>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 font-semibold uppercase tracking-wider">
                          <Clock className="h-3 w-3" /> 
                          {pdf.uploadDate ? formatDistanceToNow(pdf.uploadDate.toDate(), { addSuffix: true }) : 'Recently'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline text-[10px] font-black uppercase text-accent tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Open Reader</span>
                    <div className="h-10 w-10 rounded-full border flex items-center justify-center text-muted-foreground group-hover:bg-[#8B5CF6] group-hover:text-white group-hover:border-transparent transition-all">
                      <ExternalLink className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="text-center py-20 border-2 border-dashed rounded-2xl bg-secondary/10">
            <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
            <h2 className="text-xl font-bold">Document Bank Empty</h2>
            <p className="text-muted-foreground max-w-xs mx-auto mt-2 font-medium leading-relaxed">
              The professional {decodedSubject} PDF library is currently being populated by our academic team.
            </p>
          </div>
        )}
      </div>

      <div className="text-center mt-12">
        <p className="text-xs text-muted-foreground bg-secondary/50 inline-block px-4 py-2 rounded-full border">
          Pro Tip: Use the <strong>Revisions</strong> tool to highlight and save important concepts from these documents.
        </p>
      </div>
    </div>
  );
}
