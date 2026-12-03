import apiClient from './apiClient';

export const adminService = {
  getDashboard: () => apiClient.get('/admin/dashboard'),
  getStudents: (params) => apiClient.get('/admin/students', { params }),
  getStudent: (id) => apiClient.get(`/admin/students/${id}`),
  setUserActive: (id, isActive) =>
    apiClient.patch(`/admin/users/${id}/status`, { isActive }),
  getCaretakers: (params) =>
    apiClient.get('/admin/caretakers', { params }),
  getCaretaker: (id) => apiClient.get(`/admin/caretakers/${id}`),
  setCaretakerVerification: (id, status) =>
    apiClient.patch(`/admin/caretakers/${id}/verification`, { status }),
  setDocumentStatus: (id, status) =>
    apiClient.patch(`/admin/caretakers/documents/${id}/status`, { status }),
  getBookings: (params) => apiClient.get('/admin/bookings', { params }),
  setBookingStatus: (id, status) =>
    apiClient.patch(`/admin/bookings/${id}/status`, { status }),
  getReviews: (params) => apiClient.get('/admin/reviews', { params }),
  setReviewVisibility: (id, isVisible) =>
    apiClient.patch(`/admin/reviews/${id}/visibility`, { isVisible }),
  getComplaints: (params) => apiClient.get('/admin/complaints', { params }),
  updateComplaint: (id, payload) =>
    apiClient.patch(`/admin/complaints/${id}`, payload),
};
