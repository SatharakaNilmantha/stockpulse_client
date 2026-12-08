import axios from 'axios';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

let derivedOrigin = 'http://localhost:8080';
try {
  derivedOrigin = new URL(API_BASE_URL).origin;
} catch {
  // Relative base URL in proxy setups falls back to empty origin
  derivedOrigin = '';
}
export const API_ORIGIN = derivedOrigin;

/**
 * Resolve backend asset/image URLs such as `/uploads/products/...`
 * against the gateway origin while preserving full URLs or data URIs.
 */
export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return API_ORIGIN ? `${API_ORIGIN}${cleanPath}` : cleanPath;
}

/**
 * Extract a human-readable error message from Axios/Spring error responses.
 */
export function extractApiError(err, fallback = 'Request failed. Please try again.') {
  const data = err?.response?.data;
  if (typeof data === 'string' && data.trim()) return data.trim();
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) return data.message;
    if (typeof data.error === 'string' && data.error.trim()) return data.error;
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.map((e) => e.defaultMessage || e.message || String(e)).join(', ');
    }
  }
  return err?.message || fallback;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

function notifyRefreshSubscribers(newToken, error = null) {
  refreshSubscribers.forEach((cb) => cb(newToken, error));
  refreshSubscribers = [];
}

function clearStoredAuth() {
  localStorage.removeItem('sp-token');
  localStorage.removeItem('sp-refresh-token');
  localStorage.removeItem('sp-user');
  window.dispatchEvent(new CustomEvent('sp-auth-expired'));
}

api.interceptors.request.use((config) => {
  // Prevent accidental /api/api/... when baseURL already ends with /api
  if (typeof config.url === 'string' && API_BASE_URL.endsWith('/api') && config.url.startsWith('/api/')) {
    config.url = config.url.slice(4);
  }

  const token = localStorage.getItem('sp-token');
  if (token && !config.headers?.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Let browser set multipart/form-data boundary automatically for FormData
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const reqUrl = originalRequest?.url || '';

    const isAuthEndpoint =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/auth/refresh');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      const refreshToken = localStorage.getItem('sp-refresh-token');
      if (!refreshToken) {
        clearStoredAuth();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((newToken, refreshErr) => {
            if (refreshErr || !newToken) {
              reject(refreshErr || error);
              return;
            }
            originalRequest._retry = true;
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshRes = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const data = refreshRes.data || {};
        if (!data.accessToken) {
          throw new Error('Refresh response missing accessToken');
        }

        localStorage.setItem('sp-token', data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem('sp-refresh-token', data.refreshToken);
        }

        window.dispatchEvent(new CustomEvent('sp-auth-refreshed', { detail: data }));
        notifyRefreshSubscribers(data.accessToken, null);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        notifyRefreshSubscribers(null, refreshErr);
        clearStoredAuth();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
