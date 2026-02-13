import { useState, useEffect, useCallback, useRef } from 'react';

interface UseApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

interface UseApiReturn<T> extends UseApiState<T> {
  refetch: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
  mutate: (updater: (prev: T | null) => T | null) => void;
}

/**
 * Generic data-fetching hook.
 * Pass an async fetcher function and optional deps array.
 * Automatically calls fetcher on mount and when deps change.
 */
export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: unknown[] = [],
  options?: { enabled?: boolean; initialData?: T | null }
): UseApiReturn<T> {
  const enabled = options?.enabled ?? true;
  const [state, setState] = useState<UseApiState<T>>({
    data: options?.initialData ?? null,
    isLoading: enabled,
    error: null,
  });
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const result = await fetcher();
      if (mountedRef.current) {
        setState({ data: result, isLoading: false, error: null });
      }
    } catch (err) {
      if (mountedRef.current) {
        const message = err instanceof Error ? err.message : 'An error occurred';
        setState(prev => ({ ...prev, isLoading: false, error: message }));
      }
    }
  }, [fetcher, enabled]);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();
    return () => { mountedRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const setData: React.Dispatch<React.SetStateAction<T | null>> = useCallback((action) => {
    setState(prev => ({
      ...prev,
      data: typeof action === 'function' ? (action as (prev: T | null) => T | null)(prev.data) : action,
    }));
  }, []);

  const mutate = useCallback((updater: (prev: T | null) => T | null) => {
    setState(prev => ({ ...prev, data: updater(prev.data) }));
  }, []);

  return {
    ...state,
    refetch: fetchData,
    setData,
    mutate,
  };
}

/**
 * Hook for mutations (POST/PUT/DELETE) with loading state.
 */
export function useMutation<TInput, TOutput>(
  mutationFn: (input: TInput) => Promise<TOutput>
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (input: TInput): Promise<TOutput | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await mutationFn(input);
      setIsLoading(false);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      setIsLoading(false);
      return null;
    }
  }, [mutationFn]);

  return { execute, isLoading, error };
}
