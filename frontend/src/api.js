
import axios from "axios";

// ==========================================
// API BASE URL
// ==========================================

const LOCAL_API_URL = "http://127.0.0.1:8000/api";

const SERVER_API_URL =
  "https://invitation-wedding-bswv.onrender.com/api";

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

  // Render may need extra time to wake up
  timeout: import.meta.env.PROD ? 120000 : 30000,

  headers: {
    "Content-Type": "application/json",
  },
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
// HANDLE API ERRORS
// ==========================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    console.error("API ERROR:", {
      message: error.message,
      code: error.code,
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      response: error.response?.data,
    });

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
