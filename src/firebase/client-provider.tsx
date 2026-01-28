'use client';

import React, { useState, useEffect, useMemo, type ReactNode } from 'react';
import { FirebaseProvider, type FirebaseContextState } from '@/firebase/provider';
import { getFirebaseServices } from '@/firebase/config';
import { onAuthStateChanged, type User } from 'firebase/auth';

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const firebaseServices = getFirebaseServices();

  const [userAuthState, setUserAuthState] = useState<{ user: User | null; isUserLoading: boolean; userError: Error | null; }>({
    user: null,
    isUserLoading: true, // Start in loading state
    userError: null,
  });

  useEffect(() => {
    if (!firebaseServices.auth) {
      setUserAuthState({ user: null, isUserLoading: false, userError: new Error("Auth service not available.") });
      return;
    }

    const unsubscribe = onAuthStateChanged(
      firebaseServices.auth,
      (firebaseUser) => {
        // Once auth state is determined, set user and finish loading
        setUserAuthState({ user: firebaseUser, isUserLoading: false, userError: null });
      },
      (error) => {
        console.error("FirebaseClientProvider: onAuthStateChanged error:", error);
        setUserAuthState({ user: null, isUserLoading: false, userError: error });
      }
    );
    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [firebaseServices.auth]);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo((): FirebaseContextState => {
    const servicesAvailable = !!(firebaseServices.firebaseApp && firebaseServices.firestore && firebaseServices.auth);
    return {
      areServicesAvailable: servicesAvailable,
      firebaseApp: servicesAvailable ? firebaseServices.firebaseApp : null,
      firestore: servicesAvailable ? firebaseServices.firestore : null,
      auth: servicesAvailable ? firebaseServices.auth : null,
      user: userAuthState.user,
      isUserLoading: userAuthState.isUserLoading,
      userError: userAuthState.userError,
    };
  }, [firebaseServices, userAuthState]);

  // Pass the computed state to the now-passive FirebaseProvider
  return (
    <FirebaseProvider value={contextValue}>
      {children}
    </FirebaseProvider>
  );
}
