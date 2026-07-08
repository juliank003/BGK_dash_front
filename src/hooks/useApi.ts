import { useState, useCallback } from 'react';
import type { AxiosError } from 'axios';

interface ApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export function useApi<T>() {
  const [state, setState] = useState<ApiState<T>>({ data: null, isLoading: false, error: null });

  const execute = useCallback(async (promise: Promise<{ data: { data?: T } }>) => {
    setState({ data: null, isLoading: true, error: null });
    try {
      const res = await promise;
      setState({ data: res.data.data ?? null, isLoading: false, error: null });
      return res.data.data ?? null;
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      const msg = axiosError.response?.data?.message ?? 'An error occurred.';
      setState({ data: null, isLoading: false, error: msg });
      throw err;
    }
  }, []);

  return { ...state, execute };
}

export function extractApiError(err: unknown): string {
  const axiosError = err as AxiosError<{ message?: string; errors?: Record<string, string[]> }>;
  if (axiosError.response?.data?.errors) {
    return Object.values(axiosError.response.data.errors).flat().join(' ');
  }
  return axiosError.response?.data?.message ?? 'An unexpected error occurred.';
}
