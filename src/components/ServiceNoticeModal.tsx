"use client";

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Info, Sparkles } from 'lucide-react';

export function ServiceNoticeModal() {
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const hasSeenNotice = sessionStorage.getItem(`notice_seen_${user.uid}`);
      if (!hasSeenNotice) {
        const timer = setTimeout(() => setIsOpen(true), 1500);
        return () => clearTimeout(timer);
      }
    }
  }, [user]);

  const handleClose = () => {
    if (user) {
      sessionStorage.setItem(`notice_seen_${user.uid}`, 'true');
    }
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            <Sparkles className="h-5 w-5 text-accent" />
            Study Assistant Status
          </DialogTitle>
          <DialogDescription className="pt-4 text-base leading-relaxed">
            Welcome to QuizletPro! We are currently operating in a limited beta phase. 
            To ensure high-quality support for all students while managing our AI infrastructure costs, 
            some advanced features like the AI Tutor and Live Teacher may have usage limits or occasional downtime.
          </DialogDescription>
        </DialogHeader>
        <div className="bg-secondary/50 p-4 rounded-lg flex items-start gap-3 my-2">
          <Info className="h-5 w-5 text-accent shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Core features like Flashcards and Practice MCQs remain fully available 24/7. 
            Thank you for your patience as we scale our capacity.
          </p>
        </div>
        <DialogFooter>
          <Button onClick={handleClose} className="w-full sm:w-auto font-bold bg-primary">
            Got it, thanks!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}