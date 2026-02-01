'use client';

import { useState, useRef, useEffect } from 'react';
import { askAITutor } from '@/ai/actions/ai-tutor';
import { type AITutorInput } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, Loader2, Send, X, MessageSquare, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase/auth/use-user';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export function ChatBubble() {
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
        // Focus input when chat opens
        setTimeout(() => inputRef.current?.focus(), 100);
        // Add initial message if chat is empty
        if (messages.length === 0) {
            setMessages([{ role: 'model', content: "Hi there! I'm the Vidhyaly AI Tutor. How can I help you with your NEET prep?" }]);
        }
    }
  }, [isOpen, messages.length]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!input.trim() || !user) return;

    const userMessage: Message = { role: 'user', content: input };
    const currentMessages: Message[] = [...messages, userMessage];
    setMessages(currentMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Note: We don't include audio in this bubble component for a lighter experience.
      const flowInput: AITutorInput = {
        question: input,
        history: currentMessages,
      };
      const result = await askAITutor(flowInput);
      const modelMessage: Message = { role: 'model', content: result.answer };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("AI Tutor Error:", error);
      const errorMessage: Message = { role: 'model', content: 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null; // Don't show the bubble if the user is not logged in.
  }

  return (
    <>
      <div className={cn("fixed bottom-5 right-5 z-50 transition-transform duration-300 ease-in-out", isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100")}>
        <Button
          size="icon"
          className="rounded-full w-16 h-16 bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] text-white shadow-soft hover:scale-105 transition-transform"
          onClick={() => setIsOpen(true)}
        >
          <Sparkles className="w-8 h-8" />
        </Button>
      </div>

      <div className={cn("fixed bottom-5 right-5 z-50 w-[calc(100vw-40px)] max-w-sm transition-all duration-300 ease-in-out", isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none")}>
        <Card className="h-[60vh] flex flex-col shadow-soft">
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
                <Bot className="text-primary h-6 w-6" />
                <CardTitle className="text-lg">Vidhyaly AI</CardTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden p-2 sm:p-4">
            <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div key={index} className={cn("flex items-start gap-2 text-sm", message.role === 'user' ? 'justify-end' : '')}>
                    {message.role === 'model' && (
                        <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-primary rounded-full">
                           <Bot className="text-primary-foreground h-4 w-4" />
                        </div>
                    )}
                    <div className={cn("p-2 px-3 rounded-lg max-w-[85%]", message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                   <div className="flex items-start gap-2">
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-primary rounded-full">
                         <Bot className="text-primary-foreground h-4 w-4" />
                      </div>
                      <div className="p-3 rounded-lg bg-secondary">
                          <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="flex items-center gap-2 pt-2 border-t">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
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
    </>
  );
}
