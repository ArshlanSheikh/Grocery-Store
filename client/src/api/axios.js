import axios from 'axios';

export const CUSTOMER_TOKEN_KEY = 'lps_customer_token';
export const ADMIN_TOKEN_KEY = 'lps_admin_token';

export const getActivePortal = (pathname = window.location.pathname) =>
  pathname.startsWith('/admin') ? 'admin' : 'customer';

export const getTabToken = (portal = getActivePortal()) => {
  try {
    return sessionStorage.getItem(portal === 'admin' ? ADMIN_TOKEN_KEY : CUSTOMER_TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setTabToken = (token, portal = getActivePortal()) => {
  try {
    const key = portal === 'admin' ? ADMIN_TOKEN_KEY : CUSTOMER_TOKEN_KEY;
    if (token) {
      sessionStorage.setItem(key, token);
    } else {
      sessionStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getTabToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export default api;
