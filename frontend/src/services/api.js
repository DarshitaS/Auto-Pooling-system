import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/user/me')
};

// Ride API calls
export const rideAPI = {
  createRideRequest: (rideData) => api.post('/rides/request', rideData),
  getMyRides: () => api.get('/rides/my')
};

// Pool API calls
export const poolAPI = {
  matchToPool: () => api.post('/pools/match'),
  getMyPools: () => api.get('/pools/my')
};

// Chat API calls
export const chatAPI = {
  getChatHistory: (poolId) => api.get(`/chat/pool/${poolId}`)
};

export default api;
