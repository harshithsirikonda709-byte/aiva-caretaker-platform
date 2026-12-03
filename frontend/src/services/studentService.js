import apiClient from './apiClient';

export const studentService = {
  getProfile: () => apiClient.get('/students/profile'),
  updateProfile: (payload) => apiClient.put('/students/profile', payload),
  getDashboard: () => apiClient.get('/students/dashboard'),
  getBookings: (params) => apiClient.get('/students/bookings', { params }),
  createBooking: (payload) => apiClient.post('/students/bookings', payload),
  cancelBooking: (bookingId) =>
    apiClient.patch(`/students/bookings/${bookingId}/cancel`),
};
