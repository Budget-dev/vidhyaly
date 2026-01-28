'use client';

import type { ReactNode } from 'react';
import { getFirebaseServices } from '@/firebase/config';

/**
 * Initializes Firebase ONCE on the client.
 * MUST NOT subscribe to Firestore, Auth listeners, or error listeners.
 */
export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  // Initialize Firebase singleton (safe)
  getFirebaseServices();

  // Do NOT render any Firebase-related listeners here
  return <>{children}</>;
}
