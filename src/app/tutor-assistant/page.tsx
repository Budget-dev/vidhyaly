'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Mic, Volume2, X, ChevronDown, Loader2 } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import Link from 'next/link';

// A component to render the animated sphere visualization from the image
const TutorAnimation = ({ isProcessing }: { isProcessing: boolean }) => (
  <div
    className={`relative h-64 w-64 md:h-80 md:w-80 flex items-center justify-center transition-transform duration-500 ${isProcessing ? 'scale-105' : ''}`}
  >
    <div
      className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400/20 to-cyan-400/20"
      style={{
        animation: `pulse-glow ${isProcessing ? '2s' : '4s'} infinite ease-in-out`,
      }}
    />
    <style jsx>{`
      @keyframes pulse-glow {
        0%,
        100% {
          transform: scale(1);
          opacity: 0.7;
        }
        50% {
          transform: scale(1.05);
          opacity: 1;
        }
      }
    `}</style>
  </div>
);

// Function to format time from seconds into MM:SS
const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(
    2,
    '0'
  )}`;
};

export default function TutorAssistantPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const [callDuration, setCallDuration] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastQuestion, setLastQuestion] = useState('');
  const [lastAnswer, setLastAnswer] = useState('');

  const recognitionRef = useRef<any>(null);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCallDuration((prevDuration) => prevDuration + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      recognitionRef.current?.stop();
    };
  }, []);

  // Text-to-speech logic
  const speakResponse = useCallback((text: string) => {
    if (!text) return;
    window.speechSynthesis.cancel(); // Stop any previous speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, []);
  
  const handleTutorRequest = useCallback(async (question: string) => {
      if (isProcessing) return;
      
      setLastQuestion(question);
      setLastAnswer('');
      setIsProcessing(true);
      window.speechSynthesis.cancel();
      setIsSpeaking(false);

      try {
          const result = await askAITutor({ question });
          setLastAnswer(result.answer);
          speakResponse(result.answer);
      } catch(e) {
          toast({ variant: "destructive", title: "AI Error", description: "Failed to get a response from the tutor." });
      } finally {
          setIsProcessing(false);
      }
  }, [isProcessing, speakResponse, toast]);

  // Speech-to-text logic
  const startListening = useCallback(() => {
    const SpeechRecognition =
      window.webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        variant: 'destructive',
        title: 'Browser Not Supported',
        description: 'Voice recognition is not supported in your browser.',
      });
      return;
    }
    
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => setIsListening(true);
    recognitionRef.current.onend = () => setIsListening(false);
    
    recognitionRef.current.onerror = (event: any) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        toast({
          variant: 'destructive',
          title: 'Voice Error',
          description: `An error occurred: ${event.error}`,
        });
      }
    };
    
    recognitionRef.current.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleTutorRequest(transcript);
    };
    
    recognitionRef.current.start();
  }, [toast, handleTutorRequest]);

  // End call logic
  const handleEndCall = () => {
    window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
    router.push('/');
  };
  
  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4 text-center">
        <h2 className="text-2xl font-semibold">Authentication Required</h2>
        <p className="text-muted-foreground mt-2">
          Please log in to use the AI Tutor.
        </p>
        <Button asChild className="mt-4">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4 overflow-hidden">
        <div className="absolute top-8 left-4 right-4 max-w-2xl mx-auto text-center">
            {lastAnswer && <p className="text-lg mt-2">{lastAnswer}</p>}
            {!isProcessing && !lastAnswer && <p className="text-muted-foreground">Click the mic to start speaking.</p>}
            {isProcessing && !lastAnswer && <p className="text-muted-foreground animate-pulse">Listening...</p>}
        </div>

      <div className="flex flex-col items-center justify-center flex-grow">
        <TutorAnimation isProcessing={isProcessing || isSpeaking} />
        <div className="text-center mt-8">
          <p className="text-muted-foreground">On call with Tutor Assistant</p>
          <p className="text-5xl font-mono font-bold mt-2 tracking-wider">
            {formatTime(callDuration)}
          </p>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-sm border-t border-border">
        <div className="flex items-center justify-center gap-4">
            
            <Button variant={isListening ? "secondary" : "default"} className="px-4 h-12 rounded-xl w-32" onClick={startListening} disabled={isListening || isProcessing}>
                <Mic className="mr-2 h-5 w-5"/>
                <span>{isListening ? "Listening..." : "Speak"}</span>
            </Button>
          
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button variant="secondary" className="px-4 h-12 rounded-xl">
                    <Volume2 className="mr-2 h-5 w-5" />
                    <span className="hidden sm:inline">Speaker</span>
                    <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center">
                <DropdownMenuItem>Default - Speakers (System)</DropdownMenuItem>
                <DropdownMenuItem>Headphones</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Button
                variant="destructive"
                size="icon"
                className="w-12 h-12 rounded-xl"
                onClick={handleEndCall}
            >
                <X className="h-6 w-6" />
                <span className="sr-only">End call</span>
            </Button>
        </div>
      </div>
    </div>
  );
}
