import axios from 'axios';

// Припускаю, що у тебе є якийсь спосіб отримати токен, наприклад з localStorage
const getToken = () => localStorage.getItem('token');

// База API: у дев-режимі напряму на бекенд, у проді — відносно (через nginx)
const isDev = typeof window !== 'undefined' && window.location.port === '3000';
const baseURL = isDev ? 'http://localhost:5050/api' : '/api';

const api = axios.create({ baseURL });

// Додаємо interceptor, щоб підставляти токен в заголовок Authorization
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Глобальна обробка 401/403: авто-логаут і редірект на /login без циклів
let isRedirectingToLogin = false;
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    // ТІЛЬКИ 401 → чистимо токен і ведемо на /login. 403 не чіпаємо (показуємо помилку на сторінці).
    if (status === 401 && !requestUrl.includes('/auth/login')) {
      try {
        localStorage.removeItem('token');
      } catch {}
      delete api.defaults.headers.common['Authorization'];
      if (typeof window !== 'undefined' && window.location.pathname !== '/login' && !isRedirectingToLogin) {
        isRedirectingToLogin = true;
        window.location.assign('/login');
        setTimeout(() => { isRedirectingToLogin = false; }, 3000);
      }
    }
    return Promise.reject(error);
  }
);

export default api;