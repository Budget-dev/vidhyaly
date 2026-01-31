
'use client';

import { useState, useEffect, useCallback } from 'react';
import { checkAIServiceStatus } from '@/ai/actions/check-status';
import { getUserAIConfig } from '@/ai/actions/admin-actions';
import { useUser } from '@/firebase/auth/use-user';
import { X, CheckCircle2, ShieldCheck, Globe, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AIStatusBanner() {
  const { user, isUserLoading } = useUser();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [configSource, setConfigSource] = useState<'user' | 'system'>('system');

  const performCheck = useCallback(async () => {
    // PRINCIPAL ENGINEER NOTE: We remove session-storage blocking to ensure the user 
    // receives visual confirmation of AI readiness on every fresh load/login.
    // The 5-second auto-hide ensures this isn't intrusive.
    
    setIsVisible(true);
    setStatus('loading');
    
    try {
      const isOperational = await checkAIServiceStatus();
      
      if (isOperational.success) {
        setStatus('success');
      } else {
        setStatus('error');
      }
      
      // Quietly update the source badge
      if (user) {
        const config = await getUserAIConfig(user.uid);
        if (config?.exists) setConfigSource('user');
        else setConfigSource('system');
      } else {
        setConfigSource('system');
      }
    } catch (e) {
      console.error("Status check component error:", e);
      setStatus('error');
    }
  }, [user]);

  useEffect(() => {
    // Wait for user state to be determined before probing personalized workspace
    if (!isUserLoading) {
      const timer = setTimeout(performCheck, 1000);
      return () => clearTimeout(timer);
    }
  }, [isUserLoading, performCheck]);

  // AUTO-HIDE LOGIC: Hide the banner after 5 seconds once a result is reached
  useEffect(() => {
    if (isVisible && status && status !== 'loading') {
      const hideTimer = setTimeout(() => {
        setIsVisible(false);
      }, 5000);
      return () => clearTimeout(hideTimer);
    }
  }, [isVisible, status]);

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  const isSuccess = status === 'success';
  const isError = status === 'error';
  const isLoading = status === 'loading';

  return (
    <div className="fixed bottom-6 left-6 z-[100] animate-in slide-in-from-left-10 duration-500">
      <div className={cn(
        "status-card shadow-soft border-2 min-w-[350px] transition-colors duration-500", 
        isSuccess ? "success border-green-200" : isError ? "error border-red-200" : "border-slate-200"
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
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-red-600" />
          )}
        </div>
        
        <div className="message-text-container">
          <p className="message-text flex items-center gap-2">
            {isLoading ? 'Verifying AI...' : isSuccess ? 'AI Workspace Active' : 'AI Service Issue'}
            {isSuccess && configSource === 'user' && (
              <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded flex items-center gap-1">
                <ShieldCheck className="h-2.5 w-2.5" /> User Key
              </span>
            )}
          </p>
          <p className="sub-text">
            {isLoading 
              ? 'Connecting to AI gateway...'
              : isSuccess 
                ? `Ready via OpenRouter (${configSource === 'user' ? 'Personal' : 'Global'} Key)` 
                : 'Service unavailable. Check settings or API key.'}
          </p>
        </div>

        <X className="cross-icon h-4 w-4 shrink-0" onClick={handleClose} />
      </div>
    </div>
  );
}
