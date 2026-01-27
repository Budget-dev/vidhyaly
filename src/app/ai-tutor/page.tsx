'use client';

import { useState, useRef, useEffect } from 'react';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { textToSpeech } from '@/ai/actions/text-to-speech';
import { type AITutorInput } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Loader2, Send, User as UserIcon, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';
import Link from 'next/link';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface Message {
  role: 'user' | 'model';
  content: string;
  audio?: string; // Audio data URI
}

export default function AiTutorPage() {
  const { user, isUserLoading } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  // Auto-scroll to the bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }

    const userMessage: Message = { role: 'user', content: input };
    const currentMessages: Message[] = [...messages, userMessage];

    setMessages(currentMessages);
    setInput('');
    setIsLoading(true);

    try {
      const flowInput: AITutorInput = {
        question: input,
        history: currentMessages.map(({ audio, ...rest }) => rest),
      };

      // 1. Get text response quickly
      const result = await askAITutor(flowInput);
      const modelMessage: Message = { role: 'model', content: result.answer };

      // 2. Update UI with text response immediately
      setMessages(prev => [...prev, modelMessage]);
      setIsLoading(false);

      // 3. In the background, generate and play the audio
      textToSpeech(result.answer)
        .then(audioResult => {
          if (audioResult.media && audioRef.current) {
            audioRef.current.src = audioResult.media;
            audioRef.current.play().catch(e => console.error("Audio autoplay failed:", e));

            // Add audio URI to the last message for replay functionality
            setMessages(prev => {
              const updatedMessages = [...prev];
              const lastMessage = updatedMessages[updatedMessages.length - 1];
              if (lastMessage?.role === 'model') {
                return [
                  ...updatedMessages.slice(0, -1),
                  { ...lastMessage, audio: audioResult.media }
                ];
              }
              return updatedMessages;
            });
          }
        })
        .catch(e => {
          console.error("TTS Generation Error:", e);
        });

    } catch (error) {
      console.error("AI Tutor Error:", error);
      const errorMessage: Message = { role: 'model', content: 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
    }
  };
  
  const playAudio = (audioDataUri: string | undefined) => {
    if (audioDataUri && audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = audioDataUri;
        audioRef.current.play();
    }
  }


  if (isUserLoading) {
    return (
        <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  if (!user) {
    return (
        <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4 text-center">
            <h2 className="text-3xl font-bold text-primary mb-4">Access the AI Tutor</h2>
            <p className="text-lg text-muted-foreground mb-8">Please log in to start a session with your personal AI Tutor.</p>
            <Button asChild size="lg">
                <Link href="/login">Log In to Continue</Link>
            </Button>
        </div>
    );
  }

  return (
    <div className="container mx-auto flex h-[calc(100vh-100px)] justify-center items-center py-4">
      <audio ref={audioRef} hidden />
      <Card className="w-full max-w-2xl h-full flex flex-col shadow-soft">
        <CardHeader className="text-center border-b">
          <CardTitle className="text-2xl font-bold flex items-center justify-center gap-2">
            <Bot className="text-accent" />
            QuizletPro AI Tutor
          </CardTitle>
          <CardDescription>Your personal NEET study assistant. Ask me anything!</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden p-4">
          <ScrollArea className="flex-1 pr-4 -mr-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground p-8">
                  <p>Start the conversation by asking a question about Biology, Chemistry, or Physics.</p>
                </div>
              )}
              {messages.map((message, index) => (
                <div key={index} className={cn("flex items-start gap-3", message.role === 'user' ? 'justify-end' : '')}>
                  {message.role === 'model' && (
                    <Avatar className="flex-shrink-0 w-8 h-8">
                        <div className="w-full h-full flex items-center justify-center bg-primary rounded-full">
                           <Bot className="text-primary-foreground" />
                        </div>
                    </Avatar>
                  )}
                  <div className={cn("p-3 rounded-lg max-w-[85%] prose prose-sm", message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                     {message.role === 'model' && message.audio && (
                        <Button variant="ghost" size="icon" className="mt-2 h-7 w-7" onClick={() => playAudio(message.audio)}>
                            <Volume2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                    )}
                  </div>
                   {message.role === 'user' && (
                    <Avatar className="flex-shrink-0 w-8 h-8">
                        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isLoading && (
                 <div className="flex items-start gap-3">
                    <Avatar className="flex-shrink-0 w-8 h-8">
                        <div className="w-full h-full flex items-center justify-center bg-primary rounded-full">
                           <Bot className="text-primary-foreground" />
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
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., Explain the Krebs cycle..."
              className="flex-1"
              onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
              disabled={isLoading}
            />
            <Button onClick={handleSendMessage} disabled={isLoading || !input.trim()}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
