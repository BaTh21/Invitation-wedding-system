
import axios from "axios";

// =====================================================
// 1. API BASE URL
// =====================================================

const LOCAL_API_URL = "http://127.0.0.1:8000/api";

const SERVER_API_URL =
  "https://invitation-wedding-bswv.onrender.com/api";

const ENV_API_URL = (
  import.meta.env.VITE_API_URL || ""
).trim();

const RAW_API_URL = ENV_API_URL
  ? ENV_API_URL
  : import.meta.env.PROD
    ? SERVER_API_URL
    : LOCAL_API_URL;

// Normalize URL
const API_URL = RAW_API_URL.replace(/\/+$/, "");

// =====================================================
// 2. TIMEOUT CONFIGURATION
// =====================================================

export const API_TIMEOUT = 180000;

export const API_UPLOAD_TIMEOUT = 300000;

const DEFAULT_TIMEOUT = API_TIMEOUT;
const UPLOAD_TIMEOUT = API_UPLOAD_TIMEOUT;

// =====================================================
// 3. AXIOS INSTANCE
// =====================================================

const api = axios.create({
  baseURL: API_URL,
  timeout: DEFAULT_TIMEOUT,

  headers: {
    Accept: "application/json",
  },
});

// =====================================================
// 4. API CONFIGURATION LOG
// =====================================================

console.log("[API CONFIGURATION]", {
  mode: import.meta.env.MODE,
  production: import.meta.env.PROD,
  envApiUrl: ENV_API_URL || "Not configured",
  finalApiUrl: API_URL,
  defaultTimeout: DEFAULT_TIMEOUT,
  uploadTimeout: UPLOAD_TIMEOUT,
});

// =====================================================
// 5. HELPER FUNCTIONS
// =====================================================

export const getApiBaseURL = () => API_URL;

const getFullURL = (config = {}) => {
  const baseURL = config.baseURL || API_URL;
  const url = config.url || "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${baseURL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
};

// -----------------------------------------------------
// CANCELED ERROR
// -----------------------------------------------------

export const isCanceledError = (error) => {
  return (
    axios.isCancel(error) ||
    error?.code === "ERR_CANCELED" ||
    error?.name === "CanceledError" ||
    error?.name === "AbortError" ||
    error?.config?.signal?.aborted === true
  );
};

// -----------------------------------------------------
// TIMEOUT ERROR
// -----------------------------------------------------

export const isTimeoutError = (error) => {
  return (
    error?.code === "ECONNABORTED" ||
    error?.code === "ETIMEDOUT"
  );
};

// -----------------------------------------------------
// NETWORK ERROR
// -----------------------------------------------------

export const isNetworkError = (error) => {
  return (
    !error?.response &&
    !isTimeoutError(error) &&
    !isCanceledError(error)
  );
};

// =====================================================
// 6. TOKEN HELPER
// =====================================================

const getAdminToken = () => {
  try {
    if (typeof window === "undefined") {
      return null;
    }

    return localStorage.getItem("admin_token");
  } catch (error) {
    console.warn(
      "[API TOKEN ACCESS WARNING]",
      error?.message
    );

    return null;
  }
};

// =====================================================
// 7. REQUEST INTERCEPTOR
// =====================================================

