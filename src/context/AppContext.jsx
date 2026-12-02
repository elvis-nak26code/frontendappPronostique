import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { get, post, SOCKET_URL } from '../api/client.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [configError, setConfigError] = useState('');
  const [dataVersion, setDataVersion] = useState(0);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('ep-theme') || 'light'; } catch { return 'light'; }
  });
  const [toasts, setToasts] = useState([]);
  const [admin, setAdmin] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('ep-admin') || 'null');
      if (stored?.role !== 'admin') {
        localStorage.removeItem('ep-admin-token');
        localStorage.removeItem('ep-admin');
        return null;
      }
      return stored;
    } catch { return null; }
  });
  const timers = useRef(new Map());

  const refreshConfig = useCallback(async () => {
    try {
      const data = await get('/config');
      setConfig(data.config);
      setConfigError('');
      return data.config;
    } catch (error) {
      setConfigError(error.normalizedMessage || 'Backend indisponible.');
      return null;
    }
  }, []);

  useEffect(() => { refreshConfig(); }, [refreshConfig]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('ep-theme', theme); } catch { /* noop */ }
  }, [theme]);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'], reconnectionAttempts: 5, timeout: 5000 });
    const onChange = () => setDataVersion((v) => v + 1);
    socket.on('matches:updated', onChange);
    socket.on('prediction:new', onChange);
    socket.on('coupon:new', onChange);
    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => { refreshConfig(); }, 120000);
    return () => clearInterval(interval);
  }, [refreshConfig]);

  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list, { id, message, type }]);
    const timer = setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
      timers.current.delete(id);
    }, 4500);
    timers.current.set(id, timer);
  }, []);

  const dismissToast = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await post('/admin/login', { email, password });
    if (data.admin?.role !== 'admin') {
      const error = new Error('Accès réservé à l’administrateur.');
      error.normalizedMessage = error.message;
      throw error;
    }
    localStorage.setItem('ep-admin-token', data.token);
    localStorage.setItem('ep-admin', JSON.stringify(data.admin));
    setAdmin(data.admin);
    return data.admin;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('ep-admin-token');
    localStorage.removeItem('ep-admin');
    setAdmin(null);
  }, []);

  // Une session admin est revalidée côté serveur : jeton périmé ou rôle modifié => déconnexion.
  useEffect(() => {
    if (!admin || admin.role !== 'admin') return undefined;
    let cancelled = false;
    get('/admin/me').catch(() => { if (!cancelled) logout(); });
    return () => { cancelled = true; };
  }, [admin, logout]);

  const value = useMemo(() => ({
    config, configError, refreshConfig, dataVersion,
    theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    toasts, toast, dismissToast,
    admin, isAdmin: admin?.role === 'admin', login, logout,
  }), [config, configError, refreshConfig, dataVersion, theme, toasts, toast, dismissToast, admin, login, logout]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
