import axios from 'axios';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

// Volunteer APIs
export const VolunteerAPI = {
  signup: (data) => axios.post(`${API_BASE_URL}/volunteer/signup`, data),
  login: (data) => axios.post(`${API_BASE_URL}/volunteer/login`, data),
  getProfile: (id, token) => axios.get(`${API_BASE_URL}/volunteer/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
};

// VLE APIs
export const VLEAPI = {
  create: (data, token) => axios.post(`${API_BASE_URL}/vle/register`, data, { headers: { Authorization: `Bearer ${token}` } }),
  getAll: (token) => axios.get(`${API_BASE_URL}/vle`, { headers: { Authorization: `Bearer ${token}` } }),
  getById: (id, token) => axios.get(`${API_BASE_URL}/vle/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => axios.put(`${API_BASE_URL}/vle/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => axios.delete(`${API_BASE_URL}/vle/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
};

// Machines APIs
export const MachinesAPI = {
  create: (data, token) => axios.post(`${API_BASE_URL}/machines`, data, { headers: { Authorization: `Bearer ${token}` } }),
  getAll: (token) => axios.get(`${API_BASE_URL}/machines`, { headers: { Authorization: `Bearer ${token}` } }),
  getById: (id, token) => axios.get(`${API_BASE_URL}/machines/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => axios.put(`${API_BASE_URL}/machines/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => axios.delete(`${API_BASE_URL}/machines/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
};

// Orders APIs
export const OrdersAPI = {
  create: (data, token) => axios.post(`${API_BASE_URL}/orders`, data, { headers: { Authorization: `Bearer ${token}` } }),
  getAll: (token) => axios.get(`${API_BASE_URL}/orders`, { headers: { Authorization: `Bearer ${token}` } }),
  getById: (id, token) => axios.get(`${API_BASE_URL}/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => axios.put(`${API_BASE_URL}/orders/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => axios.delete(`${API_BASE_URL}/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
};
