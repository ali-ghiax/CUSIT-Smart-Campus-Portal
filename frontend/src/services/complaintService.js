import api from './api';

export const complaintService = {
  create: (payload) => api.post('/complaints', payload),
  my: () => api.get('/complaints/my'),
  all: (params = {}) => api.get('/complaints', { params }),
  updateStatus: (id, payload) => api.patch(`/complaints/${id}/status`, payload),
  remove: (id) => api.delete(`/complaints/${id}`),
};
