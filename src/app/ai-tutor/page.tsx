'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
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
import Link from 'next/link';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { AnimatedVoiceButton } from '@/components/ui/animated-voice-button';
import { LoadingAnimation } from '@/components/ui/loading-animation';
import ChatMessage from '@/components/ai/chat-message';
import { Badge } from '@/components/ui/badge';


interface Message {
  role: 'user' | 'model';
  content: string;
  mindmap?: string;
}

const avatars = {
  priya: { name: 'Miss Priya', icon: '👩‍🏫', voice_pattern: 'female' },
  sharma: { name: 'Mr. Sharma', icon: '👨‍🏫', voice_pattern: 'male' },
  anita: { name: 'Dr. Anita', icon: '👩‍🔬', voice_pattern: 'female' },
} as const;

type AvatarKey = keyof typeof avatars;

export default function AiTutorPage() {
  const { user, isUserLoading } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiConfig, setAiConfig] = useState<{ exists: boolean; preferredModel: string } | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarKey>('priya');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Load user AI config for transparency
  useEffect(() => {
    if (user) {
      getUserAIConfig(user.uid).then(config => setAiConfig(config as any));
    }
  }, [user]);

  // Load voices from browser
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices.filter(v => v.lang.startsWith('en')));
      }
    };
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
    
    // Clean up speech synthesis and recognition on unmount
    return () => {
        window.speechSynthesis.cancel();
        recognitionRef.current?.stop();
    }
  }, []);

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  // Auto-scroll to the bottom of the chat
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const stopSpeaking = useCallback(() => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const speakResponse = useCallback((text: string) => {
    if (!text || voices.length === 0) return;
    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    const voiceType = avatars[selectedAvatar].voice_pattern;
    
    let selectedVoice = voices.find(v => v.name.includes('Google') && v.name.toLowerCase().includes(voiceType));
    if (!selectedVoice) selectedVoice = voices.find(v => v.name.toLowerCase().includes(voiceType));
    if (!selectedVoice) selectedVoice = voices.find(v => voiceType === 'female' ? v.name.includes('Samantha') : v.name.includes('Daniel'));
    if (!selectedVoice) selectedVoice = voices[0];
    
    utterance.voice = selectedVoice;
    utterance.rate = 0.95;
    utterance.pitch = voiceType === 'female' ? 1.1 : 1.0;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [voices, selectedAvatar, stopSpeaking]);

  const handleSendMessage = useCallback(async () => {
    if (!input.trim() || !user) return;
    
    stopSpeaking();
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
    }

    const userMessage: Message = { role: 'user', content: input };
    const currentHistory = messages.map(({ mindmap, ...rest}) => rest); 
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const flowInput: AITutorInput = {
        userId: user.uid,
        question: input,
        history: currentHistory,
      };

      const result = await askAITutor(flowInput);
      const modelMessage: Message = { role: 'model', content: result.answer, mindmap: result.mindmap };
      setMessages(prev => [...prev, modelMessage]);
      speakResponse(result.answer);

    } catch (error: any) {
      console.error("AI Tutor Error:", error);
      const errorMessage: Message = { role: 'model', content: error.message || 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isListening, messages, stopSpeaking, speakResponse, user]);
  
  const handleToggleListening = () => {
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
        return;
    }
    
    stopSpeaking();

    const SpeechRecognition = window.webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
        toast({
            variant: "destructive",
            title: "Browser Not Supported",
            description: "Your browser does not support voice recognition."
        });
        return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
    };
    recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast({
            variant: "destructive",
            title: "Voice Error",
            description: `An error occurred: ${event.error}`
        });
    };
    
    recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev ? `${prev.trim()} ${transcript}` : transcript);
    };
    
    recognition.start();
  };


  if (isUserLoading) {
    return (
        <div className="container mx-auto flex flex-col items-center justify-center min-h-screen">
            <LoadingAnimation />
        </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4">
        <div className="text-center">
          <Bot className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 text-2xl font-bold">Authentication Required</h2>
          <p className="mt-2 text-muted-foreground">Please log in to use the AI Tutor.</p>
          <Button asChild className="mt-6">
            <Link href="/login">Log In</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-80px)] py-4 px-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">

        {/* Chat Section */}
        <div className="md:col-span-2 h-full flex flex-col">
           <Card className="w-full h-full flex flex-col shadow-soft">
            <CardHeader className="text-center border-b relative">
              <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
                <Bot className="text-accent" />
                QuizletPro AI Tutor
              </CardTitle>
              <CardDescription className="flex flex-col items-center gap-1">
                <span>Your personal NEET study assistant. Ask me anything!</span>
                {aiConfig && (
                  <Badge variant="outline" className="text-[10px] py-0 h-5 border-primary/20 bg-primary/5">
                    {aiConfig.exists ? <ShieldCheck className="h-3 w-3 mr-1 text-green-600" /> : <Globe className="h-3 w-3 mr-1" />}
                    Active: {aiConfig.preferredModel}
                  </Badge>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden p-4">
              <ScrollArea className="flex-1 pr-4 -mr-4" ref={scrollAreaRef}>
                <div className="space-y-6">
                  {messages.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                      <p>Start the conversation by asking a question about your NEET studies.</p>
                    </div>
                  )}
                  {messages.map((message, index) => (
                    <ChatMessage
                        key={index}
                        message={message}
                        avatarIcon={avatars[selectedAvatar].icon}
                        userInitials={getInitials(user?.displayName)}
                        onSpeak={speakResponse}
                    />
                  ))}
                  {isLoading && (
                    <div className="flex items-start gap-3">
                        <Avatar className="flex-shrink-0 w-8 h-8">
                           <div className="w-full h-full flex items-center justify-center bg-primary rounded-full text-2xl">
                              {avatars[selectedAvatar].icon}
                           </div>
                        </Avatar>
                        <div className="p-3 rounded-lg bg-secondary">
                            <Loader2 className="h-5 w-5 animate-spin" />
                        </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
              <div className="flex items-center gap-2 pt-4 border-t">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="e.g., Explain the Krebs cycle..."
                  className="flex-1"
                  rows={1}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && !isLoading && (e.preventDefault(), handleSendMessage())}
                  disabled={isLoading}
                />
                 <Button onClick={handleToggleListening} variant={isListening ? "destructive" : "outline"} size="icon" disabled={isLoading}>
                    {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button onClick={handleSendMessage} disabled={isLoading || !input.trim()}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Avatar Section */}
        <div className="md:col-span-1 h-full flex flex-col">
            <Card className="w-full shadow-soft flex-1 flex flex-col">
                 <CardHeader>
                    <CardTitle className="text-center">Select Your Teacher</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col flex-1 justify-between">
                    <div>
                        <div className="mb-6">
                           <div className="radio-teacher-inputs">
                                {(Object.keys(avatars) as AvatarKey[]).map(key => (
                                    <label className="radio-teacher" key={key}>
                                        <input
                                        type="radio"
                                        name="teacher"
                                        value={key}
                                        checked={selectedAvatar === key}
                                        onChange={() => setSelectedAvatar(key)}
                                        />
                                        <span className="name">
                                            <span className="text-xl mr-2">{avatars[key].icon}</span>
                                            {avatars[key].name}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="relative w-full h-48 rounded-lg flex flex-col items-center justify-center text-center p-4">
                            <AnimatedVoiceButton />
                        </div>

                    </div>

                    <div className="flex items-center gap-4 mt-auto">
                        <Button onClick={() => {
                            const lastMessage = messages.filter(m => m.role === 'model').pop();
                            if (lastMessage) speakResponse(lastMessage.content);
                        }} disabled={isSpeaking || isLoading || messages.filter(m => m.role === 'model').length === 0} className="w-full">
                            <Volume2 className="mr-2 h-4 w-4" /> Repeat
                        </Button>
                        <Button onClick={stopSpeaking} disabled={!isSpeaking} variant="destructive" className="w-full">
                           <Square className="mr-2 h-4 w-4" /> Stop
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}
