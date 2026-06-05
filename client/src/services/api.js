import axios from 'axios';
import { authStore } from '../stores/auth';

export const API_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
    baseURL: API_URL,
    timeout: 15000
});

api.interceptors.request.use((config) => {
    if (authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            authStore.clear();
        }
        return Promise.reject(error);
    }
);

export function apiMessage(error, fallback = 'Ошибка выполнения запроса.') {
    return error?.response?.data?.message || error?.message || fallback;
}
