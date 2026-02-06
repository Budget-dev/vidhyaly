'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { checkAIServiceStatus } from '@/ai/actions/check-status';
import { getFirebaseServices } from '@/firebase/config';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useUser } from '@/firebase/auth/use-user';
import { X, CheckCircle2, ShieldCheck, Globe, AlertTriangle, Loader2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export function AIStatusBanner() {
  const { user, isUserLoading } = useUser();
  const { firestore } = getFirebaseServices();
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Track last check to prevent infinite loops during render storms
  const lastProbeTime = useRef<number>(0);
  const isChecking = useRef<boolean>(false);

  // STABLE REFERENCE: Memoize the doc ref to prevent useDoc from looping
  const userRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user?.uid, !!firestore]);

  const { data: userProfile } = useDoc(userRef);
  const hasPersonalKey = !!userProfile?.geminiApiKey;

  const performCheck = useCallback(async () => {
    // Throttling: Only check once every 30 seconds unless manually triggered
    const now = Date.now();
    if (!user || isChecking.current || (now - lastProbeTime.current < 30000)) return;
    
    isChecking.current = true;
    setStatus('loading');
    
    try {
      const result = await checkAIServiceStatus(user.uid);
      lastProbeTime.current = Date.now();
      
      if (result.success) {
        setStatus('success');
        setIsVisible(true);
      } else {
        setStatus('error');
        if (!hasPersonalKey) setIsModalOpen(true);
      }
    } catch (e) {
      setStatus('error');
    } finally {
      isChecking.current = false;
    }
  }, [user?.uid, hasPersonalKey]);

  useEffect(() => {
    if (!isUserLoading && user) {
      performCheck();
    }
  }, [isUserLoading, user?.uid, performCheck]);

  useEffect(() => {
    if (status === 'success') {
      const timer = setTimeout(() => setIsVisible(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  if (!user || (!isVisible && !isModalOpen)) return null;

  return (
    <>
      {isVisible && (
        <div className="fixed bottom-6 left-6 z-[100] animate-in slide-in-from-left-10 duration-500">
          <div className={cn(
            "status-card", 
            status === 'success' ? "success" : status === 'error' ? "error" : "loading"
          )}>
            <div className="icon-container">
              {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
            </div>
            <div className="message-text-container">
              <p className="message-text flex items-center gap-2">
                AI Engine Online
                {hasPersonalKey && <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full flex items-center gap-1 border border-green-200"><ShieldCheck className="h-2.5 w-2.5" /> Workspace</span>}
              </p>
              <p className="sub-text">Connected to OpenRouter gateway</p>
            </div>
            <X className="cross-icon h-4 w-4 shrink-0" onClick={() => setIsVisible(false)} />
          </div>
        </div>
      )}

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md border-2 border-red-100 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-red-600 font-black uppercase tracking-tight">
              <AlertTriangle className="h-6 w-6" />
              AI Connection Required
            </DialogTitle>
            <DialogDescription className="pt-4 text-base font-medium leading-relaxed">
              Our shared AI limits have been reached. To ensure your study session continues without interruption, please connect your personal OpenRouter key.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 my-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-500">Quick Setup:</h4>
            <ol className="text-sm font-bold text-slate-700 space-y-2 list-decimal list-inside">
              <li>Get your key from <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-primary underline">OpenRouter.ai</a></li>
              <li>Paste it in your AI Workspace settings.</li>
            </ol>
          </div>

          <DialogFooter className="sm:justify-between gap-3">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="font-bold">Later</Button>
            <Button asChild className="bg-primary hover:bg-slate-800 font-black uppercase tracking-widest text-[10px] h-12 px-6 rounded-xl shadow-lg">
              <Link href="/settings/ai"><Zap className="mr-2 h-4 w-4 fill-current" /> Connect Workspace</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
