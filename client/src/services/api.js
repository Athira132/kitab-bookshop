import axios from 'axios';

//const API = axios.create({ baseURL: 'http://localhost:5000/api' });
const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
// Attach staff token (if present) to every outgoing request.
// Token lives in sessionStorage so it clears when the browser/tab closes.
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('kitab_staff_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the staff token is invalid/expired, clear it and bounce to staff login.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && sessionStorage.getItem('kitab_staff_token')) {
      sessionStorage.removeItem('kitab_staff_token');
      if (window.location.pathname.startsWith('/staff')) {
        window.location.href = '/staff/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
