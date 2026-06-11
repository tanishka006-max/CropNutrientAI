/**
 * Single source of truth for API URLs.
 * Frontend → Express backend (:4000) → AI service (:8000)
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

/** Direct AI service URL (health checks / dev only — do not use for diagnosis from browser) */
export const AI_SERVICE_URL =
  process.env.NEXT_PUBLIC_AI_SERVICE_URL ?? "http://localhost:8000";

export const API_ENDPOINTS = {
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    me: "/auth/me",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    changePassword: "/auth/change-password",
  },
  analysis: {
    predict: "/analysis/predict",
    list: "/analysis",
    byId: (id: string) => `/analysis/${id}`,
    review: (id: string) => `/analysis/${id}/review`,
    report: (id: string) => `/analysis/${id}/report`,
  },
  upload: {
    validate: "/upload/validate",
    presigned: "/upload/presigned",
  },
  analytics: {
    health: "/analytics/health",
    dashboard: "/analytics/dashboard",
    modelMetrics: "/analytics/model-metrics",
  },
} as const;
