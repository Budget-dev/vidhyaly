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
import { LoadingAnimation } from '@/components/ui/loading-animation';

const TutorAnimation = () => (
    <div className="loader" style={{ '--size': 0.7 } as React.CSSProperties}>
        <svg width="100" height="100" viewBox="0 0 100 100">
            <defs>
                <mask id="clipping">
                    <polygon points="0,0 100,0 100,100 0,100" fill="black"></polygon>
                    <polygon points="25,25 75,25 50,75" fill="white"></polygon>
                    <polygon points="50,25 75,75 25,75" fill="white"></polygon>
                    <polygon points="35,35 65,35 50,65" fill="white"></polygon>
                    <polygon points="35,35 65,35 50,65" fill="white"></polygon>
                    <polygon points="35,35 65,35 50,65" fill="white"></polygon>
                    <polygon points="35,35 65,35 50,65" fill="white"></polygon>
                </mask>
            </defs>
        </svg>
        <div className="box"></div>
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
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      setIsSpeaking(false);
      console.error("Speech synthesis error", e);
      toast({ variant: "destructive", title: "Voice Error", description: "Could not play the audio response." });
    };

    window.speechSynthesis.speak(utterance);
  }, [toast]);
  
  const handleTutorRequest = useCallback(async (question: string) => {
      setLastQuestion(question);
      setLastAnswer('');
      setIsProcessing(true);
      
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);

      try {
          const result = await askAITutor({ question, history: [] }); // Pass empty history for context
          setLastAnswer(result.answer);
          speakResponse(result.answer);
      } catch(e) {
          toast({ variant: "destructive", title: "AI Error", description: "Failed to get a response from the tutor." });
          setLastAnswer("Sorry, I couldn't process that. Please try again.");
      } finally {
          setIsProcessing(false);
      }
  }, [speakResponse, toast]);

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

    if (isListening || isProcessing) return;
    
    try {
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        
        recognition.onerror = (event: any) => {
          if (event.error !== 'no-speech' && event.error !== 'aborted') {
            toast({
              variant: 'destructive',
              title: 'Voice Error',
              description: `An error occurred: ${event.error}. Please ensure microphone permissions are allowed.`,
            });
          }
           setIsListening(false);
        };
        
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          handleTutorRequest(transcript);
        };
        
        recognition.start();
    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Could not start listening",
            description: e.message || "Please ensure your browser has microphone permissions."
        });
    }
  }, [toast, handleTutorRequest, isListening, isProcessing]);

  // End call logic
  const handleEndCall = () => {
    window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
    router.back();
  };
  
  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingAnimation />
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
        <div className="absolute top-8 left-4 right-4 max-w-2xl mx-auto text-center min-h-[4.5rem]">
            {lastAnswer && <p className="text-lg mt-2">{lastAnswer}</p>}

            {!isProcessing && !isListening && !lastAnswer && (
              <p className="text-muted-foreground">Click the mic to start speaking.</p>
            )}

            {isListening && (
              <p className="text-muted-foreground animate-pulse">Listening...</p>
            )}

            {isProcessing && !isListening && (
                <p className="text-muted-foreground animate-pulse">Thinking...</p>
            )}
        </div>

      <div className="flex flex-col items-center justify-center">
        <TutorAnimation />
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
