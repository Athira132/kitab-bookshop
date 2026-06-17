import API from './api';

export const staffLogin = (username, password) =>
  API.post('/auth/staff-login', { username, password });

export const isStaffLoggedIn = () => Boolean(sessionStorage.getItem('kitab_staff_token'));

export const setStaffToken = (token) => sessionStorage.setItem('kitab_staff_token', token);

export const staffLogout = () => sessionStorage.removeItem('kitab_staff_token');
