// The main initialization logic has been moved to a singleton in `src/firebase/config.ts`
// to prevent race conditions with Next.js App Router.

// Hooks are now self-contained and should be imported from their specific files
// (e.g., `import { useUser } from '@/firebase/auth/use-user'`) to ensure they are
// only evaluated on the client when needed, preventing premature execution on the server.
// They are NOT re-exported from this barrel file.

export { FirebaseClientProvider } from './client-provider';
export { getFirebaseServices } from './config';

// Non-hook utilities can still be exported.
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
