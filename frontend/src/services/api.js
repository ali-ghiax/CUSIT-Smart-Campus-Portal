import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cusit_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('cusit_token');
      localStorage.removeItem('cusit_user');
    }
    return Promise.reject(error);
  },
);

export const getErrorMessage = (error) => {
  const validation = error.response?.data?.errors?.[0]?.message;
  return validation || error.response?.data?.message || error.message || 'Something went wrong';
};

export default api;
