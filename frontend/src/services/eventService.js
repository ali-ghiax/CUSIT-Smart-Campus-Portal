import api from './api';

export const eventService = {
  create: (payload) => api.post('/events', payload),
  all: (params = {}) => api.get('/events', { params }),
  byId: (id) => api.get(`/events/${id}`),
  update: (id, payload) => api.put(`/events/${id}`, payload),
  remove: (id) => api.delete(`/events/${id}`),
  register: (id) => api.post(`/events/${id}/register`),
  myRegistrations: () => api.get('/events/my/registrations'),
  allRegistrations: (params = {}) => api.get('/events/registrations/all', { params }),
  registrations: (id) => api.get(`/events/${id}/registrations`),
};
