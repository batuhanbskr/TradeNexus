// api.ts - API istemci konfigürasyonu

import axios from "axios";

const API_URL = "http://192.168.1.172:5001/api";

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Request interceptor - Authorization header ekle
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Token geçersizse logout yap
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token geçersiz, çıkış yap
      localStorage.removeItem("authToken");
      localStorage.removeItem("userId");
    }
    return Promise.reject(error);
  }
);

export default apiClient;
