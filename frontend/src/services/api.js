import axios from 'axios';

const API = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL || ''}/api`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hai_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (err) => Promise.reject(err)
);

// Handle auth errors globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('hai_token');

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me')
};

export const dashboardAPI = {
  getStats: () => API.get('/dashboard/stats')
};

export const predictionAPI = {
  checkSymptoms: (data) => API.post('/predict/symptoms', data),
  getHistory: () => API.get('/predict/history'),
  getById: (id) => API.get(`/predict/${id}`)
};

export const vitalsAPI = {
  add: (data) => API.post('/vitals', data),
  getAll: () => API.get('/vitals'),
  getLatest: () => API.get('/vitals/latest')
};

export const appointmentsAPI = {
  create: (data) => API.post('/appointments', data),
  getAll: () => API.get('/appointments'),
  getLast: () => API.get('/appointments/last'),
  update: (id, data) => API.put(`/appointments/${id}`, data),
  delete: (id) => API.delete(`/appointments/${id}`)
};

export const aiAssistantAPI = {
  chat: (message) => API.post('/ai/chat', { message })
};

export const profileAPI = {
  get: () => API.get('/profile'),
  update: (data) => API.put('/profile', data)
};

export const medicationsAPI = {
  getAll: () => API.get('/medications'),
  add: (data) => API.post('/medications', data),
  delete: (id) => API.delete(`/medications/${id}`)
};

export default API;