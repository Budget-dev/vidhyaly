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
      const STORAGE_KEY = `notice_last_seen_${user.uid}`;
      const lastSeen = localStorage.getItem(STORAGE_KEY);
      const now = Date.now();
      
      // Show only if never seen or if last seen more than 24 hours ago
      if (!lastSeen || (now - parseInt(lastSeen)) > 24 * 60 * 60 * 1000) {
        const timer = setTimeout(() => setIsOpen(true), 2500);
        return () => clearTimeout(timer);
      }
    }
  }, [user]);

  const handleClose = () => {
    if (user) {
      localStorage.setItem(`notice_last_seen_${user.uid}`, Date.now().toString());
    }
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md border-2 border-primary/10 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary font-black uppercase tracking-tight">
            <Sparkles className="h-5 w-5 text-accent animate-pulse" />
            Study Assistant Status
          </DialogTitle>
          <DialogDescription className="pt-4 text-base leading-relaxed font-medium">
            Welcome to Vidhyaly! We are currently in a limited beta phase. 
            Advanced AI features like the Tutor and Live Teacher have high infrastructure costs and may have usage limits.
          </DialogDescription>
        </DialogHeader>
        <div className="bg-secondary/50 p-4 rounded-xl flex items-start gap-3 my-2 border border-slate-100">
          <Info className="h-5 w-5 text-accent shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground font-bold leading-normal">
            Core features like Flashcards and Practice MCQs remain fully available 24/7. 
            Thank you for helping us build the future of education!
          </p>
        </div>
        <DialogFooter>
          <Button onClick={handleClose} className="w-full font-black uppercase tracking-widest text-[10px] h-12 bg-primary shadow-lg">
            Understood
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
