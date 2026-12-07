
import axios from "axios";

// =====================================================
// API BASE URL
// =====================================================

const LOCAL_API_URL = "http://127.0.0.1:8000/api";

const SERVER_API_URL =
  "https://invitation-wedding-bswv.onrender.com/api";

const API_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL
  : import.meta.env.PROD
    ? SERVER_API_URL
    : LOCAL_API_URL;

// =====================================================
// AXIOS INSTANCE
// =====================================================

const api = axios.create({
  baseURL: API_URL,
  timeout: import.meta.env.PROD ? 120000 : 30000,
});

// =====================================================
// REQUEST INTERCEPTOR
// JWT AUTHENTICATION + CONTENT TYPE
// =====================================================

api.interceptors.request.use(
  (config) => {
    // -----------------------------------------------
    // JWT TOKEN
    // -----------------------------------------------

    const token = localStorage.getItem("admin_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // -----------------------------------------------
    // FORM DATA HANDLING
    // -----------------------------------------------

    const isFormData =
      typeof FormData !== "undefined" &&
      config.data instanceof FormData;

    if (isFormData) {
      // Remove manually assigned Content-Type.
      // Axios/browser will generate multipart boundary.
      if (typeof config.headers.delete === "function") {
        config.headers.delete("Content-Type");
      } else {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    }

    // -----------------------------------------------
    // REQUEST DEBUG
    // -----------------------------------------------

    console.log("[API REQUEST]", {
      method: config.method,
      url: `${config.baseURL || ""}${config.url || ""}`,
      isFormData,
      contentType:
        config.headers.get?.("Content-Type") ||
        config.headers["Content-Type"] ||
        undefined,
      hasToken: Boolean(token),
    });

    return config;
  },

  (error) => {
    console.error("[API REQUEST INTERCEPTOR ERROR]", error);
    return Promise.reject(error);
  }
);

// =====================================================
// RESPONSE INTERCEPTOR
// =====================================================

api.interceptors.response.use(
  (response) => {
    console.log("[API RESPONSE]", {
      method: response.config?.method,
      url: response.config?.url,
      status: response.status,
    });

    return response;
  },

  (error) => {
    const status = error.response?.status;

    console.error("[API ERROR]", {
      message: error.message,
      code: error.code,
      url: error.config?.url,
      method: error.config?.method,
      status,
      response: error.response?.data,
    });

    // -----------------------------------------------
    // UNAUTHORIZED
    // -----------------------------------------------

    if (status === 401) {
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

// =====================================================
// EXPORT API
// =====================================================

export default api;
