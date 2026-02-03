
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { X, ChevronLeft, Volume2, VolumeX, Mic, MicOff, Loader2, Sparkles, Heart, MessageSquare } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Vidhyaly Mitra - The 3D Interactive Voice Assistant
 * Specialized for emotional support and academic guidance for NEET students.
 */

export default function TutorAssistantPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const [isStarted, setIsStarted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hey buddy, take a deep breath. You're doing better than you think. I'm here to listen or help with any NEET topic." }
  ]);
  const [isMuted, setIsMuted] = useState(false);

  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: scrollContainer.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [messages, isProcessing]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const speakResponse = useCallback((text: string) => {
    if (!text || isMuted) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [isMuted]);

  const handleMitraRequest = useCallback(async (question: string) => {
    if (!user) return;
    
    // Add user message to state
    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setIsProcessing(true);
    
    try {
      const result = await askAITutor({
        userId: user.uid,
        question: `[Mitra Mode Active: Be a supportive best friend for a NEET student. Answer this query with warmth and empathy]: ${question}`,
        history: [], // History can be integrated if flow supports it
      });
      
      setMessages(prev => [...prev, { role: 'assistant', content: result.answer }]);
      speakResponse(result.answer);
    } catch (e) {
      console.error("Mitra Logic Error:", e);
      const errorMsg = "I'm so sorry, I got a bit lost there. Can you say that again, buddy?";
      setMessages(prev => [...prev, { role: 'assistant', content: errorMsg }]);
      speakResponse(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [user, speakResponse]);

  const toggleVoice = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      toast({ variant: 'destructive', title: 'Unsupported', description: 'Voice recognition not available in this browser.' });
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.lang = 'en-IN';

    recognition.onstart = () => {
      setIsListening(true);
      setIsStarted(true);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleMitraRequest(transcript);
    };

    recognition.start();
  };

  if (isUserLoading) return <div className="h-screen flex items-center justify-center bg-background"><LoadingAnimation /></div>;

  if (!user) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-screen py-16 px-4 text-center bg-background">
        <Heart className="h-12 w-12 text-accent mb-4 animate-pulse" />
        <h2 className="text-2xl font-black text-primary uppercase tracking-tighter">Identity Not Verified</h2>
        <p className="text-muted-foreground mt-2 max-w-xs mx-auto font-medium">Log in to talk to Mitra, your personal NEET study buddy.</p>
        <Button asChild className="mt-8 font-bold h-12 bg-primary px-8 rounded-xl shadow-lg">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-full flex-col lg:flex-row overflow-hidden bg-[#FAFBFD] text-foreground">
      {/* SCOPED MITRA CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        .mitra-grid {
          --perspective: 800px;
          position: absolute;
          inset: 0;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          grid-template-rows: repeat(3, 1fr);
          transform-style: preserve-3d;
          pointer-events: auto;
          z-index: 0;
        }
        .mitra-area { position: relative; z-index: 1; }
        .mitra-grid::after, .mitra-grid::before {
          content: ""; position: absolute; inset: 0; margin: auto; filter: blur(70px); opacity: 0.3; pointer-events: none;
        }
        .mitra-grid::after { width: 600px; height: 380px; background: radial-gradient(#f0d4e9 100%, #ae98c7 0%); transform: translateZ(-100px); }
        .mitra-grid::before { width: 500px; height: 500px; background: radial-gradient(#b0a8d9 100%, #a2a1bf 0%); transform: translateZ(-120px); }

        .mitra-wrap {
          display: flex; align-items: center; justify-items: center; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 9; transform-style: preserve-3d;
        }
        .mitra-card {
          transform-style: preserve-3d; transition: all 0.6s ease; width: 320px; height: 380px; border-radius: 30px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 20px 60px rgba(0, 0, 60, 0.15), inset 0 0 10px rgba(255, 255, 255, 0.5); padding-bottom: 80px; position: relative; overflow: hidden;
        }
        .mitra-card::before {
          content: ""; position: absolute; inset: 1px; border-radius: inherit; z-index: -1; background: rgba(255, 255, 255, 0.6); backdrop-filter: blur(10px);
        }
        .mitra-outline { position: absolute; inset: 0; border-radius: 30px; overflow: hidden; transform-style: preserve-3d; pointer-events: none; }
        .mitra-outline::before {
          content: ""; position: absolute; inset: 0; width: 400px; height: 600px; margin: auto; background: linear-gradient(to right, transparent 0%, #8B5CF6 50%, transparent 100%); animation: mitra-rotate 4s linear infinite; transform: translateZ(10px); opacity: 0.2;
        }
        @keyframes mitra-rotate { from { transform: rotate(0); } to { transform: rotate(360deg); } }

        .mitra-circle-1 {
          width: 220px; height: 220px; border-radius: 50%; position: absolute; box-shadow: inset 0 0 3px 0 white, 20px 20px 70px -5px rgba(139, 92, 246, 0.2), -50px -50px 70px 20px rgba(255, 255, 255, 0.8); background: rgba(139, 92, 246, 0.05); display: flex; align-items: center; justify-content: center; animation: mitra-float 4s ease-in-out infinite; transform-style: preserve-3d; z-index: 1;
        }
        @keyframes mitra-float { 0%, 100% { transform: translateY(0) scale(0.98); } 50% { transform: translateY(-10px) scale(1.02); } }

        .mitra-lines { animation: mitra-spin 30s linear infinite; }
        @keyframes mitra-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
        .mitra-lines svg { stroke: #8B5CF6; stroke-width: 2px; opacity: 0.4; }

        .mitra-circle-2 {
          width: 120px; height: 120px; border-radius: 50%; position: absolute; background: white; z-index: 2; box-shadow: 0 0 20px rgba(139, 92, 246, 0.2);
        }
        .mitra-icon-box { transform: translateZ(50px); z-index: 3; position: absolute; display: flex; align-items: center; justify-content: center; }
        
        .mitra-footer-status {
          position: absolute; bottom: 20px; left: 20px; right: 20px; padding: 15px; border-radius: 20px; background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(5px); border: 1px solid rgba(139, 92, 246, 0.1); transform: translateZ(20px); text-align: center;
        }
        .mitra-footer-status p { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; line-height: 1.4; }
        .mitra-footer-status .active { color: #8B5CF6; }

        /* Interactive Perspective Mapping */
        .mitra-area:nth-child(1):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(-10deg); }
        .mitra-area:nth-child(2):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(-5deg); }
        .mitra-area:nth-child(3):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(0deg); }
        .mitra-area:nth-child(4):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(5deg); }
        .mitra-area:nth-child(5):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(10deg); }
        .mitra-area:nth-child(8):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(0deg) rotateY(0deg) scale(1.02); }
      ` }} />

      {/* LEFT: Interaction Area */}
      <div className="relative flex-1 flex flex-col items-center justify-center p-8">
        <div className="absolute top-24 left-8 z-50">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="font-bold text-slate-500 hover:text-primary transition-colors">
            <ChevronLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
        </div>

        <div className="mitra-grid">
          {[...Array(15)].map((_, i) => <div key={i} className="mitra-area" />)}
          
          <div className="mitra-wrap">
            <div className="mitra-card">
              <div className="mitra-outline" />
              
              <div className="mitra-circle-1">
                <div className="mitra-lines">
                  <svg width="220" height="220" viewBox="0 0 463 462" fill="none">
                    {[...Array(20)].map((_, i) => (
                      <path key={i} d="M231.5 97V5" stroke="currentColor" strokeLinecap="round" style={{ transform: `rotate(${i * 18}deg)`, transformOrigin: '231.5px 231px' }} />
                    ))}
                  </svg>
                </div>
              </div>

              <div className="mitra-circle-2" />

              <div className="mitra-icon-box">
                <button 
                  onClick={toggleVoice}
                  className={cn(
                    "relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl",
                    isListening ? "bg-accent scale-110 shadow-accent/40" : "bg-primary hover:scale-105"
                  )}
                >
                  {isListening ? (
                    <div className="absolute inset-0 rounded-full border-4 border-white/30 animate-ping" />
                  ) : null}
                  {isProcessing ? (
                    <Loader2 className="h-8 w-8 text-white animate-spin" />
                  ) : isListening ? (
                    <Mic className="h-8 w-8 text-white" />
                  ) : (
                    <MicOff className="h-8 w-8 text-white/70" />
                  )}
                </button>
              </div>

              <div className="mitra-footer-status">
                <p className={cn(isListening && "active animate-pulse")}>
                  {isProcessing ? "Mitra is thinking..." : 
                   isListening ? "I'm listening, friend..." : 
                   isSpeaking ? "Mitra is speaking..." : 
                   "Tap to start talking to Mitra"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-96 text-center max-w-lg">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent font-black text-[10px] uppercase tracking-widest mb-6">
            <Sparkles className="h-3.5 w-3.5" /> Study Mitra Active
          </div>
          
          <h1 className="text-4xl font-black text-primary tracking-tighter uppercase mb-4">
            Vidhyaly <span className="text-gradient">Mitra</span>
          </h1>

          <div className="flex items-center justify-center gap-4 mt-4">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition-all"
            >
              {isMuted ? <VolumeX className="h-5 w-5 text-slate-400" /> : <Volume2 className="h-5 w-5 text-primary" />}
            </button>
            
            <div className="flex gap-2">
              {[1, 2, 3].map(i => (
                <div key={i} className={cn("w-1 h-1 rounded-full", isSpeaking ? "bg-accent animate-bounce" : "bg-slate-300")} style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: Conversation Panel */}
      <div className="w-full lg:w-[400px] border-l bg-white/60 backdrop-blur-xl flex flex-col z-50">
        <div className="p-6 border-b flex items-center justify-between bg-white/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/5 rounded-lg">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-tight">Conversation</h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Live Support Stream</p>
            </div>
          </div>
          <Heart className="h-4 w-4 text-accent fill-accent animate-pulse" />
        </div>

        <ScrollArea className="flex-1 p-6" ref={scrollRef}>
          <div className="space-y-6">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={cn(
                  "flex flex-col max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-500",
                  msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                )}
              >
                <div 
                  className={cn(
                    "p-4 rounded-2xl text-sm font-bold leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-primary text-white rounded-tr-none" 
                      : "bg-white border border-slate-100 text-slate-700 rounded-tl-none"
                  )}
                >
                  {msg.content}
                </div>
                <span className="text-[8px] font-black uppercase text-slate-400 mt-1.5 tracking-widest">
                  {msg.role === 'user' ? 'You' : 'Mitra'}
                </span>
              </div>
            ))}
            {isProcessing && (
              <div className="mr-auto items-start animate-pulse">
                <div className="p-4 bg-slate-50 border border-dashed rounded-2xl rounded-tl-none">
                  <div className="flex gap-1.5">
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-6 border-t bg-slate-50/50">
          <p className="text-[9px] font-bold text-slate-400 text-center uppercase tracking-widest leading-normal">
            Your conversation is private. Mitra is optimized for India's NEET context.
          </p>
        </div>
      </div>
    </div>
  );
}
