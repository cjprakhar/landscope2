import axios from 'axios';

const TOKEN_KEY = 'landscope_token';
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const api = axios.create({ baseURL: API_URL, timeout: 20000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    let message = error.response?.data?.message;
    if (!error.response) {
      message =
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond. If it is waking up from sleep, try again in a moment.'
          : 'Cannot reach the LandScope server. Check your connection or that the backend is running.';
    }
    // Expired / invalid session: tell AuthContext to log out.
    if (status === 401 && tokenStore.get() && !error.config?.url?.startsWith('/auth/login')) {
      tokenStore.clear();
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    const err = new Error(message || 'Something went wrong. Please try again.');
    err.status = status;
    err.details = error.response?.data?.details;
    return Promise.reject(err);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.user),
};

export const localityService = {
  list: (params) => api.get('/localities', { params }).then((r) => r.data.data),
  get: (idOrSlug) => api.get(`/localities/${encodeURIComponent(idOrSlug)}`).then((r) => r.data.data),
  search: (q) => api.get('/localities/search', { params: { q } }).then((r) => r.data.data),
  compare: (first, second) => api.get('/localities/compare', { params: { first, second } }).then((r) => r.data.data),
  create: (data) => api.post('/localities', data).then((r) => r.data.data),
  update: (id, data) => api.put(`/localities/${id}`, data).then((r) => r.data.data),
  remove: (id) => api.delete(`/localities/${id}`).then((r) => r.data),
};

export const favoriteService = {
  list: () => api.get('/favorites').then((r) => r.data),
  add: (id) => api.post(`/favorites/${id}`).then((r) => r.data),
  remove: (id) => api.delete(`/favorites/${id}`).then((r) => r.data),
  check: (id) => api.get(`/favorites/check/${id}`).then((r) => r.data.favorited),
};

export const adminService = {
  stats: () => api.get('/admin/stats').then((r) => r.data.data),
  users: () => api.get('/admin/users').then((r) => r.data.data),
  localities: () => api.get('/admin/localities').then((r) => r.data.data),
};

export default api;
