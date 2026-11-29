import apiClient from './apiClient';

/**
 * Placeholder service layer defining future REST API contracts for CareCircle.
 * These endpoints are wired through the configured Axios instance and ready
 * to connect once the backend service is implemented.
 */
export const careService = {
  getDashboardSummary: () => apiClient.get('/dashboard/summary'),

  getCareRecipients: (params) => apiClient.get('/care-recipients', { params }),
  getCareRecipientById: (id) => apiClient.get(`/care-recipients/${id}`),
  createCareRecipient: (payload) => apiClient.post('/care-recipients', payload),

  getCaregivers: (params) => apiClient.get('/caregivers', { params }),
  inviteCaregiver: (payload) => apiClient.post('/caregivers/invite', payload),

  getShifts: (params) => apiClient.get('/shifts', { params }),
  createShift: (payload) => apiClient.post('/shifts', payload),
  updateShiftStatus: (id, status) => apiClient.patch(`/shifts/${id}`, { status }),

  getMedications: (params) => apiClient.get('/medications', { params }),
  logMedicationDose: (id, payload) =>
    apiClient.post(`/medications/${id}/doses`, payload),

  getCareLogs: (params) => apiClient.get('/care-logs', { params }),
  createCareLog: (payload) => apiClient.post('/care-logs', payload),
};
