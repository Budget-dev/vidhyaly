'use client';

import type { ReactNode } from 'react';

/**
 * This provider is now a passive wrapper.
 * The stateful context and hooks have been removed to prevent race conditions
 * with Next.js App Router and Firebase client-side auth hydration.
 */
export function FirebaseProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
