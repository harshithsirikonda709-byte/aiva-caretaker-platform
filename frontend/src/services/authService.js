import apiClient from './apiClient';

export const authService = {
  login: (payload) => apiClient.post('/auth/login', payload),
  registerStudent: (payload) =>
    apiClient.post('/auth/register/student', payload),
  registerCaretaker: (payload) =>
    apiClient.post('/auth/register/caretaker', payload),
  getCurrentUser: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
};
