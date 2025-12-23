/**
 * Enhanced API Client with proper interceptors and error handling.
 */
import axios, { AxiosError } from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAppStore } from './store';

const API_URL = import.meta.env.VITE_API_URL || '';

// Create axios instance with defaults
export const api: AxiosInstance = axios.create({
    baseURL: `${API_URL}/api/v1`,
    withCredentials: true, // Required for HTTP-only cookies
    timeout: 30000, // 30 second timeout
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - attach auth token if using localStorage fallback
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // For non-cookie auth scenarios, try to get token from localStorage
        const token = localStorage.getItem('access_token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ error: string; message: string }>) => {
        const status = error.response?.status;
        const errorData = error.response?.data;

        // Handle 401 Unauthorized - redirect to login
        if (status === 401) {
            const { logout } = useAppStore.getState();
            logout();
            localStorage.removeItem('access_token');

            // Only redirect if not already on login page
            if (!window.location.pathname.includes('/login')) {
                console.log('Values of 401 interceptor redirecting to login from', window.location.pathname);
                window.location.href = '/login';
            }
        }

        // Handle 503 Service Unavailable (AI timeout, etc.)
        if (status === 503) {
            console.error('Service unavailable:', errorData?.message);
        }

        // Return a more structured error
        return Promise.reject({
            status,
            type: errorData?.error || 'UNKNOWN_ERROR',
            message: errorData?.message || error.message || 'An unexpected error occurred',
            original: error
        });
    }
);

// ============================================
// API Functions
// ============================================

export const authApi = {
    login: async (email: string, password: string) => {
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);
        return api.post('/auth/login', formData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
    },
    register: async (email: string, password: string) => {
        return api.post('/auth/register', { email, password });
    },
    logout: async () => {
        return api.post('/auth/logout');
    },
    getMe: async () => {
        return api.get('/users/me');
    },
};

export const usersApi = {
    getMe: () => api.get('/users/me'),
    updateProfile: (data: { email?: string; profile_picture?: string; full_name?: string }) =>
        api.patch('/users/me', data),
    changePassword: (old_password: string, new_password: string) =>
        api.post('/users/change-password', { old_password, new_password }),
    checkIn: () => api.post('/users/check-in'),
    deleteAccount: () => api.delete('/users/me'),
};

export const booksApi = {
    list: () => api.get('/books/'),
    get: (id: number) => api.get(`/books/${id}`),
    create: (title: string) => api.post('/books/', { title }),
    update: (id: number, title: string) => api.patch(`/books/${id}`, { title }),
    delete: (id: number) => api.delete(`/books/${id}`),
};

export const notesApi = {
    list: (bookId?: number) => {
        const params = bookId ? { book_id: bookId } : {};
        return api.get('/notes/', { params });
    },
    get: (id: number) => api.get(`/notes/${id}`),
    create: (data: {
        title?: string;
        content?: string;
        order_index: string;
        book_id?: number
    }) => api.post('/notes/', data),
    update: (id: number, data: Partial<{ title: string; content: string }>) =>
        api.patch(`/notes/${id}`, data),
    reorder: (id: number, new_order_index: string, expected_version: number) =>
        api.post(`/notes/${id}/reorder`, { new_order_index, expected_version }),
    delete: (id: number) => api.delete(`/notes/${id}`),
    uploadPdf: (file: File, bookId?: number) => {
        const formData = new FormData();
        formData.append('file', file);
        if (bookId) formData.append('book_id', bookId.toString());
        return api.post('/notes/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000, // 60s for upload
        });
    },
};

// Export types for API responses
export interface ApiError {
    status: number;
    type: string;
    message: string;
    original?: AxiosError;
}
