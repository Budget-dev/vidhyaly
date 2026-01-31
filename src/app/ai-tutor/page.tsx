'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { type AITutorInput, type MindmapData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Loader2, Send, Mic, Square, ShieldCheck, Globe, BrainCircuit, Sparkles, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase/auth/use-user';
import { useToast } from '@/hooks/use-toast';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import ChatMessage from '@/components/ai/chat-message';
import { Badge } from '@/components/ui/badge';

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
    <div className="flex flex-col lg:flex-row h-screen w-full bg-background overflow-hidden pt-16">
      
      {/* LEFT PANEL: Chat (40% width) */}
      <div className="w-full lg:w-[40%] flex flex-col border-r bg-secondary/5 overflow-hidden">
        <div className="p-4 border-b bg-background/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-black flex items-center gap-2 tracking-tight uppercase">
              <Bot className="h-4 w-4 text-[#8B5CF6]" />
              AI Study Assistant
            </h2>
            {aiConfig && (
              <Badge variant="outline" className="text-[9px] h-5 border-primary/10 bg-secondary/50 px-2">
                {aiConfig.exists ? <ShieldCheck className="h-2.5 w-2.5 mr-1 text-green-600" /> : <Globe className="h-2.5 w-2.5 mr-1" />}
                {aiConfig.exists ? 'Workspace' : 'Standard'}
              </Badge>
            )}
          </div>
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">NEET Excellence Protocol Active</p>
        </div>

        <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
          <div className="space-y-6 py-6">
            {messages.length === 0 && (
              <div className="text-center py-12 px-6">
                <div className="flex justify-center mb-4">
                  <div className="p-4 rounded-3xl bg-[#8B5CF6]/5 border border-[#8B5CF6]/10">
                    <Sparkles className="h-8 w-8 text-[#8B5CF6] animate-pulse" />
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2">Master NEET Concepts</h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
                  Type a concept you're struggling with. I'll explain it and generate a visual map on the right.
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
                  const ut = new SpeechSynthesisUtterance(text);
                  window.speechSynthesis.speak(ut);
                }}
              />
            ))}
            
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xl">👨‍🔬</div>
                <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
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

        {/* Quick Actions & Input */}
        <div className="p-4 bg-background border-t">
          <div className="flex gap-2 overflow-x-auto pb-3 mb-2 no-scrollbar">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => handleSendMessage(topic.query)}
                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground text-[10px] font-bold transition-all border border-border"
              >
                {topic.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
                <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a NEET question..."
                className="w-full min-h-[44px] max-h-[150px] resize-none bg-secondary/30 focus-visible:ring-[#8B5CF6] text-sm py-3 px-4 rounded-xl border-2"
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
                className="rounded-xl h-11 w-11 border-2"
              >
                {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button 
                onClick={() => handleSendMessage()} 
                disabled={isLoading || !input.trim()}
                size="icon"
                className="rounded-xl h-11 w-11 bg-[#8B5CF6] hover:bg-[#7C3AED] shadow-lg transition-all active:scale-95"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Main Mindmap Visualization (60% width) */}
      <div className="hidden lg:flex flex-1 flex-col bg-[#0A0E1A] text-white overflow-hidden relative">
        {/* Animated Background Gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(139,92,246,0.08)_0%,_transparent_50%)]" />
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

        <div className="p-6 border-b border-white/5 flex items-center justify-between relative z-10 bg-[#0A0E1A]/80 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#8B5CF6]/10 rounded-xl border border-[#8B5CF6]/20">
                <BrainCircuit className="h-6 w-6 text-[#8B5CF6]" />
            </div>
            <div>
                <h2 className="text-lg font-black tracking-tighter uppercase">Concept Matrix</h2>
                <div className="flex items-center gap-2 mt-0.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Real-time Visualization Engine</span>
                </div>
            </div>
          </div>
          {currentMindmap && (
              <Badge className="bg-[#8B5CF6] text-white px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-wider shadow-lg shadow-[#8B5CF6]/20">
                <Zap className="h-3 w-3 mr-1 fill-white" /> {currentMindmap.central}
              </Badge>
          )}
        </div>

        <div className="flex-1 overflow-auto p-10 relative z-10 custom-scrollbar">
          {!currentMindmap ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
              <BrainCircuit size={100} strokeWidth={0.5} className="mb-6 text-[#8B5CF6]" />
              <p className="text-sm font-black uppercase tracking-[0.4em]">Knowledge Engine Standby</p>
              <p className="text-[10px] mt-2 font-medium">Initiate conversation to populate schema</p>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-95 duration-1000 max-w-5xl mx-auto">
              {/* Central Node */}
              <div className="flex justify-center mb-20 relative">
                <div className="relative group">
                    <div className="absolute inset-0 bg-[#8B5CF6] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
                    <div className="relative px-8 py-5 bg-[#8B5CF6] rounded-2xl text-lg font-black shadow-2xl border-2 border-white/10 text-center min-w-[240px] uppercase tracking-tighter">
                    {currentMindmap.central}
                    </div>
                </div>
              </div>

              {/* Branches Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 items-start">
                {currentMindmap.branches.map((branch, idx) => (
                  <div key={idx} className="relative animate-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${idx * 100}ms` }}>
                    <div className="relative mb-4">
                      {/* Vertical line connector from central */}
                      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-0.5 h-20 bg-gradient-to-b from-[#8B5CF6]/40 to-[#1E40AF]" />
                      
                      <div className="bg-[#1E40AF] text-white p-4 rounded-xl text-sm font-black text-center border border-white/5 shadow-xl uppercase tracking-tight">
                        {branch.title}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {branch.nodes.map((node, nodeIdx) => (
                        <div 
                          key={nodeIdx} 
                          className="bg-slate-900/40 p-3 rounded-lg text-xs text-slate-300 border border-white/5 text-center hover:bg-slate-800 hover:text-white hover:border-[#8B5CF6]/30 hover:scale-[1.02] transition-all cursor-default font-medium"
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
