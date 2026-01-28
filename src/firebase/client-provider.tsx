'use client';

import React, { type ReactNode } from 'react';
import { getFirebaseServices } from '@/firebase/config';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

/**
 * Initializes Firebase services via a singleton on the client
 * and renders the FirebaseErrorListener. This provider is intentionally
 * kept minimal to avoid triggering subscriptions before the app is ready.
 */
export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  // Ensures Firebase is initialized once on the client.
  getFirebaseServices();

  return (
    <>
      <FirebaseErrorListener />
      {children}
    </>
  );
}
