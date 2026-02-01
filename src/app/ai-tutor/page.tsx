'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { type AITutorInput, type MindmapData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Loader2, Send, Mic, Square, ShieldCheck, Globe, BrainCircuit, Zap, ChevronRight, Layers, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase/auth/use-user';
import { useToast } from '@/hooks/use-toast';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import ChatMessage from '@/components/ai/chat-message';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Message {
  role: 'user' | 'model';
  content: string;
  mindmapData?: MindmapData;
}

const QUICK_TOPICS = [
  { id: 'photosynthesis', label: 'Photosynthesis', query: 'Explain photosynthesis' },
  { id: 'cell', label: 'Cell Structure', query: 'Explain cell structure and organelles' },
  { id: 'newton', label: 'Newton\'s Laws', query: 'Explain Newton\'s three laws of motion' },
  { id: 'thermo', label: 'Thermodynamics', query: 'Explain basic laws of thermodynamics' },
  { id: 'organic', label: 'Organic Chemistry', query: 'Explain basic principles of organic chemistry' },
];

export default function AiTutorPage() {
  const { user, isUserLoading } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiConfig, setAiConfig] = useState<{ exists: boolean; preferredModel: string } | null>(null);
  const [currentMindmap, setCurrentMindmap] = useState<MindmapData | null>(null);
  
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Critical Cleanup: Stop all audio when leaving
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (user) {
      getUserAIConfig(user.uid).then(config => setAiConfig(config as any));
    }
  }, [user]);

  const userInitials = useMemo(() => {
    if (!user?.displayName) return 'U';
    return user.displayName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }, [user?.displayName]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: scrollContainer.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [messages, isLoading]);

  const handleSendMessage = useCallback(async (customInput?: string) => {
    const textToSend = customInput || input;
    const trimmedInput = textToSend.trim();
    if (!trimmedInput || !user) return;
    
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
    }

    const userMessage: Message = { role: 'user', content: trimmedInput };
    const currentHistory = messages.map(({ mindmapData, ...rest}) => rest); 
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await askAITutor({
        userId: user.uid,
        question: trimmedInput,
        history: currentHistory,
      });
      
      const modelMessage: Message = { 
        role: 'model', 
        content: result.answer, 
        mindmapData: result.mindmapData 
      };
      
      setMessages(prev => [...prev, modelMessage]);
      if (result.mindmapData) {
        setCurrentMindmap(result.mindmapData);
      }

    } catch (error: any) {
      const errorMessage: Message = { role: 'model', content: error.message || 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isListening, messages, user]);
  
  const handleToggleListening = useCallback(() => {
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
        return;
    }
    
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
        toast({ variant: "destructive", title: "Unsupported", description: "Your browser does not support voice recognition." });
        return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => { setIsListening(false); recognitionRef.current = null; };
    recognition.onerror = (event: any) => {
        setIsListening(false);
        toast({ variant: "destructive", title: "Voice Error", description: `Recognition failed: ${event.error}` });
    };
    
    recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev ? `${prev.trim()} ${transcript}` : transcript);
    };
    
    recognition.start();
  }, [isListening, toast]);

  if (isUserLoading) return <div className="h-screen flex items-center justify-center"><LoadingAnimation /></div>;

  return (
    <div className="fixed inset-0 top-16 flex flex-col lg:flex-row w-full bg-background overflow-hidden border-t z-0">
      
      {/* LEFT PANEL: Chat (Independent Scroll) */}
      <div className="w-full lg:w-[40%] flex flex-col border-r bg-slate-50/50 overflow-hidden relative h-full">
        {/* Fixed Chat Header */}
        <div className="flex-shrink-0 py-4 px-6 border-b bg-white/80 backdrop-blur-md flex items-center justify-between min-h-[80px] z-20">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xs font-black tracking-tight uppercase text-slate-900">
                Vidhyaly AI Tutor
              </h2>
              {aiConfig && (
                <Badge variant="outline" className="text-[9px] h-5 border-slate-200 bg-white px-2">
                  {aiConfig.exists ? <ShieldCheck className="h-2.5 w-2.5 mr-1 text-green-600" /> : <Globe className="h-2.5 w-2.5 mr-1" />}
                  {aiConfig.exists ? 'Workspace' : 'Standard'}
                </Badge>
              )}
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">Active Mastery Protocol</p>
          </div>
          <Button variant="ghost" size="sm" asChild className="hover:bg-red-50 hover:text-red-600 font-bold text-[10px] uppercase">
            <Link href="/"><LogOut className="h-3 w-3 mr-2" /> Exit</Link>
          </Button>
        </div>

        {/* Scrollable Message List */}
        <ScrollArea className="flex-1 px-4 z-10" ref={scrollAreaRef}>
          <div className="space-y-6 py-6 min-h-full flex flex-col">
            {messages.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-6">
                <div className="flex justify-center mb-12 h-24">
                  <section className="dots-container">
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                  </section>
                </div>
                <h3 className="font-black text-lg mb-2 text-slate-900 uppercase tracking-tighter">Conquer NEET Concepts</h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed font-medium">
                  Type a concept you're struggling with. I'll provide a conversational breakdown and a visual map.
                </p>
              </div>
            )}
            
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
                avatarIcon="👨‍🔬"
                userInitials={userInitials}
                onSpeak={(text) => {
                  window.speechSynthesis.cancel(); // Stop overlap
                  const ut = new SpeechSynthesisUtterance(text);
                  window.speechSynthesis.speak(ut);
                }}
              />
            ))}
            
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xl shadow-md">👨‍🔬</div>
                <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
                  <section className="dots-container scale-50">
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                    <div className="dot" />
                  </section>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Sticky Input Engine */}
        <div className="flex-shrink-0 p-4 bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-20">
          <div className="flex gap-2 overflow-x-auto pb-3 mb-2 no-scrollbar">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => handleSendMessage(topic.query)}
                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-slate-50 hover:bg-[#8B5CF6] hover:text-white text-[10px] font-black uppercase tracking-tight transition-all border border-slate-200 shadow-sm active:scale-95"
              >
                {topic.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-end gap-2 pb-[safe-area-inset-bottom]">
            <div className="flex-1 relative">
                <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a NEET question..."
                className="w-full min-h-[44px] max-h-[120px] resize-none bg-slate-50 focus-visible:ring-[#8B5CF6] text-sm py-3 px-4 rounded-xl border-2 border-slate-100 shadow-inner"
                rows={1}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !isLoading && (e.preventDefault(), handleSendMessage())}
                disabled={isLoading}
                />
            </div>
            <div className="flex gap-2 pb-1">
              <Button 
                onClick={handleToggleListening} 
                variant={isListening ? "destructive" : "outline"} 
                size="icon" 
                disabled={isLoading}
                className="rounded-xl h-11 w-11 border-2 border-slate-100 shadow-sm"
              >
                {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button 
                onClick={() => handleSendMessage()} 
                disabled={isLoading || !input.trim()}
                size="icon"
                className="rounded-xl h-11 w-11 bg-[#8B5CF6] hover:bg-[#7C3AED] shadow-xl transition-all active:scale-95"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Mindmap (Independent Scroll) - Hidden on Mobile */}
      <div className="hidden lg:flex flex-1 flex-col bg-slate-50 overflow-hidden relative h-full">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:24px_24px] z-0" />
        
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-[#8B5CF6]/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-[#06B6D4]/5 rounded-full blur-[100px] pointer-events-none" />

        {/* Fixed Mindmap Header */}
        <div className="flex-shrink-0 py-4 px-6 border-b border-slate-200 flex items-center justify-between relative z-20 bg-white/60 backdrop-blur-lg min-h-[80px]">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-[#8B5CF6]/10 rounded-xl border border-[#8B5CF6]/20 shadow-sm">
                <BrainCircuit className="h-5 w-5 text-[#8B5CF6]" />
            </div>
            <div>
                <h2 className="text-sm font-black tracking-tighter uppercase text-slate-900">Concept Visualization</h2>
                <div className="flex items-center gap-2 mt-0.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Real-time Map Ready</span>
                </div>
            </div>
          </div>
          {currentMindmap && (
              <Badge className="bg-[#8B5CF6] text-white px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-wider shadow-lg shadow-[#8B5CF6]/20 border-2 border-white/20">
                <Layers className="h-3 w-3 mr-1.5" /> {currentMindmap.central}
              </Badge>
          )}
        </div>

        {/* Scrollable Mindmap Canvas */}
        <div className="flex-1 overflow-auto p-10 relative z-10 custom-scrollbar">
          {!currentMindmap ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-[#8B5CF6] blur-3xl opacity-20" />
                <BrainCircuit size={80} strokeWidth={1} className="relative text-slate-400" />
              </div>
              <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-500">Visualization Standby</p>
              <p className="text-[10px] mt-2 font-bold text-slate-400 uppercase">Initiate conversation to generate concept map</p>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-95 duration-700 max-w-5xl mx-auto">
              {/* Central Node */}
              <div className="flex justify-center mb-24 relative">
                <div className="relative group">
                    <div className="absolute inset-0 bg-[#8B5CF6] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
                    <div className="relative px-10 py-6 bg-[#8B5CF6] rounded-2xl text-xl font-black shadow-2xl border-4 border-white text-white text-center min-w-[260px] uppercase tracking-tight transform group-hover:scale-105 transition-transform duration-500">
                        {currentMindmap.central}
                        <Zap className="absolute -top-3 -right-3 h-8 w-8 text-white bg-[#06B6D4] p-1.5 rounded-full border-4 border-white shadow-lg" />
                    </div>
                </div>
              </div>

              {/* Branches Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-12 items-start pb-20">
                {currentMindmap.branches.map((branch, idx) => (
                  <div key={idx} className="relative animate-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${idx * 100}ms` }}>
                    <div className="relative mb-6">
                      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-1 h-24 bg-gradient-to-b from-[#8B5CF6]/30 to-[#1E40AF]/20" />
                      
                      <div className="bg-[#1E40AF] text-white p-4 rounded-xl text-sm font-black text-center border-4 border-white shadow-xl uppercase tracking-tight">
                        {branch.title}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {branch.nodes.map((node, nodeIdx) => (
                        <div 
                          key={nodeIdx} 
                          className="bg-white p-3.5 rounded-xl text-[11px] text-slate-700 border-2 border-slate-100 text-center shadow-sm hover:shadow-md hover:border-[#06B6D4]/30 hover:bg-slate-50 hover:scale-[1.03] transition-all cursor-default font-bold leading-tight"
                        >
                          {node}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
