'use client';
import { memo } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Volume2, BookOpen, ChevronRight } from 'lucide-react';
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
    <div className="space-y-3 w-full">
      <div className={cn("flex items-start gap-3 w-full", message.role === 'user' ? 'justify-end' : '')}>
        {message.role === 'model' && (
          <Avatar className="flex-shrink-0 w-8 h-8 ring-2 ring-[#8B5CF6]/20">
              <div className="w-full h-full flex items-center justify-center bg-primary rounded-full text-xl">
                {avatarIcon}
              </div>
          </Avatar>
        )}
        <div className={cn(
            "p-4 rounded-2xl max-w-[85%] shadow-sm border transition-all", 
            message.role === 'user' 
                ? 'bg-primary text-primary-foreground border-transparent rounded-tr-none' 
                : 'bg-card text-foreground border-border rounded-tl-none'
        )}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          {message.role === 'model' && (
              <Button variant="ghost" size="icon" className="mt-3 h-7 w-7 rounded-full hover:bg-secondary" onClick={() => onSpeak(message.content)}>
                  <Volume2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
          )}
        </div>
        {message.role === 'user' && (
          <Avatar className="flex-shrink-0 w-8 h-8 ring-2 ring-primary/20">
              <AvatarFallback className="bg-primary/5 text-primary font-black text-[10px]">{userInitials}</AvatarFallback>
          </Avatar>
        )}
      </div>
      
      {/* Refined Inline Summary Grid - Replaces the big mindmap inside chat */}
      {message.role === 'model' && message.mindmapData && (
        <div className="ml-11 mr-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="p-3 bg-secondary/20 rounded-xl border border-border border-l-4 border-l-[#8B5CF6] overflow-hidden">
                <div className="flex items-center justify-between mb-3 border-b border-border/50 pb-2">
                    <div className="flex items-center gap-2">
                        <BookOpen className="h-3 w-3 text-[#8B5CF6]" />
                        <span className="text-[10px] font-black uppercase tracking-tight text-muted-foreground">Concept Summary</span>
                    </div>
                    <div className="text-[9px] font-bold text-primary flex items-center gap-1">
                        View Map <ChevronRight className="h-2 w-2" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {message.mindmapData.branches.slice(0, 4).map((branch, bIdx) => (
                        <div key={bIdx} className="bg-background/50 p-2 rounded-lg border border-border/30">
                            <p className="text-[9px] font-black uppercase text-[#8B5CF6] truncate mb-1">{branch.title}</p>
                            <p className="text-[8px] text-muted-foreground line-clamp-1 font-medium">{branch.nodes[0]}</p>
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
