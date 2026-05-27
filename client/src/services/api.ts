import axios from 'axios';

const api = axios.create({
  baseURL: '', // Handled by Vite proxy in development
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
