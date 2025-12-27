import axios from 'axios';

// Change this to your backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor for error handling
api.interceptors.request.use(
  (config) => {
    // Add auth token here if needed
    // const token = localStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.message);
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// Menu API
export const menuAPI = {
  getAll: () => api.get('/menu'),
  getById: (id) => api.get(`/menu/${id}`),
  create: (data) => api.post('/menu', data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  delete: (id) => api.delete(`/menu/${id}`),
  getByCategory: (category) => api.get(`/menu/category/${category}`),
};

// Category API
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Order API - FIXED
export const orderAPI = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  getByTable: (tableNumber) => api.get(`/orders/table/${tableNumber}`), // FIXED
  create: (orderData) => api.post('/orders', orderData),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  archive: (id) => api.patch(`/orders/${id}/archive`), // FIXED
  getArchived: (params = {}) => api.get('/orders/archived/all', { params }), // NEW
};

// Table API
export const tableAPI = {
  getAll: () => api.get('/tables'),
  getById: (id) => api.get(`/tables/${id}`),
  getByNumber: (tableNumber) => api.get(`/tables/${tableNumber}`),
  create: (data) => api.post('/tables', data),
  createBulk: (count) => api.post('/tables/bulk', { count }),
  update: (id, data) => api.put(`/tables/${id}`, data),
  delete: (id) => api.delete(`/tables/${id}`),
  updateStatus: (id, isOccupied) => api.patch(`/tables/${id}/status`, { isOccupied }),
  freeTable: (tableNumber) => api.patch(`/tables/${tableNumber}/free`),
};

// Billing API - FIXED
export const billingAPI = {
  getAll: (params = {}) => api.get('/bills', { params }),
  getById: (id) => api.get(`/bills/${id}`),
  getByTable: (tableNumber) => api.get(`/bills/table/${tableNumber}`), // FIXED
  generateByOrder: (orderId, data = {}) => api.post(`/bills/generate/${orderId}`, data), // ORIGINAL
  generateByTable: (tableNumber, data = {}) => api.post(`/bills/generate/table/${tableNumber}`, data), // NEW
  processPayment: (billId, paymentData) => api.post(`/bills/pay/${billId}`, paymentData), // FIXED
};

// Revenue/Analytics API
export const revenueAPI = {
  getAll: (params = {}) => api.get('/revenue', { params }),
  getDaily: (date) => api.get(`/revenue/daily/${date}`),
  getMonthly: (year, month) => api.get(`/revenue/monthly/${year}/${month}`),
  getBestSellers: (params = {}) => api.get('/revenue/best-sellers', { params }),
  getTablePerformance: (params = {}) => api.get('/revenue/table-performance', { params }),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health', { baseURL: API_BASE_URL.replace('/api', '') }),
};

export default api;