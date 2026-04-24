import axios from 'axios';

const rawApiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_BASE_URL = /^https?:\/\//i.test(rawApiBaseUrl) ? rawApiBaseUrl : `https://${rawApiBaseUrl}`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  const requestUrl = `${config.baseURL || ''}${config.url || ''}`;
  console.log(`[VoteChain API] ${method} ${requestUrl}`);
  return config;
});

export const setAuthToken = (token) => {
  if (!token) {
    delete api.defaults.headers.common.Authorization;
    return;
  }

  api.defaults.headers.common.Authorization = `Bearer ${token}`;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Request failed';
    const method = (error.config?.method || 'get').toUpperCase();
    console.error(`[VoteChain API] ${method} ${error.config?.baseURL || ''}${error.config?.url || ''} failed: ${message}`);
    return Promise.reject(new Error(message));
  }
);

export default api;
