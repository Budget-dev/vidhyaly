// The main initialization logic has been moved to a singleton in `src/firebase/config.ts`
// to prevent race conditions with Next.js App Router. This file now only re-exports
// common providers and utilities.

// Firestore hooks like `useCollection` and `useDoc` are intentionally NOT re-exported
// from this barrel file. They should be imported directly from their source file
// inside client components (`'use client'`) to ensure they are not accidentally
// executed on the server.

// Explicitly re-exporting non-query hooks and providers
export {
  FirebaseProvider,
  useFirebase,
  useAuth,
  useFirestore,
  useFirebaseApp,
  useMemoFirebase,
  useUser,
} from './provider';

export { FirebaseClientProvider } from './client-provider';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
