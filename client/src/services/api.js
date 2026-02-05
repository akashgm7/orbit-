import axios from 'axios';
import { auth } from '../config/firebase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor to add Firebase Token
api.interceptors.request.use(async (config) => {
    const user = auth.currentUser;
    if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export const skillService = {
    getAll: () => api.get('/skills'),
    create: (data) => api.post('/skills', data),
    get: (id) => api.get(`/skills/${id}`),
    update: (id, data) => api.put(`/skills/${id}`, data),
    delete: (id) => api.delete(`/skills/${id}`),
};

export const analyticsService = {
    getOverview: () => api.get('/analytics/overview'),
};

export const logService = {
    create: (data) => api.post('/logs', data),
    get: (skillId) => api.get(`/logs?skillId=${skillId}&limit=1000`), // Fetch enough for calendar
};

export const todoService = {
    getAll: () => api.get('/todos'),
    create: (data) => api.post('/todos', data),
    update: (id, data) => api.put(`/todos/${id}`, data),
    delete: (id) => api.delete(`/todos/${id}`),
};

export default api;
