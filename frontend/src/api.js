
import axios from "axios";

// ==========================================
// API BASE URL
// ==========================================

const LOCAL_API_URL = "http://127.0.0.1:8000/api";

const SERVER_API_URL =
  "https://invitation-wedding-bswv.onrender.com/api";

// Automatically select API URL
const API_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL
  : import.meta.env.PROD
    ? SERVER_API_URL
    : LOCAL_API_URL;

// ==========================================
// AXIOS INSTANCE
// ==========================================

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// ==========================================
// ATTACH JWT TOKEN
// ==========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// HANDLE AUTHENTICATION ERRORS
// ==========================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("admin_token");

      const currentPath = window.location.pathname;

      if (
        currentPath.startsWith("/admin") &&
        currentPath !== "/admin/login"
      ) {
        window.location.href = "/admin/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
