import api from './api';

export const fypService = {
  createGroup: (payload) => api.post('/fyp/groups', payload),
  my: () => api.get('/fyp/my'),
  groups: () => api.get('/fyp/groups'),
  groupById: (id) => api.get(`/fyp/groups/${id}`),
  review: (id, payload) => api.patch(`/fyp/groups/${id}/review`, payload),
  assignSupervisor: (id, payload) => api.patch(`/fyp/groups/${id}/supervisor`, payload),
  createMilestone: (id, payload) => api.post(`/fyp/groups/${id}/milestones`, payload),
  updateMilestone: (id, payload) => api.patch(`/fyp/milestones/${id}`, payload),
  supervisors: () => api.get('/fyp/supervisors'),
};
