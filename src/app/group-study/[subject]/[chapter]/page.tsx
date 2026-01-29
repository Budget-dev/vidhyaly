'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'next/navigation';
import { collection, query, where, addDoc, serverTimestamp, type Firestore } from 'firebase/firestore';
import { getFirebaseServices } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { useCollection } from '@/firebase/firestore/use-collection';
import { GroupMessage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, Info, Loader2, Bot, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { explainChatMessage } from '@/ai/actions/explain-chat-message';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { LoadingAnimation } from '@/components/ui/loading-animation';

const MessageSkeleton = () => (
    <div className="space-y-6 p-4">
        <div className="flex items-start gap-3">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className='space-y-2'>
                <Skeleton className="w-24 h-4" />
                <Skeleton className="w-48 h-16 rounded-lg" />
            </div>
        </div>
        <div className="flex items-start gap-3 justify-end">
            <div className='space-y-2 items-end flex flex-col'>
                <Skeleton className="w-24 h-4" />
                <Skeleton className="w-40 h-12 rounded-lg" />
            </div>
            <Skeleton className="w-10 h-10 rounded-full" />
        </div>
        <div className="flex items-start gap-3">
            <Skeleton className="w-10 h-10 rounded-full" />
             <div className='space-y-2'>
                <Skeleton className="w-24 h-4" />
                <Skeleton className="w-56 h-20 rounded-lg" />
            </div>
        </div>
    </div>
);


export default function ChapterChatPage() {
  const params = useParams();
  const subject = decodeURIComponent(params.subject as string);
  const chapter = decodeURIComponent(params.chapter as string);
  
  const [firestore, setFirestore] = useState<Firestore | null>(null);
  const { user, isUserLoading } = useUser();

  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  const [selectedMessage, setSelectedMessage] = useState<GroupMessage | null>(null);
  const [isExplanationLoading, setIsExplanationLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplanationSheetOpen, setIsExplanationSheetOpen] = useState(false);


  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const services = getFirebaseServices();
    setFirestore(services.firestore);
  }, []);

  const messagesQuery = useMemo(() => {
    if (!firestore || !subject || !chapter) return null;
    return query(
      collection(firestore, 'group-messages'),
      where('subject', '==', subject),
      where('chapter', '==', chapter)
    );
  }, [firestore, subject, chapter]);

  const { data: unsortedMessages, isLoading: isMessagesLoading, error } = useCollection<GroupMessage>(messagesQuery);

  const messages = useMemo(() => {
    if (!unsortedMessages) return [];
    return [...unsortedMessages].sort((a, b) => {
      if (!a.timestamp) return -1;
      if (!b.timestamp) return 1;
      return a.timestamp.toDate().getTime() - b.timestamp.toDate().getTime();
    });
  }, [unsortedMessages]);


  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollAreaRef.current) {
      setTimeout(() => {
          scrollAreaRef.current?.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
      }, 100);
    }
  }, [messages]);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || !firestore || isSending) return;

    setIsSending(true);
    const tempId = Date.now().toString();
    const optimisticMessage: GroupMessage = {
        id: tempId,
        userId: user.uid,
        username: user.displayName || 'Anonymous',
        subject: subject,
        chapter: chapter,
        text: newMessage,
        timestamp: new Date(),
    };
    
    // Optimistic update
    setNewMessage('');
    //setMessages(prev => [...prev, optimisticMessage]);

    try {
      await addDoc(collection(firestore, 'group-messages'), {
        userId: user.uid,
        username: user.displayName || 'Anonymous',
        subject: subject,
        chapter: chapter,
        text: newMessage,
        timestamp: serverTimestamp(),
      });
    } catch (e) {
      console.error("Error sending message:", e);
      // Revert optimistic update if needed
    } finally {
      setIsSending(false);
    }
  };

  const handleExplainMessage = async (message: GroupMessage) => {
    setSelectedMessage(message);
    setExplanation(null);
    setIsExplanationSheetOpen(true);
    setIsExplanationLoading(true);
    try {
      const result = await explainChatMessage({
        subject: message.subject,
        chapter: message.chapter,
        messageText: message.text,
      });
      setExplanation(result.explanation);
    } catch (e) {
      console.error("AI Explanation Error:", e);
      setExplanation("Sorry, I couldn't generate an explanation for this. Please try again.");
    } finally {
      setIsExplanationLoading(false);
    }
  };
  
  if (isUserLoading) {
    return <div className="container mx-auto flex justify-center items-center h-screen"><LoadingAnimation /></div>;
  }
  
  if (!user) {
    return (
       <div className="container mx-auto text-center py-16">
            <h2 className="text-2xl font-bold">Please Log In</h2>
            <p className="text-muted-foreground mt-2">You need to be logged in to join study groups.</p>
            <Button asChild className="mt-4">
                <Link href="/login">Log In</Link>
            </Button>
       </div>
    );
  }

  return (
    <div className="bg-secondary/40">
        <div className="container mx-auto max-w-4xl h-[calc(100vh-80px)] py-4 flex flex-col">
        <Card className="w-full h-full flex flex-col shadow-soft overflow-hidden">
            <CardHeader className="border-b z-10 bg-background/80 backdrop-blur-sm">
            <CardTitle className="text-xl font-bold">{chapter}</CardTitle>
            <CardDescription>A real-time study group for {subject}.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden p-0">
            <ScrollArea className="flex-1" ref={scrollAreaRef}>
                <div className="space-y-8 p-4 md:p-6">
                {isMessagesLoading && <MessageSkeleton />}
                {!isMessagesLoading && messages.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                    <p className="font-semibold">No messages yet.</p>
                    <p>Be the first to start the discussion!</p>
                    </div>
                )}
                {messages.map((msg) => (
                    <div key={msg.id} className={cn("flex items-start gap-3 animate-message-in", msg.userId === user.uid ? 'justify-end' : '')}>
                    {msg.userId !== user.uid && (
                        <Avatar className="flex-shrink-0 w-10 h-10 border">
                            <AvatarFallback>{getInitials(msg.username)}</AvatarFallback>
                        </Avatar>
                    )}
                    <div className={cn("group relative max-w-[85%]")}>
                        <p className={cn("text-xs font-bold mb-1", msg.userId === user.uid ? 'text-right' : 'text-left' )}>{msg.userId === user.uid ? 'You' : msg.username}</p>
                        <div className={cn("p-3 rounded-2xl", msg.userId === user.uid ? 'bg-gradient-to-br from-primary to-slate-800 text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                            <p className="whitespace-pre-wrap text-sm">{msg.text}</p>
                        </div>
                        <p className={cn("text-xs text-muted-foreground mt-1", msg.userId === user.uid ? 'text-right' : 'text-left' )}>
                            {msg.timestamp ? formatDistanceToNow(msg.timestamp.toDate(), { addSuffix: true }) : 'sending...'}
                        </p>
                        <Button variant="ghost" size="icon" className="absolute top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleExplainMessage(msg)} style={msg.userId === user.uid ? {left: '-2.5rem'} : {right: '-2.5rem'}}>
                            <Sparkles className="h-4 w-4 text-accent" />
                        </Button>
                    </div>
                    {msg.userId === user.uid && (
                        <Avatar className="flex-shrink-0 w-10 h-10 border">
                            <AvatarFallback className="bg-primary text-primary-foreground">{getInitials(user.displayName || '')}</AvatarFallback>
                        </Avatar>
                    )}
                    </div>
                ))}
                </div>
            </ScrollArea>
            <div className="flex items-center gap-2 p-4 border-t bg-background">
                <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ask a question or discuss a concept..."
                className="flex-1 h-11"
                onKeyDown={(e) => e.key === 'Enter' && !isSending && handleSendMessage()}
                disabled={isSending}
                />
                <Button onClick={handleSendMessage} disabled={isSending || !newMessage.trim()} size="lg">
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
            </div>
            </CardContent>
        </Card>
        
        <Sheet open={isExplanationSheetOpen} onOpenChange={setIsExplanationSheetOpen}>
            <SheetContent>
            <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-accent"><Bot /> AI Explanation</SheetTitle>
                <SheetDescription>
                Here's a simple breakdown of the concept from your peer's message.
                </SheetDescription>
            </SheetHeader>
            <div className="py-4 mt-4 border-t">
                {selectedMessage && <blockquote className="p-4 bg-muted rounded-lg text-sm mb-4">"{selectedMessage.text}"</blockquote>}
                <div className="prose prose-sm max-w-none text-muted-foreground min-h-[150px]">
                    {isExplanationLoading && <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin"/>Analyzing...</div>}
                    {explanation && <p>{explanation}</p>}
                </div>
            </div>
            </SheetContent>
        </Sheet>
        </div>
    </div>
  );
}
