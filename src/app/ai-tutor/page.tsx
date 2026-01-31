'use client';

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { type AITutorInput } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Loader2, Send, Mic, Square, Volume2, ShieldCheck, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase/auth/use-user';
import { useToast } from '@/hooks/use-toast';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import ChatMessage from '@/components/ai/chat-message';
import { Badge } from '@/components/ui/badge';

interface Message {
  role: 'user' | 'model';
  content: string;
  mindmap?: string;
}

export default function AiTutorPage() {
  const { user, isUserLoading } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiConfig, setAiConfig] = useState<{ exists: boolean; preferredModel: string } | null>(null);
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

  // AUTO-SCROLL FIX: Specifically target the inner viewport of Radix ScrollArea
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: scrollContainer.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [messages, isLoading]);

  const handleSendMessage = useCallback(async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || !user) return;
    
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
    }

    const userMessage: Message = { role: 'user', content: trimmedInput };
    const currentHistory = messages.map(({ mindmap, ...rest}) => rest); 
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await askAITutor({
        userId: user.uid,
        question: trimmedInput,
        history: currentHistory,
      });
      
      const modelMessage: Message = { role: 'model', content: result.answer, mindmap: result.mindmap };
      setMessages(prev => [...prev, modelMessage]);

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
    <div className="container mx-auto max-w-5xl h-[calc(100vh-100px)] py-4 px-4 flex flex-col overflow-hidden">
      <Card className="flex-1 flex flex-col shadow-soft overflow-hidden min-h-0 border-none sm:border">
        <CardHeader className="text-center border-b flex-shrink-0 py-4">
          <CardTitle className="text-xl font-bold flex items-center justify-center gap-2">
            <Bot className="text-accent h-6 w-6" />
            QuizletPro AI Tutor
          </CardTitle>
          <CardDescription className="flex flex-col items-center gap-1">
            <span className="text-xs">Ask me anything about your NEET prep!</span>
            {aiConfig && (
              <Badge variant="outline" className="text-[9px] py-0 h-4 border-primary/20 bg-primary/5">
                {aiConfig.exists ? <ShieldCheck className="h-2.5 w-2.5 mr-1 text-green-600" /> : <Globe className="h-2.5 w-2.5 mr-1" />}
                Workspace: {aiConfig.exists ? 'Personal' : 'System Default'}
              </Badge>
            )}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="flex-1 min-h-0 p-0 flex flex-col bg-background/30 overflow-hidden">
          <ScrollArea className="flex-1" ref={scrollAreaRef}>
            <div className="space-y-6 p-4 md:p-8 max-w-4xl mx-auto">
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground py-12 animate-fade-in-up">
                  <div className="generating-loader-wrapper">
                    <div className="generating-loader-ring"></div>
                    <span className="generating-loader-letter" style={{ animationDelay: '0s' }}>G</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.1s' }}>e</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.2s' }}>n</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.3s' }}>e</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.4s' }}>r</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.5s' }}>a</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.6s' }}>t</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.7s' }}>i</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.8s' }}>n</span>
                    <span className="generating-loader-letter" style={{ animationDelay: '0.9s' }}>g</span>
                  </div>
                  <h3 className="text-lg font-bold text-primary mb-2">Your Personal Study Guide</h3>
                  <p className="max-w-xs mx-auto text-sm">Ask a question about Biology, Physics, or Chemistry to begin your journey.</p>
                </div>
              )}
              {messages.map((message, index) => (
                <ChatMessage
                    key={index}
                    message={message}
                    avatarIcon="👩‍🏫"
                    userInitials={userInitials}
                    onSpeak={(text) => {
                        const ut = new SpeechSynthesisUtterance(text);
                        window.speechSynthesis.speak(ut);
                    }}
                />
              ))}
              {isLoading && (
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xl">👩‍🏫</div>
                    <div className="p-3 rounded-lg bg-secondary/50">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t flex-shrink-0 bg-background/80 backdrop-blur-sm">
            <div className="flex items-end gap-2 max-w-4xl mx-auto">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your doubt here (e.g. Explain photosynthesis)..."
                className="flex-1 min-h-[44px] max-h-[150px] resize-none bg-secondary/30 border-none focus-visible:ring-1"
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
                  className="rounded-full h-10 w-10 shrink-0"
                >
                  {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button 
                  onClick={handleSendMessage} 
                  disabled={isLoading || !input.trim()}
                  size="icon"
                  className="rounded-full h-10 w-10 shrink-0 bg-primary"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <p className="text-[10px] text-center text-muted-foreground mt-3">
              Press Enter to send. Shift + Enter for new line. AI can make mistakes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
