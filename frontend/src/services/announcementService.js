import api from './api';

export const announcementService = {
  create: (payload) => api.post('/announcements', payload),
  all: () => api.get('/announcements'),
  update: (id, payload) => api.put(`/announcements/${id}`, payload),
  markRead: (id) => api.patch(`/announcements/${id}/read`),
  remove: (id) => api.delete(`/announcements/${id}`),
};
