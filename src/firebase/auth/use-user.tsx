'use client';

import { useState, useEffect } from 'react';
import { getFirebaseServices } from '@/firebase/config';
import { onAuthStateChanged, type User, type Auth } from 'firebase/auth';

export interface UserHookResult {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
  auth: Auth | null;
}

/**
 * A self-contained hook that manages the Firebase auth state.
 * It initializes its own listener and does not depend on React Context,
 * making it safe to use in client components without causing server-side execution issues.
 */
export function useUser(): UserHookResult {
  const [authState, setAuthState] = useState<UserHookResult>({
    user: null,
    isUserLoading: true,
    userError: null,
    auth: null,
  });

  useEffect(() => {
    try {
      const { auth } = getFirebaseServices();
      setAuthState(prev => ({...prev, auth}));
      const unsubscribe = onAuthStateChanged(
        auth,
        (user) => {
          setAuthState({ user, isUserLoading: false, userError: null, auth });
        },
        (error) => {
          setAuthState({ user: null, isUserLoading: false, userError: error, auth });
        }
      );
      return () => unsubscribe();
    } catch (error: any) {
      setAuthState({ user: null, isUserLoading: false, userError: error, auth: null });
    }
  }, []);

  return authState;
}
