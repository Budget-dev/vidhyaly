'use client';

import { useState, useEffect, useCallback } from 'react';
import { checkAIServiceStatus } from '@/ai/actions/check-status';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { useUser } from '@/firebase/auth/use-user';
import { X, CheckCircle2, ShieldCheck, Globe, AlertTriangle, Loader2, Key, Zap, ExternalLink } from 'lucide-react';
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
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [configSource, setConfigSource] = useState<'user' | 'system'>('system');

  const performCheck = useCallback(async () => {
    // Only perform check for logged in users
    if (!user) return;

    setIsVisible(true);
    setStatus('loading');
    
    try {
      const isOperational = await checkAIServiceStatus(user?.uid);
      
      if (isOperational.success) {
        setStatus('success');
      } else {
        setStatus('error');
        setIsModalOpen(true);
      }
      
      const config = await getUserAIConfig(user.uid);
      if (config?.exists) setConfigSource('user');
      else setConfigSource('system');
    } catch (e) {
      console.error("Status check component error:", e);
      setStatus('error');
      setIsModalOpen(true);
    }
  }, [user]);

  useEffect(() => {
    if (!isUserLoading && user) {
      const timer = setTimeout(performCheck, 1000);
      return () => clearTimeout(timer);
    }
  }, [isUserLoading, user, performCheck]);

  useEffect(() => {
    if (isVisible && status === 'success') {
      const hideTimer = setTimeout(() => {
        setIsVisible(false);
      }, 5000);
      return () => clearTimeout(hideTimer);
    }
  }, [isVisible, status]);

  const handleClose = () => {
    setIsVisible(false);
  };

  // If user is not logged in, do not show any AI status information
  if (!user || (!isVisible && !isModalOpen)) return null;

  const isSuccess = status === 'success';
  const isError = status === 'error';
  const isLoading = status === 'loading';

  return (
    <>
      {isVisible && (
        <div className="fixed bottom-6 left-6 z-[100] animate-in slide-in-from-left-10 duration-500">
          <div className={cn(
            "status-card", 
            isSuccess ? "success" : isError ? "error" : "loading"
          )}>
            <svg className="wave" viewBox="0 0 1440 320" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M0,256L11.4,240C22.9,224,46,192,69,192C91.4,192,114,224,137,234.7C160,245,183,235,206,213.3C228.6,192,251,160,274,149.3C297.1,139,320,149,343,181.3C365.7,213,389,267,411,282.7C434.3,299,457,277,480,250.7C502.9,224,526,192,549,181.3C571.4,171,594,181,617,208C640,235,663,277,686,256C708.6,235,731,149,754,122.7C777.1,96,800,128,823,165.3C845.7,203,869,245,891,224C914.3,203,937,117,960,112C982.9,107,1006,181,1029,197.3C1051.4,213,1074,171,1097,144C1120,117,1143,107,1166,133.3C1188.6,160,1211,224,1234,218.7C1257.1,213,1280,139,1303,133.3C1325.7,128,1349,192,1371,192C1394.3,192,1417,128,1429,96L1440,64L1440,320L1428.6,320C1417.1,320,1394,320,1371,320C1348.6,320,1326,320,1303,320C1280,320,1257,320,1234,320C1211.4,320,1189,320,1166,320C1142.9,320,1120,320,1097,320C1074.3,320,1051,320,1029,320C1005.7,320,983,320,960,320C937.1,320,914,320,891,320C868.6,320,846,320,823,320C800,320,777,320,754,320C731.4,320,709,320,686,320C662.9,320,640,320,617,320C594.3,320,571,320,549,320C525.7,320,503,320,480,320C457.1,320,434,320,411,320C388.6,320,366,320,343,320C320,320,297,320,274,320C251.4,320,229,320,206,320C182.9,320,160,320,137,320C114.3,320,91,320,69,320C45.7,320,23,320,11,320L0,320Z"
              ></path>
            </svg>

            <div className="icon-container">
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              ) : isSuccess ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <AlertTriangle className="h-5 w-5" />
              )}
            </div>
            
            <div className="message-text-container">
              <p className="message-text flex items-center gap-2">
                {isLoading ? 'Verifying AI...' : isSuccess ? 'AI Engine Online' : 'AI Service Issue'}
                {isSuccess && configSource === 'user' && (
                  <span className="text-[9px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full flex items-center gap-1 border border-green-200">
                    <ShieldCheck className="h-2.5 w-2.5" /> Workspace
                  </span>
                )}
              </p>
              <p className="sub-text">
                {isLoading 
                  ? 'Connecting to OpenRouter gateway...'
                  : isSuccess 
                    ? `Active via ${configSource === 'user' ? 'Personal' : 'System'} Credentials` 
                    : 'Service degraded. Personal key required.'}
              </p>
            </div>

            <X className="cross-icon h-4 w-4 shrink-0" onClick={handleClose} />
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
              Our system-wide AI limits have been reached due to high demand. To continue using the AI Tutor and Mitra without interruption, please connect your personal AI workspace.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 my-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-500">Quick Instructions:</h4>
              <ol className="text-sm font-bold text-slate-700 space-y-2 list-decimal list-inside">
                <li>
                  Open <a href="https://openrouter.ai/keys" target="_blank" className="text-primary underline inline-flex items-center gap-1">
                    OpenRouter.ai <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>Generate or copy your API key.</li>
                <li>Paste it in your Vidhyaly AI Workspace settings.</li>
              </ol>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
              <Key className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs font-bold text-amber-800 leading-tight">
                Your API key is stored securely in your profile and is never shared.
              </p>
            </div>
          </div>

          <DialogFooter className="sm:justify-between gap-3">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} className="font-bold">
              Later
            </Button>
            <Button asChild className="bg-primary hover:bg-slate-800 font-black uppercase tracking-widest text-[10px] h-12 px-6 rounded-xl shadow-lg">
              <Link href="/settings/ai">
                <Zap className="mr-2 h-4 w-4 fill-current" />
                Connect AI Workspace
              </Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