api.interceptors.request.use(
  (config) => {
    // -------------------------------------------------
    // REQUEST START TIME
    // -------------------------------------------------

    config.metadata = {
      ...config.metadata,
      startTime: Date.now(),
    };

    // -------------------------------------------------
    // ADMIN TOKEN
    // -------------------------------------------------

    const token = getAdminToken();

    // Attach token only when available.
    // Public API requests can work without token.
    if (token) {
      config.headers = config.headers || {};

      config.headers.Authorization =
        `Bearer ${token}`;
    }

    // -------------------------------------------------
    // FORM DATA
    // -------------------------------------------------

    const isFormData =
      typeof FormData !== "undefined" &&
      config.data instanceof FormData;

    if (isFormData) {
      if (
        typeof config.headers?.delete === "function"
      ) {
        config.headers.delete("Content-Type");
      } else if (config.headers) {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    }

    // -------------------------------------------------
    // REQUEST LOG
    // -------------------------------------------------

    console.log("[API REQUEST]", {
      method: config.method?.toUpperCase(),
      baseURL: config.baseURL,
      url: config.url,
      fullURL: getFullURL(config),
      timeout: config.timeout,
      isFormData,
      hasToken: Boolean(token),
      hasSignal: Boolean(config.signal),
      signalAborted: config.signal?.aborted || false,
    });

    return config;
  },

  (error) => {
    console.error(
      "[API REQUEST INTERCEPTOR ERROR]",
      error
    );

    return Promise.reject(error);
  }
);

// =====================================================
// 8. RESPONSE INTERCEPTOR
// =====================================================

api.interceptors.response.use(
  (response) => {
    const startTime =
      response.config?.metadata?.startTime;

    const duration = startTime
      ? `${Date.now() - startTime}ms`
      : "Unknown";

    console.log("[API RESPONSE]", {
      method: response.config?.method?.toUpperCase(),
      url: response.config?.url,
      fullURL: getFullURL(response.config),
      status: response.status,
      duration,
    });

    return response;
  },

  (error) => {
    const config = error?.config || {};

    // -------------------------------------------------
    // 1. CANCELED REQUEST
    // -------------------------------------------------

    if (isCanceledError(error)) {
      console.debug("[API REQUEST CANCELED]", {
        method: config.method?.toUpperCase(),
        url: config.url,
        fullURL: getFullURL(config),
        code: error.code,
      });

      return Promise.reject(error);
    }

    // -------------------------------------------------
    // 2. ERROR DETAILS
    // -------------------------------------------------

    const status = error?.response?.status;

    const startTime = config.metadata?.startTime;

    const duration = startTime
      ? `${Date.now() - startTime}ms`
      : "Unknown";

    const timeout = isTimeoutError(error);

    const networkError = isNetworkError(error);

    const errorDetails = {
      message: error?.message,
      name: error?.name,
      code: error?.code,

      method: config.method?.toUpperCase(),

      baseURL: config.baseURL,
      url: config.url,

      fullURL: getFullURL(config),

      timeout: config.timeout,

      duration,

      status,

      response: error?.response?.data,

      isNetworkError: networkError,
      isTimeout: timeout,
      isCanceled: false,
    };

    console.error("[API ERROR]", errorDetails);

    // -------------------------------------------------
    // 3. UNAUTHORIZED
    // -------------------------------------------------

    if (status === 401) {
      const currentPath =
        typeof window !== "undefined"
          ? window.location.pathname
          : "";

      // Redirect only Admin pages.
      if (
        currentPath.startsWith("/admin") &&
        currentPath !== "/admin/login"
      ) {
        console.warn(
          "[API AUTH] Admin session expired."
        );

        try {
          localStorage.removeItem("admin_token");
        } catch (storageError) {
          console.warn(
            "[API AUTH STORAGE ERROR]",
            storageError?.message
          );
        }

        window.location.href = "/admin/login";
      }
    }

    // -------------------------------------------------
    // 4. FORBIDDEN
    // -------------------------------------------------

    if (status === 403) {
      console.error(
        "[API FORBIDDEN]",
        error?.response?.data
      );
    }

    // -------------------------------------------------
    // 5. TIMEOUT
    // -------------------------------------------------

    if (timeout) {
      console.error("[API TIMEOUT]", {
        url: getFullURL(config),
        timeout: config.timeout,
        duration,
      });
    }

    // -------------------------------------------------
    // 6. NETWORK ERROR
    // -------------------------------------------------

    if (networkError) {
      console.error("[API NETWORK ERROR]", {
        message: error?.message,
        code: error?.code,
        fullURL: getFullURL(config),
      });

      console.error(
        "Check Backend, CORS, DNS, SSL and Internet connection."
      );
    }

    // -------------------------------------------------
    // 7. SERVER ERROR
    // -------------------------------------------------

    if (status >= 500) {
      console.error("[API SERVER ERROR]", {
        status,
        url: getFullURL(config),
        response: error?.response?.data,
      });
    }

    return Promise.reject(error);
  }
);

// =====================================================
// 9. API HEALTH CHECK
// =====================================================

export const checkApiConnection = async () => {
  try {
    const response = await api.get("/health", {
      timeout: 20000,
    });

    console.log("[API HEALTH CHECK SUCCESS]", {
      url: getFullURL(response.config),
      status: response.status,
      data: response.data,
    });

    return {
      success: true,
      data: response.data,
    };

  } catch (error) {
    console.error("[API HEALTH CHECK FAILED]", {
      message: error?.message,
      code: error?.code,
      status: error?.response?.status,
      url: error?.config
        ? getFullURL(error.config)
        : API_URL,
    });

    return {
      success: false,
      message: error?.message,
      status: error?.response?.status || null,
    };
  }
};

// =====================================================
// 10. EXPORT AXIOS INSTANCE
// =====================================================

export default api;
