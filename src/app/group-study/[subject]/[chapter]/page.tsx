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
import { Send, Info, Loader2, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { explainChatMessage } from '@/ai/actions/explain-chat-message';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import Link from 'next/link';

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
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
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
    try {
      await addDoc(collection(firestore, 'group-messages'), {
        userId: user.uid,
        username: user.displayName || 'Anonymous',
        subject: subject,
        chapter: chapter,
        text: newMessage,
        timestamp: serverTimestamp(),
      });
      setNewMessage('');
    } catch (e) {
      console.error("Error sending message:", e);
      // Here you could add a toast notification for the user
    } finally {
      setIsSending(false);
    }
  };

  const handleExplainMessage = async (message: GroupMessage) => {
    setSelectedMessage(message);
    setExplanation(null);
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
    return <div className="container mx-auto flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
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
    <div className="container mx-auto max-w-3xl h-[calc(100vh-80px)] py-4 flex flex-col">
      <Card className="w-full h-full flex flex-col shadow-soft">
        <CardHeader className="border-b">
          <CardTitle className="text-xl font-bold">{chapter}</CardTitle>
          <CardDescription>A real-time study group for {subject}.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden p-4">
          <ScrollArea className="flex-1 pr-4 -mr-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {isMessagesLoading && <div className="text-center p-8"><Loader2 className="h-6 w-6 animate-spin mx-auto"/></div>}
              {!isMessagesLoading && messages.length === 0 && (
                <div className="text-center text-muted-foreground p-8">
                  <p className="font-semibold">No messages yet.</p>
                  <p>Be the first to start the discussion!</p>
                </div>
              )}
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex items-start gap-3", msg.userId === user.uid ? 'justify-end' : '')}>
                  {msg.userId !== user.uid && (
                    <Avatar className="flex-shrink-0 w-8 h-8">
                        <AvatarFallback>{getInitials(msg.username)}</AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn("group p-3 rounded-lg max-w-[85%]", msg.userId === user.uid ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold opacity-80">{msg.userId === user.uid ? 'You' : msg.username}</p>
                        <Button variant="ghost" size="icon" className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleExplainMessage(msg)}>
                            <Info className="h-4 w-4" />
                        </Button>
                    </div>
                    <p className="whitespace-pre-wrap text-sm mt-1">{msg.text}</p>
                    <p className="text-xs opacity-60 mt-2 text-right">
                      {msg.timestamp ? formatDistanceToNow(msg.timestamp.toDate(), { addSuffix: true }) : 'sending...'}
                    </p>
                  </div>
                   {msg.userId === user.uid && (
                    <Avatar className="flex-shrink-0 w-8 h-8">
                        <AvatarFallback>{getInitials(user.displayName || '')}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="flex items-center gap-2 pt-4 border-t">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Ask a question or discuss a concept..."
              className="flex-1"
              onKeyDown={(e) => e.key === 'Enter' && !isSending && handleSendMessage()}
              disabled={isSending}
            />
            <Button onClick={handleSendMessage} disabled={isSending || !newMessage.trim()}>
              {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={!!selectedMessage} onOpenChange={(isOpen) => !isOpen && setSelectedMessage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Bot /> AI Explanation</DialogTitle>
            <DialogDescription>
              Here's a simple breakdown of the concept from your peer's message.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 prose prose-sm max-w-none text-muted-foreground">
            {isExplanationLoading && <div className="flex justify-center items-center min-h-[100px]"><Loader2 className="h-6 w-6 animate-spin"/></div>}
            {explanation && <p>{explanation}</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
