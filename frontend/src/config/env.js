export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'CareCircle',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api',
  apiTimeout: Number(import.meta.env.VITE_API_TIMEOUT) || 15000,
  isDevelopment: import.meta.env.DEV,
};
