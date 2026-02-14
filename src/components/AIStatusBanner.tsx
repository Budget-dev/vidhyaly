'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { checkAIServiceStatus } from '@/ai/actions/check-status';
import { getFirebaseServices } from '@/firebase/config';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useUser } from '@/firebase/auth/use-user';
import { X, CheckCircle2, ShieldCheck, AlertTriangle, Loader2, Zap } from 'lucide-react';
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

// List of routes where AI services are the primary focus
const AI_TOOL_ROUTES = [
  '/ai-tutor',
  '/live',
  '/smart-learn',
  '/tutor-assistant',
];

export function AIStatusBanner() {
  const { user, isUserLoading } = useUser();
  const pathname = usePathname();
  const { firestore } = getFirebaseServices();
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const lastProbeTime = useRef<number>(0);
  const isChecking = useRef<boolean>(false);

  const userRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user?.uid, !!firestore]);

  const { data: userProfile } = useDoc(userRef);
  
  // Check for any field that might store a personal key
  const hasPersonalKey = !!(userProfile?.apiKey || userProfile?.geminiApiKey || userProfile?.openRouterKey);

  const performCheck = useCallback(async () => {
    const now = Date.now();
    // Throttle checks to once per minute per session to avoid noise
    if (!user || isChecking.current || (now - lastProbeTime.current < 60000)) return;
    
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
        
        // Logical Gate: Only show "Busy" modal if on an AI page AND they don't have a personal workspace
        // This prevents annoying standard users if the system key is just failing a probe.
        const isOnAIPage = AI_TOOL_ROUTES.some(route => pathname?.startsWith(route));
        
        if (isOnAIPage && !hasPersonalKey) {
          const DATE_KEY = `ai_notice_date_${user.uid}`;
          const COUNT_KEY = `ai_notice_count_${user.uid}`;
          const today = new Date().toDateString();
          
          let countToday = 0;
          if (localStorage.getItem(DATE_KEY) === today) {
            countToday = parseInt(localStorage.getItem(COUNT_KEY) || '0');
          } else {
            localStorage.setItem(DATE_KEY, today);
          }

          // Limit: Only show the modal twice a day
          if (countToday < 2) {
            setIsModalOpen(true);
            localStorage.setItem(COUNT_KEY, (countToday + 1).toString());
          }
        }
      }
    } catch (e) {
      setStatus('error');
    } finally {
      isChecking.current = false;
    }
  }, [user?.uid, hasPersonalKey, pathname]);

  useEffect(() => {
    if (!isUserLoading && user) {
      performCheck();
    }
  }, [isUserLoading, user?.uid, pathname, performCheck]);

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
              {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : status === 'success' ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            </div>
            <div className="message-text-container">
              <p className="message-text flex items-center gap-2 text-sm">
                {status === 'error' ? 'AI Engine Standby' : 'AI Engine Online'}
                {hasPersonalKey && <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full flex items-center gap-1 border border-green-200 font-black uppercase tracking-tight"><ShieldCheck className="h-2.5 w-2.5" /> Workspace</span>}
              </p>
              <p className="sub-text text-[10px] opacity-80">
                {status === 'error' ? 'Check configuration in workspace' : 'Connected to OpenRouter gateway'}
              </p>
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
              AI Gateway Alert
            </DialogTitle>
            <DialogDescription className="pt-4 text-base font-medium leading-relaxed text-slate-600">
              The AI service is currently unavailable. This is usually due to missing or invalid credentials in the system settings.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 my-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Resolution Path:</h4>
            <ol className="text-sm font-bold text-slate-700 space-y-2 list-decimal list-inside">
              <li>Ensure an API key is saved in the <Link href="/admin/ai-config" className="text-primary underline">Admin Workspace</Link></li>
              <li>Or provide your own key in <Link href="/settings/ai" className="text-[#8B5CF6] underline">Personal Settings</Link></li>
            </ol>
          </div>

          <DialogFooter className="sm:justify-between gap-3">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="font-bold h-12">Close</Button>
            <Button asChild className="bg-primary hover:bg-slate-800 font-black uppercase tracking-widest text-[10px] h-12 px-6 rounded-xl shadow-lg">
              <Link href="/settings/ai"><Zap className="mr-2 h-4 w-4 fill-current" /> Workspace Settings</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
