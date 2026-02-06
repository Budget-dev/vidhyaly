'use client';
import { memo, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Volume2, BookOpen, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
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
  onSpeak?: (text: string) => void;
}

const ChatMessage = memo(function ChatMessage({ message, avatarIcon, userInitials }: ChatMessageProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    return () => {
      if (isSpeaking) window.speechSynthesis.cancel();
    };
  }, [isSpeaking]);

  const handleToggleAudio = () => {
    if (isSpeaking) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    } else {
      window.speechSynthesis.cancel();
      // Clean symbols for speech synthesis (ignore #$%!&*() and Markdown formatting)
      const cleanedText = message.content.replace(/[#$%\!&*()={}\[\]<>|\\\/_\-+\*]/g, ' ');
      const ut = new SpeechSynthesisUtterance(cleanedText);
      ut.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };
      ut.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      window.speechSynthesis.speak(ut);
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  return (
    <div className="space-y-3 w-full">
      <div className={cn("flex items-start gap-3 w-full", message.role === 'user' ? 'justify-end' : '')}>
        {message.role === 'model' && (
          <Avatar className="flex-shrink-0 w-8 h-8 ring-2 ring-[#8B5CF6]/20 shadow-sm">
              <div className="w-full h-full flex items-center justify-center bg-primary rounded-full text-xl">
                {avatarIcon}
              </div>
          </Avatar>
        )}
        <div className={cn(
            "p-4 rounded-2xl max-w-[85%] shadow-sm border transition-all", 
            message.role === 'user' 
                ? 'bg-primary text-primary-foreground border-transparent rounded-tr-none' 
                : 'bg-white text-slate-800 border-slate-200 rounded-tl-none font-medium'
        )}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          {message.role === 'model' && (
              <div className="flex items-center gap-1 mt-3">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7 rounded-full hover:bg-slate-100" 
                  onClick={handleToggleAudio}
                >
                  {isSpeaking ? (
                    isPaused ? <Play className="h-3.5 w-3.5 text-slate-400" /> : <Pause className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </Button>
                {isSpeaking && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 rounded-full hover:bg-slate-100" 
                    onClick={handleStop}
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
                  </Button>
                )}
              </div>
          )}
        </div>
        {message.role === 'user' && (
          <Avatar className="flex-shrink-0 w-8 h-8 ring-2 ring-primary/20 shadow-sm">
              <AvatarFallback className="bg-primary/5 text-primary font-black text-[10px]">{userInitials}</AvatarFallback>
          </Avatar>
        )}
      </div>
      
      {message.role === 'model' && message.mindmapData && (
        <div className="ml-11 mr-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="p-3 bg-white rounded-xl border border-slate-200 border-l-4 border-l-[#8B5CF6] shadow-sm overflow-hidden">
                <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                        <BookOpen className="h-3 w-3 text-[#8B5CF6]" />
                        <span className="text-[10px] font-black uppercase tracking-tight text-slate-500">Structured Summary</span>
                    </div>
                    <div className="text-[9px] font-bold text-primary flex items-center gap-1 group cursor-pointer">
                        View Map <ChevronRight className="h-2 w-2 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {message.mindmapData.branches.slice(0, 4).map((branch, bIdx) => (
                        <div key={bIdx} className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <p className="text-[9px] font-black uppercase text-[#8B5CF6] truncate mb-1">{branch.title}</p>
                            <p className="text-[8px] text-slate-500 line-clamp-1 font-bold leading-none">{branch.nodes[0]}</p>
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
