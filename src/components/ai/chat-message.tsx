'use client';
import { memo } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Volume2 } from 'lucide-react';
import { MindmapData } from '@/lib/types';

interface Message {
  role: 'user' | 'model';
  content: string;
  mindmapData?: MindmapData;
}

interface ChatMessageProps {
  message: Message;
  avatarIcon: string;
  userInitials: string;
  onSpeak: (text: string) => void;
}

const ChatMessage = memo(function ChatMessage({ message, avatarIcon, userInitials, onSpeak }: ChatMessageProps) {
  return (
    <div className="space-y-4 w-full">
      <div className={cn("flex items-start gap-3 w-full", message.role === 'user' ? 'justify-end' : '')}>
        {message.role === 'model' && (
          <Avatar className="flex-shrink-0 w-8 h-8">
              <div className="w-full h-full flex items-center justify-center bg-primary rounded-full text-2xl">
                {avatarIcon}
              </div>
          </Avatar>
        )}
        <div className={cn("p-4 rounded-xl max-w-[85%] prose prose-sm shadow-sm border", message.role === 'user' ? 'bg-primary text-primary-foreground border-transparent' : 'bg-card text-foreground border-border')}>
          <p className="whitespace-pre-wrap">{message.content}</p>
          {message.role === 'model' && (
              <Button variant="ghost" size="icon" className="mt-2 h-7 w-7" onClick={() => onSpeak(message.content)}>
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
              </Button>
          )}
        </div>
        {message.role === 'user' && (
          <Avatar className="flex-shrink-0 w-8 h-8">
              <AvatarFallback className="bg-primary/10 text-primary font-bold">{userInitials}</AvatarFallback>
          </Avatar>
        )}
      </div>
      
      {/* Inline Chat Mindmap Grid */}
      {message.role === 'model' && message.mindmapData && (
        <div className="ml-11 mr-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="p-4 bg-secondary/30 rounded-xl border border-border border-l-4 border-l-accent overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    <div className="col-span-full py-2 px-3 bg-accent text-accent-foreground font-bold rounded-lg text-xs text-center uppercase tracking-wider mb-1">
                        {message.mindmapData.central}
                    </div>
                    {message.mindmapData.branches.map((branch, bIdx) => (
                        <div key={bIdx} className="space-y-1">
                            <div className="bg-primary/10 text-primary p-2 rounded text-[10px] font-black uppercase text-center border border-primary/20">
                                {branch.title}
                            </div>
                            {branch.nodes.slice(0, 3).map((node, nIdx) => (
                                <div key={nIdx} className="bg-background/50 p-1.5 rounded text-[9px] text-muted-foreground border border-border/50 text-center truncate">
                                    {node}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
      )}
    </div>
  );
});

export default ChatMessage;
