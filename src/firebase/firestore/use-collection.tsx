'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export type WithId<T> = T & { id: string };

export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
}

/**
 * Optimized React hook to subscribe to a Firestore collection or query.
 * Features a data-stability guard to prevent infinite render loops.
 */
export function useCollection<T = any>(
  memoizedTargetRefOrQuery:
    | CollectionReference<DocumentData>
    | Query<DocumentData>
    | null
    | undefined,
): UseCollectionResult<T> {
  const [data, setData] = useState<WithId<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | Error | null>(null);
  
  const lastDataJson = useRef<string>('');

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setError(null);
      setIsLoading(false); 
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: WithId<T>[] = snapshot.docs.map(doc => ({
          ...(doc.data() as T),
          id: doc.id,
        }));

        const resultsJson = JSON.stringify(results);
        
        if (resultsJson !== lastDataJson.current) {
          lastDataJson.current = resultsJson;
          setData(results);
        }
        
        setError(null);
        setIsLoading(false);
      },
      async (err: FirestoreError) => {
        let path = 'unknown';
        try {
          // Robust path resolution for error reporting
          if ('path' in memoizedTargetRefOrQuery) {
            path = (memoizedTargetRefOrQuery as CollectionReference).path;
          } else {
            // For Query objects, attempt to resolve the path from the internal structure
            const queryAny = memoizedTargetRefOrQuery as any;
            path = queryAny?._query?.path?.segments?.join('/') || 'collection';
          }
        } catch (e) {
          path = 'collection';
        }
          
        const contextualError = new FirestorePermissionError({
          operation: 'list', // Collection queries use the 'list' method
          path: path,
        } satisfies SecurityRuleContext);

        setError(contextualError);
        setData(null);
        setIsLoading(false);
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]);

  return { data, isLoading, error };
}