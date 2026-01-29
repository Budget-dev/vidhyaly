
'use client';
import { memo } from 'react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Volume2 } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
  mindmap?: string;
}

interface ChatMessageProps {
  message: Message;
  avatarIcon: string;
  userInitials: string;
  onSpeak: (text: string) => void;
}

const ChatMessage = memo(function ChatMessage({ message, avatarIcon, userInitials, onSpeak }: ChatMessageProps) {
  return (
    <div className="space-y-4">
      <div className={cn("flex items-start gap-3", message.role === 'user' ? 'justify-end' : '')}>
        {message.role === 'model' && (
          <Avatar className="flex-shrink-0 w-8 h-8">
              <div className="w-full h-full flex items-center justify-center bg-primary rounded-full text-2xl">
                {avatarIcon}
              </div>
          </Avatar>
        )}
        <div className={cn("p-3 rounded-lg max-w-[85%] prose prose-sm", message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary')}>
          <p className="whitespace-pre-wrap">{message.content}</p>
          {message.role === 'model' && (
              <Button variant="ghost" size="icon" className="mt-2 h-7 w-7" onClick={() => onSpeak(message.content)}>
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
              </Button>
          )}
        </div>
        {message.role === 'user' && (
          <Avatar className="flex-shrink-0 w-8 h-8">
              <AvatarFallback>{userInitials}</AvatarFallback>
          </Avatar>
        )}
      </div>
      {message.mindmap && (
        <div className="flex items-start gap-3">
           <Avatar className="flex-shrink-0 w-8 h-8">
                <div className="w-full h-full flex items-center justify-center bg-primary rounded-full text-2xl">
                  {avatarIcon}
                </div>
            </Avatar>
           <div className="w-full max-w-[85%] p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 rounded-r-lg">
              <h4 className="font-bold text-yellow-700 dark:text-yellow-300 flex items-center gap-2">🗺️ Solution Mindmap</h4>
              <pre className="whitespace-pre-wrap font-mono text-sm text-muted-foreground mt-2 overflow-x-auto">{message.mindmap}</pre>
          </div>
        </div>
      )}
    </div>
  );
});

export default ChatMessage;

    