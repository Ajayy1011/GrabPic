import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60s timeout for batch AI tasks
});

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('grabpic_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Auth Expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if checking auth status on initial load
      if (!error.config.url.includes('/auth/me')) {
        localStorage.removeItem('grabpic_token');
        localStorage.removeItem('grabpic_user');
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// API Service Modules
export const authApi = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  getMe: () => apiClient.get('/auth/me'),
};

export const userFaceApi = {
  uploadReferenceFace: (formData, onProgress) =>
    apiClient.post('/users/me/reference-face', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    }),
  getReferenceFace: () => apiClient.get('/users/me/reference-face'),
};

export const eventApi = {
  createEvent: (data) => apiClient.post('/events', data),
  getUserEvents: () => apiClient.get('/events'),
  getEventById: (id) => apiClient.get(`/events/${id}`),
  joinEvent: (data) => apiClient.post('/events/join', data),
  getEventParticipants: (id) => apiClient.get(`/events/${id}/participants`),
};

export const photoApi = {
  uploadPhotos: (eventId, formData, onProgress) =>
    apiClient.post(`/events/${eventId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    }),
  getEventPhotos: (eventId, params) =>
    apiClient.get(`/events/${eventId}/photos`, { params }),
  deletePhoto: (eventId, photoId) =>
    apiClient.delete(`/events/${eventId}/photos/${photoId}`),
};

export const galleryApi = {
  getPersonalGallery: (eventId, threshold) =>
    apiClient.get(`/events/${eventId}/gallery`, {
      params: threshold !== undefined ? { threshold } : {},
    }),
};

export default apiClient;
