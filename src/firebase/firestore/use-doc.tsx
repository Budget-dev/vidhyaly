'use client';
    
import { useState, useEffect, useRef } from 'react';
import {
  DocumentReference,
  onSnapshot,
  DocumentData,
  FirestoreError,
  DocumentSnapshot,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

type WithId<T> = T & { id: string };

export interface UseDocResult<T> {
  data: WithId<T> | null; 
  isLoading: boolean;       
  error: FirestoreError | Error | null; 
}

/**
 * Optimized React hook to subscribe to a Firestore document.
 * Features a data-stability guard to prevent infinite render loops.
 */
export function useDoc<T = any>(
  memoizedDocRef: DocumentReference<DocumentData> | null | undefined,
): UseDocResult<T> {
  const [data, setData] = useState<WithId<T> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | Error | null>(null);
  
  // Ref to track the stringified data to prevent redundant state updates
  const lastDataJson = useRef<string>('');

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null);
      setError(null);
      setIsLoading(false); 
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedDocRef,
      (snapshot: DocumentSnapshot<DocumentData>) => {
        if (snapshot.exists()) {
          const newData = { ...(snapshot.data() as T), id: snapshot.id };
          const newDataJson = JSON.stringify(newData);
          
          // CRITICAL GUARD: Only update state if the actual content has changed
          if (newDataJson !== lastDataJson.current) {
            lastDataJson.current = newDataJson;
            setData(newData);
          }
        } else {
          if (lastDataJson.current !== 'null') {
            lastDataJson.current = 'null';
            setData(null);
          }
        }
        setError(null); 
        setIsLoading(false);
      },
      async (err: FirestoreError) => {
        const contextualError = new FirestorePermissionError({
          operation: 'get',
          path: memoizedDocRef.path,
        } satisfies SecurityRuleContext);

        setError(contextualError);
        setData(null);
        setIsLoading(false);
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedDocRef?.path]); // Depend on the path string for maximum stability

  return { data, isLoading, error };
}
