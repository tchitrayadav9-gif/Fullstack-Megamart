import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '', // Points to the backend API in production
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT token in Request Headers
api.interceptors.request.use(
  (config) => {
    const userInfoRaw = localStorage.getItem('userInfo');
    if (userInfoRaw) {
      const userInfo = JSON.parse(userInfoRaw);
      if (userInfo.token) {
        config.headers.Authorization = `Bearer ${userInfo.token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
