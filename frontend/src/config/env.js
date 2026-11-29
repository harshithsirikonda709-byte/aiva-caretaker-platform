export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'CareCircle',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  apiTimeout: Number(import.meta.env.VITE_API_TIMEOUT) || 15000,
  isDevelopment: import.meta.env.DEV,
};
