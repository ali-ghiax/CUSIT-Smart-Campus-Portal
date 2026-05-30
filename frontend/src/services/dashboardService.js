import api from './api';

export const dashboardService = {
  admin: () => api.get('/dashboard/admin'),
  student: () => api.get('/dashboard/student'),
};
