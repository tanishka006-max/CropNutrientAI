import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { getAccessToken, getRefreshToken, setTokens, clearTokens } from "@/lib/auth";
import type { AuthTokens } from "@/types/auth.types";
import { API_BASE_URL, API_ENDPOINTS } from "./config";

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request interceptor ───────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor ──────────────────────────────────────────────────────
let isRefreshing = false;
// Queue of requests that came in while a refresh was in progress
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  config: AxiosRequestConfig;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject, config }) => {
    if (error) {
      reject(error);
    } else {
      if (token && config.headers) {
        (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
      }
      resolve(apiClient(config));
    }
  });
  failedQueue = [];
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // FIX 1: Skip refresh attempt entirely for mock tokens — they will
    // never be accepted by a real backend, so don't waste a round-trip.
    const refreshToken = getRefreshToken();
    const isMock = !refreshToken || refreshToken.startsWith("mock-jwt");

    if (error.response?.status === 401 && !originalRequest._retry && !isMock) {
      originalRequest._retry = true;

      // FIX 2: If a refresh is already in progress, queue this request
      // instead of firing multiple simultaneous refresh calls (which all
      // fail and cascade into repeated 401s / clearTokens calls).
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, config: originalRequest });
        });
      }

      isRefreshing = true;

      try {
        const res = await axios.post(
          `${API_BASE_URL}${API_ENDPOINTS.auth.refresh}`,
          { refreshToken },
        );
        const envelope = res.data as {
          data?: { tokens?: AuthTokens } | AuthTokens;
        };
        const payload = envelope.data;
        const tokens =
          payload && "tokens" in payload && payload.tokens
            ? payload.tokens
            : (payload as AuthTokens);

        if (tokens?.accessToken) {
          setTokens(tokens);
          // Update the auth header on the original request
          if (originalRequest.headers) {
            (originalRequest.headers as Record<string, string>).Authorization =
              `Bearer ${tokens.accessToken}`;
          }
          processQueue(null, tokens.accessToken);
          return apiClient(originalRequest);
        }

        throw new Error("No access token in refresh response");
      } catch (refreshError) {
        processQueue(refreshError, null);

        // FIX 3: When refresh fails, clear tokens AND log the user out
        // via the Zustand store so isAuthenticated becomes false.
        // Previously clearTokens() was called but the store kept
        // isAuthenticated=true, causing infinite 401 loops because every
        // new request still attached the dead (cleared) token slot.
        clearTokens();

        // Dynamically import to avoid circular deps
        import("@/store/auth-store").then(({ useAuthStore }) => {
          useAuthStore.getState().logout();
        });

        // Redirect to login
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;