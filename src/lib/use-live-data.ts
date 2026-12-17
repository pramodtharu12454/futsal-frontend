'use client';

import { useCallback, useEffect, useState } from 'react';

import { API_URL, apiFetch } from './api';

export function useLiveData<T>(path: string, pollInterval = 15000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await apiFetch<T>(path);
      setData(result);
      setError(null);
      setLastUpdated(new Date());
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Unable to load live data'
      );
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, pollInterval);

    const stream = new EventSource(`${API_URL}/matches/stream`);
    stream.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { type?: string };
        if (payload.type === 'connected') return;
      } catch {
        return;
      }
      refresh();
    };

    return () => {
      window.clearInterval(timer);
      stream.close();
    };
  }, [refresh, pollInterval]);

  return { data, error, loading, lastUpdated, refresh };
}
