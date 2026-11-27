import axios from 'axios';
import { env } from '../config/env';

const AUTH_STORAGE_KEY = 'carecircle_auth_token';

/**
 * Shared Axios instance for all CareCircle backend requests.
 * Backend endpoints are not implemented yet; service layers can
 * gracefully fall back to local UI preview data until connected.
 */
const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeout,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalizedError = {
      status: error.response?.status ?? 0,
      code: error.code || 'API_ERROR',
      message:
        error.response?.data?.message ||
        error.message ||
        'Unable to reach the CareCircle server.',
      details: error.response?.data?.errors ?? null,
    };

    if (normalizedError.status === 401) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    return Promise.reject(normalizedError);
  },
);

export function setAuthToken(token) {
  if (token) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export default apiClient;
