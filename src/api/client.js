import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = new URL(API_URL).origin;

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('ep-admin-token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch { /* localStorage indisponible */ }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message
      || (error.code === 'ECONNABORTED' ? 'Le serveur met trop de temps à répondre.' : null)
      || (error.request ? 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.' : error.message);
    error.normalizedMessage = message;
    if ([401, 403].includes(error.response?.status) && window.location.pathname.startsWith('/admin')) {
      // Le composant d'administration décide de la redirection.
      window.dispatchEvent(new CustomEvent('ep:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export const get = (path, params) => api.get(path, { params }).then((r) => r.data);
export const post = (path, body) => api.post(path, body).then((r) => r.data);
export const put = (path, body) => api.put(path, body).then((r) => r.data);
export const del = (path) => api.delete(path).then((r) => r.data);

export default api;
