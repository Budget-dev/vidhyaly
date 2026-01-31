'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { type AITutorInput, type MindmapData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Loader2, Send, Mic, Square, ShieldCheck, Globe, BrainCircuit, Sparkles } from 'lucide-react';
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
      <div className="w-full lg:w-[40%] flex flex-col border-r bg-secondary/10 overflow-hidden">
        <div className="p-4 border-b bg-background/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Bot className="h-5 w-5 text-accent" />
              AI Tutor Chat
            </h2>
            {aiConfig && (
              <Badge variant="outline" className="text-[9px] h-5 border-primary/20 bg-primary/5">
                {aiConfig.exists ? <ShieldCheck className="h-3 w-3 mr-1 text-green-600" /> : <Globe className="h-3 w-3 mr-1" />}
                {aiConfig.exists ? 'Personal' : 'System Default'}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">Ask questions about NEET Biology, Physics, or Chemistry.</p>
        </div>

        <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
          <div className="space-y-6 py-6">
            {messages.length === 0 && (
              <div className="text-center py-12 px-6">
                <div className="flex justify-center mb-4">
                  <div className="p-4 rounded-full bg-accent/10">
                    <Sparkles className="h-8 w-8 text-accent animate-pulse" />
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2">Welcome to QuizletPro AI</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Type a concept you're struggling with, and I'll break it down with a structured mindmap.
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
                  <section className="dots-container scale-75">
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
                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-secondary hover:bg-accent hover:text-accent-foreground text-[10px] font-bold transition-all border border-border"
              >
                {topic.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-end gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 min-h-[44px] max-h-[150px] resize-none bg-secondary/30 focus-visible:ring-accent"
              rows={1}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !isLoading && (e.preventDefault(), handleSendMessage())}
              disabled={isLoading}
            />
            <div className="flex gap-2 pb-1">
              <Button 
                onClick={handleToggleListening} 
                variant={isListening ? "destructive" : "secondary"} 
                size="icon" 
                disabled={isLoading}
                className="rounded-xl h-10 w-10"
              >
                {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button 
                onClick={() => handleSendMessage()} 
                disabled={isLoading || !input.trim()}
                size="icon"
                className="rounded-xl h-10 w-10 bg-accent hover:bg-accent/90"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Main Mindmap Visualization (60% width) */}
      <div className="hidden lg:flex flex-1 flex-col bg-slate-950 text-white overflow-hidden">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <BrainCircuit className="h-7 w-7 text-accent" />
              Concept Mindmap
            </h2>
            <div className="mt-2">
              <Badge className="bg-accent text-white px-3 py-1 rounded-full font-bold">
                {currentMindmap?.central || "Waiting for concept..."}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 to-slate-950 p-10">
          {!currentMindmap ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
              <BrainCircuit size={80} strokeWidth={1} className="mb-4" />
              <p className="text-xl font-bold uppercase tracking-widest">Knowledge Engine Ready</p>
              <p className="text-sm">Start a conversation to visualize concepts</p>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-95 duration-700">
              {/* Central Node */}
              <div className="flex justify-center mb-16">
                <div className="px-10 py-6 bg-accent rounded-2xl text-2xl font-black shadow-[0_0_40px_rgba(139,92,246,0.4)] border-2 border-white/20 text-center">
                  {currentMindmap.central}
                </div>
              </div>

              {/* Branches Container */}
              <div className="flex justify-center gap-8 flex-wrap">
                {currentMindmap.branches.map((branch, idx) => (
                  <div key={idx} className="flex-1 min-w-[300px] max-w-[400px] animate-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${idx * 150}ms` }}>
                    <div className="relative mb-6">
                      {/* Vertical line connector from central */}
                      <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-0.5 h-16 bg-gradient-to-b from-accent/50 to-primary" />
                      
                      <div className="bg-primary text-primary-foreground p-5 rounded-xl text-lg font-bold text-center border-2 border-primary-foreground/10 shadow-lg">
                        {branch.title}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {branch.nodes.map((node, nodeIdx) => (
                        <div 
                          key={nodeIdx} 
                          className="bg-slate-800/50 p-4 rounded-lg text-sm text-slate-200 border border-white/10 text-center hover:bg-slate-800 hover:scale-105 transition-all cursor-default"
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
