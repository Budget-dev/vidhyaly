'use client';

import { useState, useEffect, useRef, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, getDoc, serverTimestamp, type Firestore } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ChevronLeft, ChevronRight, Highlighter, Trash2, 
  Loader2, FileText, Download, Info,
  AlertCircle, CheckCircle2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { HighlightData } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

// PDF.js worker setup
const PDF_JS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const WORKER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const COLORS = [
  { name: 'Yellow', value: '#FFFF00' },
  { name: 'Green', value: '#7FFF00' },
  { name: 'Pink', value: '#FF69B4' },
  { name: 'Blue', value: '#00BFFF' },
  { name: 'Orange', value: '#FFB347' },
];

function RevisionsContent() {
  const { user, isUserLoading } = useUser();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { firestore } = getFirebaseServices();

  const pdfId = searchParams.get('pdfId');
  const pdfUrl = searchParams.get('url');

  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [highlights, setHighlights] = useState<HighlightData[]>([]);
  const [activeColor, setActiveColor] = useState('#FFFF00');
  const [isSaving, setIsSaving] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const highlightLayerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load user highlights from Firestore
  useEffect(() => {
    if (!user || !pdfId || !firestore) return;

    const loadHighlights = async () => {
      try {
        const hRef = doc(firestore, 'users', user.uid, 'highlights', pdfId);
        const snap = await getDoc(hRef);
        if (snap.exists()) {
          setHighlights(snap.data().items || []);
        }
      } catch (e) {
        console.error("Error loading highlights:", e);
      }
    };

    loadHighlights();
  }, [user, pdfId, firestore]);

  // Save highlights to Firestore
  const saveHighlights = async (newItems: HighlightData[]) => {
    if (!user || !pdfId || !firestore) return;
    setIsSaving(true);
    try {
      const hRef = doc(firestore, 'users', user.uid, 'highlights', pdfId);
      await setDoc(hRef, {
        items: newItems,
        lastUpdated: serverTimestamp(),
        pdfId
      });
      toast({ title: "Progress Saved", description: "Your highlights are safely stored." });
    } catch (e) {
      toast({ variant: "destructive", title: "Save Error", description: "Failed to persist highlights." });
    } finally {
      setIsSaving(false);
    }
  };

  // PDF.js Rendering Logic
  const renderPage = useCallback(async (pageNum: number, doc: any) => {
    if (!doc || !canvasRef.current || !textLayerRef.current || !highlightLayerRef.current) return;

    try {
      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // Update layer sizes
      [textLayerRef.current, highlightLayerRef.current].forEach(layer => {
        if (layer) {
          layer.style.width = `${viewport.width}px`;
          layer.style.height = `${viewport.height}px`;
        }
      });

      // Render PDF into canvas
      await page.render({ canvasContext: context, viewport }).promise;

      // Render Text Layer
      const textContent = await page.getTextContent();
      const textLayer = textLayerRef.current;
      if (!textLayer) return;
      textLayer.innerHTML = '';

      const pdfjs = (window as any).pdfjsLib;
      
      textContent.items.forEach((item: any) => {
        const tx = pdfjs.Util.transform(viewport.transform, item.transform);
        const fontSize = Math.sqrt((tx[2] * tx[2]) + (tx[3] * tx[3]));
        
        const span = document.createElement('span');
        span.textContent = item.str;
        span.style.position = 'absolute';
        span.style.left = `${tx[4]}px`;
        span.style.top = `${tx[5] - fontSize}px`;
        span.style.fontSize = `${fontSize}px`;
        span.style.fontFamily = item.fontName || 'sans-serif';
        span.style.color = 'transparent';
        span.style.whiteSpace = 'pre';
        span.style.cursor = 'text';
        textLayer.appendChild(span);
      });

      drawCurrentPageHighlights(pageNum);
    } catch (error) {
      console.error("Page render error:", error);
    }
  }, [highlights]);

  const drawCurrentPageHighlights = (pageNum: number) => {
    const layer = highlightLayerRef.current;
    if (!layer) return;
    layer.innerHTML = '';

    const pageHighlights = highlights.filter(h => h.page === pageNum);
    pageHighlights.forEach(h => {
      h.rects.forEach(rect => {
        const div = document.createElement('div');
        div.style.position = 'absolute';
        div.style.left = `${rect.left}px`;
        div.style.top = `${rect.top}px`;
        div.style.width = `${rect.width}px`;
        div.style.height = `${rect.height}px`;
        div.style.backgroundColor = h.color;
        div.style.opacity = '0.4';
        div.style.pointerEvents = 'none';
        layer.appendChild(div);
      });
    });
  };

  useEffect(() => {
    if (!pdfUrl) {
      setIsLoading(false);
      return;
    }

    const loadPDF = async () => {
      const script = document.createElement('script');
      script.src = PDF_JS_URL;
      script.onload = async () => {
        const pdfjs = (window as any).pdfjsLib;
        pdfjs.GlobalWorkerOptions.workerSrc = WORKER_URL;

        try {
          const loadingTask = pdfjs.getDocument(pdfUrl);
          const doc = await loadingTask.promise;
          setPdfDoc(doc);
          setTotalPages(doc.numPages);
          setIsLoading(false);
          renderPage(1, doc);
        } catch (e) {
          toast({ variant: "destructive", title: "PDF Error", description: "Failed to load document." });
          setIsLoading(false);
        }
      };
      document.body.appendChild(script);
    };

    loadPDF();
  }, [pdfUrl, renderPage, toast]);

  // Highlighting Logic
  const handleHighlight = () => {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();

    if (!selectedText || !containerRef.current) return;

    const range = selection!.getRangeAt(0);
    const rects = range.getClientRects();
    const containerRect = containerRef.current.getBoundingClientRect();

    const highlightRects = Array.from(rects).map(rect => ({
      left: rect.left - containerRect.left + containerRef.current!.scrollLeft,
      top: rect.top - containerRect.top + containerRef.current!.scrollTop,
      width: rect.width,
      height: rect.height
    }));

    const newHighlight: HighlightData = {
      text: selectedText,
      color: activeColor,
      rects: highlightRects,
      timestamp: new Date().toISOString(),
      page: currentPage
    };

    const updated = [...highlights, newHighlight];
    setHighlights(updated);
    selection!.removeAllRanges();
    saveHighlights(updated);
  };

  const deleteHighlight = (index: number) => {
    const updated = highlights.filter((_, i) => i !== index);
    setHighlights(updated);
    saveHighlights(updated);
  };

  useEffect(() => {
    if (pdfDoc) renderPage(currentPage, pdfDoc);
  }, [currentPage, highlights, pdfDoc, renderPage]);

  if (isUserLoading || !user) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  if (!pdfUrl) {
    return (
      <div className="container mx-auto py-20 px-4 text-center">
        <Card className="max-w-md mx-auto shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-center">
              <FileText className="text-[#8B5CF6]" />
              Reader Standby
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground font-medium">Please select a material from the Study Materials section to begin your revision session.</p>
            <Button asChild className="w-full bg-[#8B5CF6]">
              <Link href="/study-materials">Go to Library</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-slate-50 overflow-hidden">
      {/* TOOLBAR */}
      <div className="flex-shrink-0 bg-white border-b px-6 py-3 flex items-center justify-between shadow-sm z-20">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="font-bold">
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div className="h-6 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-black tracking-tight uppercase">
              Page {currentPage} / {totalPages}
            </span>
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border">
            {COLORS.map(c => (
              <button 
                key={c.value} 
                onClick={() => setActiveColor(c.value)}
                className={cn(
                  "w-6 h-6 rounded-md transition-all",
                  activeColor === c.value ? "ring-2 ring-primary ring-offset-2 scale-110" : "hover:scale-105"
                )}
                style={{ backgroundColor: c.value }}
                title={c.name}
              />
            ))}
          </div>
          <Button onClick={handleHighlight} className="bg-amber-500 hover:bg-amber-600 font-black uppercase text-[10px] tracking-widest h-10 px-6 rounded-xl shadow-lg shadow-amber-200">
            <Highlighter className="h-4 w-4 mr-2" /> Highlight Selected
          </Button>
          {isSaving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* MAIN VIEWER */}
        <div className="flex-1 overflow-auto p-8 custom-scrollbar bg-slate-200/50" ref={containerRef}>
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : (
            <div className="mx-auto relative shadow-2xl bg-white rounded-sm w-fit" id="pdf-render-container">
              <canvas ref={canvasRef} id="pdf-canvas" />
              <div ref={textLayerRef} className="absolute inset-0 z-10 select-text" />
              <div ref={highlightLayerRef} className="absolute inset-0 z-0 pointer-events-none mix-blend-multiply" />
            </div>
          )}
        </div>

        {/* SIDEBAR */}
        <div className="w-80 bg-white border-l flex flex-col shadow-soft z-10">
          <Tabs defaultValue="highlights" className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b">
              <TabsList className="w-full h-12 bg-slate-100 p-1.5 rounded-xl">
                <TabsTrigger value="highlights" className="flex-1 font-black uppercase tracking-widest text-[10px]">Saved</TabsTrigger>
                <TabsTrigger value="info" className="flex-1 font-black uppercase tracking-widest text-[10px]">Guide</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="highlights" className="flex-1 flex flex-col overflow-hidden m-0">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {highlights.length === 0 ? (
                    <div className="text-center py-12 px-6">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-slate-200">
                        <Highlighter className="h-6 w-6 text-slate-300" />
                      </div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">No highlights yet. Start marking text to build your revision list!</p>
                    </div>
                  ) : (
                    highlights.map((h, i) => (
                      <div key={i} className="group relative p-4 rounded-2xl bg-slate-50 border border-slate-100 transition-all hover:bg-white hover:shadow-lg hover:border-primary/20">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest h-4 bg-white">Page {h.page}</Badge>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => deleteHighlight(i)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm font-medium text-slate-700 leading-relaxed italic border-l-4 pl-3" style={{ borderLeftColor: h.color }}>
                          "{h.text}"
                        </p>
                        <p className="text-[8px] text-muted-foreground mt-3 font-bold uppercase tracking-widest">Added {new Date(h.timestamp).toLocaleDateString()}</p>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
              {highlights.length > 0 && (
                <div className="p-4 border-t bg-slate-50/50">
                  <Button className="w-full font-black uppercase text-[10px] tracking-widest h-12 bg-primary shadow-xl" onClick={() => window.print()}>
                    <Download className="h-4 w-4 mr-2" /> Export Revision Notes
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="info" className="flex-1 p-6 space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" /> Professional Reader
                </h4>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Use your mouse to select any text within the document. Click the highlight button to save it forever.</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                <AlertCircle className="h-4 w-4 text-amber-600 mb-2" />
                <p className="text-[10px] text-amber-800 font-bold leading-normal">Your highlights are synced to your account. Access them from any device during revision sessions.</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default function RevisionsPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>}>
      <RevisionsContent />
    </Suspense>
  );
}
