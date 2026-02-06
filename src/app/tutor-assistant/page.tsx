'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
  ChevronLeft, Volume2, VolumeX, Mic, MicOff, 
  Loader2, Smile, MessageSquare, 
  Workflow, CircleDot, 
  CheckCircle2, LayoutList, Zap,
  Pause, Play, RotateCcw
} from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MindmapData } from '@/lib/types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  roadmap?: MindmapData;
}

export default function TutorAssistantPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const [isStarted, setIsStarted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hey buddy, take a deep breath. You're doing better than you think. I'm here to listen or help with any NEET topic." }
  ]);
  const [isMuted, setIsMuted] = useState(false);
  
  const [latestRoadmap, setLatestRoadmap] = useState<MindmapData | null>(null);
  const [activeRoadmapStep, setActiveRoadmapStep] = useState<number>(-1);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(true);

  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Authentication Guard
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: scrollContainer.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [messages, isProcessing]);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const speakResponse = useCallback((text: string, roadmap?: MindmapData) => {
    if (!text || isMuted) return;
    window.speechSynthesis.cancel();
    setIsPaused(false);

    // Clean text for natural TTS output (ignore symbols like #$%!&*)
    const cleanedText = text.replace(/[#$%\!&*()={}\[\]<>|\\\/_\-+*]/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    
    if (roadmap && roadmap.branches.length > 0) {
      const totalChars = cleanedText.length;
      const stepInterval = totalChars / roadmap.branches.length;
      
      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          const currentStep = Math.floor(event.charIndex / stepInterval);
          setActiveRoadmapStep(currentStep);
        }
      };
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  }, [isMuted]);

  const handleToggleAudio = () => {
    if (window.speechSynthesis.speaking) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    }
  };

  const handleReplay = () => {
    const lastMsg = [...messages].reverse().find(m => m.role === 'assistant');
    if (lastMsg) {
      speakResponse(lastMsg.content, lastMsg.roadmap);
    }
  };

  const handleMitraRequest = useCallback(async (question: string) => {
    if (!user) return;
    
    setActiveRoadmapStep(-1);
    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setIsProcessing(true);
    
    try {
      const result = await askAITutor({
        userId: user.uid,
        question: `[Mitra Mode: Support first, then Academics. Provide a logical breakdown for the visual roadmap]: ${question}`,
        history: [], 
      });
      
      const roadmapData = result.mindmapData;
      if (roadmapData) {
        setLatestRoadmap(roadmapData);
        if (!isRoadmapOpen) setIsRoadmapOpen(true);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: result.answer, roadmap: roadmapData }]);
      speakResponse(result.answer, roadmapData);
    } catch (e) {
      console.error("Mitra Logic Error:", e);
      const errorMsg = "I'm so sorry, I got a bit lost there. Can you say that again, buddy?";
      setMessages(prev => [...prev, { role: 'assistant', content: errorMsg }]);
      speakResponse(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [user, speakResponse, isRoadmapOpen]);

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

  if (isUserLoading || !user) return <div className="h-screen flex items-center justify-center bg-background"><LoadingAnimation /></div>;

  return (
    <div className="fixed inset-0 top-16 flex flex-col lg:flex-row w-full bg-[#FAFBFD] overflow-hidden z-0">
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
          content: ""; position: absolute; inset: 0; margin: auto; filter: blur(70px); opacity: 0.2; pointer-events: none;
        }
        .mitra-grid::after { width: 600px; height: 380px; background: radial-gradient(#f0d4e9 100%, #ae98c7 0%); transform: translateZ(-100px); }
        .mitra-grid::before { width: 500px; height: 500px; background: radial-gradient(#b0a8d9 100%, #a2a1bf 0%); transform: translateZ(-120px); }

        .mitra-wrap {
          display: flex; align-items: center; justify-items: center; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 9; transform-style: preserve-3d;
        }
        .mitra-card {
          transform-style: preserve-3d; transition: all 0.6s ease; width: 320px; height: 380px; border-radius: 30px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 20px 60px rgba(0, 0, 60, 0.1), inset 0 0 10px rgba(255, 255, 255, 0.5); padding-bottom: 80px; position: relative; overflow: hidden;
        }
        .mitra-card::before {
          content: ""; position: absolute; inset: 1px; border-radius: inherit; z-index: -1; background: rgba(255, 255, 255, 0.6); backdrop-filter: blur(10px);
        }
        .mitra-outline { position: absolute; inset: 0; border-radius: 30px; overflow: hidden; transform-style: preserve-3d; pointer-events: none; }
        .mitra-outline::before {
          content: ""; position: absolute; inset: 0; width: 400px; height: 600px; margin: auto; background: linear-gradient(to right, transparent 0%, #000 50%, transparent 100%); animation: mitra-rotate 4s linear infinite; transform: translateZ(10px); opacity: 0.1;
        }
        @keyframes mitra-rotate { from { transform: rotate(0); } to { transform: rotate(360deg); } }

        .mitra-circle-1 {
          width: 220px; height: 220px; border-radius: 50%; position: absolute; box-shadow: inset 0 0 3px 0 white, 20px 20px 70px -5px rgba(0, 0, 0, 0.05), -50px -50px 70px 20px rgba(255, 255, 255, 0.8); background: rgba(0, 0, 0, 0.02); display: flex; align-items: center; justify-content: center; animation: mitra-float 4s ease-in-out infinite; transform-style: preserve-3d; z-index: 1;
        }
        @keyframes mitra-float { 0%, 100% { transform: translateY(0) scale(0.98); } 50% { transform: translateY(-10px) scale(1.02); } }

        .mitra-lines { animation: mitra-spin 30s linear infinite; }
        @keyframes mitra-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
        .mitra-lines svg { stroke: #000; stroke-width: 2px; opacity: 0.2; }

        .mitra-circle-2 {
          width: 120px; height: 120px; border-radius: 50%; position: absolute; background: white; z-index: 2; box-shadow: 0 0 20px rgba(0, 0, 0, 0.05);
        }
        .mitra-icon-box { transform: translateZ(50px); z-index: 3; position: absolute; display: flex; align-items: center; justify-content: center; }
        
        .mitra-footer-status {
          position: absolute; bottom: 20px; left: 20px; right: 20px; padding: 15px; border-radius: 20px; background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(5px); border: 1px solid rgba(0, 0, 0, 0.05); transform: translateZ(20px); text-align: center;
        }
        .mitra-footer-status p { font-size: 10px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 1px; line-height: 1.4; }

        .mitra-area:nth-child(1):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(-10deg); }
        .mitra-area:nth-child(2):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(-5deg); }
        .mitra-area:nth-child(3):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(0deg); }
        .mitra-area:nth-child(4):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(5deg); }
        .mitra-area:nth-child(5):hover ~ .mitra-wrap .mitra-card { transform: perspective(800px) rotateX(10deg) rotateY(10deg); }
      ` }} />

      <div className="absolute top-32 left-6 right-6 z-50 flex items-center justify-between pointer-events-none">
        <div className="flex gap-3 pointer-events-auto">
          <Button 
            variant="default" 
            size="sm" 
            onClick={() => router.back()} 
            className="font-black uppercase tracking-widest text-[10px] bg-black hover:bg-slate-800 text-white rounded-xl shadow-lg h-10 px-6"
          >
            <ChevronLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
          {latestRoadmap && (
            <Button 
              variant="default" 
              size="sm" 
              onClick={() => setIsRoadmapOpen(!isRoadmapOpen)}
              className={cn(
                "font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg h-10 px-6 transition-all", 
                isRoadmapOpen ? "bg-black text-white" : "bg-white text-black border-2 border-black"
              )}
            >
              <Workflow className="mr-2 h-4 w-4" /> {isRoadmapOpen ? 'Hide Roadmap' : 'Show Roadmap'}
            </Button>
          )}
        </div>
        
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-slate-100 shadow-sm pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-tighter text-slate-900">MITRA IS ACTIVE</span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        <div className={cn(
          "h-full bg-white/40 backdrop-blur-xl border-r border-slate-200 transition-all duration-500 ease-in-out flex flex-col relative z-20",
          isRoadmapOpen && latestRoadmap ? "w-[320px] translate-x-0" : "w-0 -translate-x-full overflow-hidden"
        )}>
          <div className="p-6 border-b flex items-center gap-3 bg-white/60">
            <LayoutList className="h-5 w-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-widest text-primary">Concept Roadmap</span>
          </div>
          
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-8 relative pb-20">
              <div className="absolute left-[19px] top-10 bottom-10 w-0.5 bg-slate-200" />
              
              {latestRoadmap?.branches.map((branch, idx) => {
                const isActive = idx === activeRoadmapStep && !isPaused;
                const isCompleted = idx < activeRoadmapStep;
                
                return (
                  <div key={idx} className={cn(
                    "relative flex flex-col gap-3 transition-all duration-500",
                    isActive ? "opacity-100 scale-100" : isCompleted ? "opacity-60 scale-95" : "opacity-20 scale-90 grayscale"
                  )}>
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 z-10 transition-all shadow-md",
                        isActive ? "bg-primary text-white scale-110 ring-4 ring-primary/10" : 
                        isCompleted ? "bg-slate-900 text-white" : "bg-white border-2 border-slate-100 text-slate-300"
                      )}>
                        {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : 
                         isActive ? <Zap className="h-5 w-5 animate-pulse" /> : 
                         <CircleDot className="h-4 w-4" />}
                      </div>
                      <h4 className="text-[11px] font-black uppercase tracking-tight text-slate-900">
                        {branch.title}
                      </h4>
                    </div>
                    
                    <div className="ml-14 space-y-3">
                      <img 
                        src={`https://picsum.photos/seed/${encodeURIComponent(branch.title)}/300/180`} 
                        alt={branch.title}
                        className="w-full h-28 object-cover rounded-2xl border border-slate-100 shadow-sm"
                        data-ai-hint="scientific diagram"
                      />
                      <div className="bg-white/80 p-3 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-[10px] text-slate-600 font-bold leading-relaxed">
                          {branch.nodes[0]}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        <div className="flex-1 relative flex items-center justify-center">
          <div className="mitra-grid">
            {[...Array(15)].map((_, i) => <div key={i} className="mitra-area" />)}
            <div className="mitra-wrap">
              <div className="mitra-card">
                <div className="mitra-outline" />
                <div className="mitra-circle-1" style={{ animationPlayState: isPaused ? 'paused' : 'running' }}>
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
                      isListening ? "bg-slate-900 scale-110" : "bg-black hover:scale-105"
                    )}
                  >
                    {isListening && <div className="absolute inset-0 rounded-full border-4 border-black/20 animate-ping" />}
                    {isProcessing ? <Loader2 className="h-8 w-8 text-white animate-spin" /> : 
                     isListening ? <Mic className="h-8 w-8 text-white" /> : <MicOff className="h-8 w-8 text-white/70" />}
                  </button>
                </div>
                <div className="mitra-footer-status">
                  <p>{isProcessing ? "Mitra is thinking..." : isListening ? "Listening..." : isSpeaking ? (isPaused ? "Paused" : "Explaining...") : "Tap to Speak"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4">
            <div className="flex gap-2 mr-4">
              {[1, 2, 3].map(i => (
                <div key={i} className={cn("w-1.5 h-1.5 rounded-full bg-slate-300", isSpeaking && !isPaused && "bg-black animate-bounce")} style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            
            <div className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-lg border border-slate-100">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleToggleAudio}
                disabled={!isSpeaking}
                className="h-10 w-10 rounded-xl hover:bg-slate-50"
              >
                {isPaused ? <Play className="h-5 w-5 text-black" /> : <Pause className="h-5 w-5 text-black" />}
              </Button>
              
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleReplay}
                disabled={messages.length <= 1}
                className="h-10 w-10 rounded-xl hover:bg-slate-50"
              >
                <RotateCcw className="h-5 w-5 text-black" />
              </Button>

              <div className="w-px h-6 bg-slate-100 mx-1" />

              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsMuted(!isMuted)}
                className="h-10 w-10 rounded-xl hover:bg-slate-50"
              >
                {isMuted ? <VolumeX className="h-5 w-5 text-slate-400" /> : <Volume2 className="h-5 w-5 text-black" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-[400px] border-l bg-white flex flex-col z-30 shadow-soft">
        <div className="p-6 border-b flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-black rounded-xl text-white">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-tight">Support Log</h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">NEET Study Partner</p>
            </div>
          </div>
          <Smile className="h-4 w-4 text-slate-400" />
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
                      ? "bg-slate-900 text-white rounded-tr-none" 
                      : "bg-slate-50 border border-slate-100 text-slate-700 rounded-tl-none"
                  )}
                >
                  {msg.content}
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">
                    {msg.role === 'user' ? 'You' : 'Mitra'}
                  </span>
                  {msg.role === 'assistant' && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-4 w-4" 
                      onClick={() => speakResponse(msg.content, msg.roadmap)}
                    >
                      <Volume2 className="h-3 w-3 text-slate-300" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {isProcessing && (
              <div className="mr-auto items-start animate-pulse p-4 bg-slate-50 border border-dashed rounded-2xl">
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-6 border-t bg-slate-50/50 text-center">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Private Session &bull; India NEET Path</p>
        </div>
      </div>
    </div>
  );
}
