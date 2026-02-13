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
  
  // Ref to track the stringified data to prevent redundant state updates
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
        
        // CRITICAL GUARD: Only update state if the collection content has actually changed
        if (resultsJson !== lastDataJson.current) {
          lastDataJson.current = resultsJson;
          setData(results);
        }
        
        setError(null);
        setIsLoading(false);
      },
      async (err: FirestoreError) => {
        // More robust path extraction for error context
        let errorPath = 'query';
        try {
          // Attempt to extract path from internal _query if it's a Query object
          if ('path' in memoizedTargetRefOrQuery) {
            errorPath = (memoizedTargetRefOrQuery as CollectionReference).path;
          } else {
            // Firestore Query objects often hide the path in internal properties
            const internalQuery = (memoizedTargetRefOrQuery as any)._query || (memoizedTargetRefOrQuery as any).query;
            if (internalQuery?.path?.segments) {
              errorPath = internalQuery.path.segments.join('/');
            }
          }
        } catch (e) {
          errorPath = 'collection_query';
        }
          
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: errorPath,
        } satisfies SecurityRuleContext);

        setError(contextualError);
        setData(null);
        setIsLoading(false);
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]); // Consuming component MUST useMemo for this to work

  return { data, isLoading, error };
}