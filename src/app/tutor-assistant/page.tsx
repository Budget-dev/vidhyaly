
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { X, ChevronLeft, Volume2, VolumeX, Mic, MicOff, Loader2, Sparkles, Heart } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import { cn } from '@/lib/utils';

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
  const [lastAnswer, setLastAnswer] = useState('');
  const [isMuted, setIsMuted] = useState(false);

  const recognitionRef = useRef<any>(null);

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
    // Persona tweaking: Calm and slightly slower for reassurance
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [isMuted]);

  const handleMitraRequest = useCallback(async (question: string) => {
    if (!user) return;
    setIsProcessing(true);
    setLastAnswer('');
    
    try {
      // Priming the persona via the input if history is empty
      const result = await askAITutor({
        userId: user.uid,
        question: `[Mitra Mode Active: Be a supportive best friend for a NEET student. Answer this query with warmth and empathy]: ${question}`,
        history: [],
      });
      
      setLastAnswer(result.answer);
      speakResponse(result.answer);
    } catch (e) {
      console.error("Mitra Logic Error:", e);
      setLastAnswer("I'm so sorry, I got a bit lost there. Can you say that again, buddy?");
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
    recognition.lang = 'en-IN'; // Optimized for Indian English context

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
    <div className="relative flex h-screen flex-col items-center justify-center overflow-hidden bg-[#FAFBFD] text-foreground p-4">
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
        
        .mitra-footer {
          position: absolute; bottom: 20px; left: 20px; right: 20px; padding: 15px; border-radius: 20px; background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(5px); border: 1px solid rgba(139, 92, 246, 0.1); transform: translateZ(20px); text-align: center;
        }
        .mitra-footer p { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; line-height: 1.4; }
        .mitra-footer .active { color: #8B5CF6; }

        /* Interactive Perspective Mapping */
        .mitra-area:nth-child(1):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(-10deg); }
        .mitra-area:nth-child(2):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(-5deg); }
        .mitra-area:nth-child(3):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(0deg); }
        .mitra-area:nth-child(4):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(5deg); }
        .mitra-area:nth-child(5):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(10deg); }
        /* Add row 2 and 3 mapping... */
        .mitra-area:nth-child(8):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(0deg) rotateY(0deg) scale(1.02); }
      ` }} />

      <div className="absolute top-8 left-8 z-50">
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

            <div className="mitra-footer">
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

      <div className="relative z-10 mt-96 text-center max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent font-black text-[10px] uppercase tracking-widest mb-6">
          <Sparkles className="h-3.5 w-3.5" /> Study Mitra Active
        </div>
        
        <h1 className="text-4xl font-black text-primary tracking-tighter uppercase mb-4">
          Vidhyaly <span className="text-gradient">Mitra</span>
        </h1>
        
        <div className="h-20 flex items-center justify-center">
          <p className="text-lg font-bold text-slate-600 leading-tight transition-all">
            {lastAnswer ? `"${lastAnswer.substring(0, 120)}..."` : 
             "\"Hey buddy, take a deep breath. You're doing better than you think.\""}
          </p>
        </div>

        <div className="flex items-center justify-center gap-4 mt-8">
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

      {/* Floating Reassurance Bubbles */}
      <div className="absolute bottom-12 right-12 hidden lg:block opacity-40">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-soft max-w-[200px]">
          <p className="text-[10px] font-bold text-slate-400 leading-normal italic">
            "Mitra knows that one mock test doesn't define you. Your hard work does."
          </p>
        </div>
      </div>
    </div>
  );
}
