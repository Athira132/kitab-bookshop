import API from './api';

export const getOrders = (params) => API.get('/orders', { params });
export const getOrder = (id) => API.get(`/orders/${id}`);
export const createOrder = (data) => API.post('/orders', data);
export const createStaffOrder = (data) => API.post('/orders/staff', data);
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}`, { status });
export const getDashboardStats = () => API.get('/orders/stats/dashboard');
