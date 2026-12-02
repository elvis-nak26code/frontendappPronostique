import { useCallback, useEffect, useState } from 'react';
import { get } from './api/client.js';
import { useApp } from './context/AppContext.jsx';

/** Charge une ressource API et la recharge automatiquement en cas de mise à jour temps réel. */
export function useApiData(path, params = {}, { autoRefresh = false, skip = false } = {}) {
  const { dataVersion, config } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState('');
  const [nonce, setNonce] = useState(0);
  const key = JSON.stringify(params);

  useEffect(() => {
    if (skip) return undefined;
    let alive = true;
    setLoading(true);
    setError('');
    get(path, typeof key === 'string' ? JSON.parse(key) : {})
      .then((result) => { if (alive) setData(result); })
      .catch((e) => { if (alive) setError(e.normalizedMessage || 'Chargement impossible.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [path, key, dataVersion, nonce, skip]);

  useEffect(() => {
    if (!autoRefresh || skip) return undefined;
    const seconds = Math.max(15, Number(config?.refreshSeconds) || 30);
    const timer = setInterval(() => setNonce((n) => n + 1), seconds * 1000);
    return () => clearInterval(timer);
  }, [autoRefresh, skip, config?.refreshSeconds]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { data, loading, error, reload, setData };
}

export function useDebounced(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
