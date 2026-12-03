import apiClient from './apiClient';

export const caretakerService = {
  search: (params) => apiClient.get('/caretakers', { params }),
  getById: (id) => apiClient.get(`/caretakers/${id}`),
  getProfile: () => apiClient.get('/caretakers/profile'),
  updateProfile: (payload) => apiClient.put('/caretakers/profile', payload),
  downloadDocument: (documentId) =>
    apiClient.get(`/caretakers/documents/${documentId}/file`, {
      responseType: 'blob',
    }),
  getAvailability: () => apiClient.get('/caretakers/availability'),
  createAvailability: (payload) =>
    apiClient.post('/caretakers/availability', payload),
  updateAvailability: (id, payload) =>
    apiClient.put(`/caretakers/availability/${id}`, payload),
  deleteAvailability: (id) =>
    apiClient.delete(`/caretakers/availability/${id}`),
  getAvailabilityDates: () => apiClient.get('/caretakers/availability/dates'),
  createAvailabilityDate: (payload) =>
    apiClient.post('/caretakers/availability/dates', payload),
  updateAvailabilityDate: (id, payload) =>
    apiClient.put(`/caretakers/availability/dates/${id}`, payload),
  deleteAvailabilityDate: (id) =>
    apiClient.delete(`/caretakers/availability/dates/${id}`),
  getBookings: (params) => apiClient.get('/caretakers/bookings', { params }),
  acceptBooking: (id) =>
    apiClient.patch(`/caretakers/bookings/${id}/accept`),
  rejectBooking: (id) =>
    apiClient.patch(`/caretakers/bookings/${id}/reject`),
  completeBooking: (id) =>
    apiClient.patch(`/caretakers/bookings/${id}/complete`),
};
