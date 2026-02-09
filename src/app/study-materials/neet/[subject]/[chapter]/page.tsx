'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, BookOpen, Share2, Printer, Sparkles, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function MaterialViewerPage() {
  const params = useParams();
  const subject = params.subject as string;
  const chapter = decodeURIComponent(params.chapter as string);

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Button variant="ghost" size="sm" asChild className="hover:bg-secondary font-bold">
          <Link href={`/study-materials/neet/${subject}`} className="flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" /> Back to Chapter
          </Link>
        </Button>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" className="font-bold">
                <Share2 className="mr-2 h-4 w-4" /> Share
            </Button>
            <Button variant="outline" size="sm" className="font-bold">
                <Printer className="mr-2 h-4 w-4" /> Print
            </Button>
        </div>
      </div>

      <div className="space-y-8">
        <Card className="shadow-soft border-none bg-background relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4]" />
            <CardHeader className="pt-10">
                <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-[#8B5CF6] text-white text-[10px] font-black uppercase tracking-widest h-5">
                        High Yield
                    </Badge>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest h-5">
                        Revision Notes
                    </Badge>
                </div>
                <CardTitle className="text-3xl sm:text-4xl font-black tracking-tight text-primary uppercase">
                    {chapter}
                </CardTitle>
                <CardDescription className="text-lg font-medium text-muted-foreground">
                    Core concepts, mechanisms, and key pointers for {subject}.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-10 pb-16">
                
                {/* Dynamic Content Fallback */}
                <div className="p-8 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 text-center">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <BookOpen className="h-8 w-8 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">Draft Content</h3>
                    <p className="text-slate-500 max-w-sm mx-auto text-sm leading-relaxed font-medium">
                        The full textual breakdown for "{chapter}" is being refined by our educators. 
                        In the meantime, use the AI Tutor for a personalized deep-dive.
                    </p>
                    <Button asChild className="mt-8 bg-[#8B5CF6] hover:bg-[#7C3AED] font-bold shadow-lg shadow-[#8B5CF6]/20">
                        <Link href="/ai-tutor">
                            <Sparkles className="mr-2 h-4 w-4" /> Ask AI Tutor instead
                        </Link>
                    </Button>
                </div>

                {/* Example Structured Block (Sample Design) */}
                <section>
                    <h4 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 mb-6 flex items-center gap-3">
                        <div className="h-px flex-1 bg-slate-100" />
                        Mastery Index
                        <div className="h-px flex-1 bg-slate-100" />
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-6 rounded-2xl border bg-white shadow-sm hover:border-[#8B5CF6] transition-colors">
                            <p className="font-bold text-sm mb-1">Fundamental Concepts</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">Basic definitions and properties derived from standard NCERT guidelines.</p>
                        </div>
                        <div className="p-6 rounded-2xl border bg-white shadow-sm hover:border-[#06B6D4] transition-colors">
                            <p className="font-bold text-sm mb-1">Advanced Mechanisms</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">Complex process flows and interactions required for high-scoring rankers.</p>
                        </div>
                    </div>
                </section>

                <div className="flex items-start gap-4 p-6 bg-amber-50 rounded-2xl border border-amber-100">
                    <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800 font-bold leading-normal">
                        Pro Tip: Combine these notes with the AI-generated Mindmaps in the Tutor section for maximum retention.
                    </p>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
