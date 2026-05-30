import api from './api';

export const userService = {
  students: (params = {}) => api.get('/users/students', { params }),
};
