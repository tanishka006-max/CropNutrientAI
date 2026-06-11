export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
  details?: Record<string, string[]>;
}

export interface ModelMetrics {
  overallAccuracy: number;
  perCropAccuracy: {
    rice: number;
    wheat: number;
    maize: number;
  };
  perDeficiencyAccuracy: Record<string, number>;
  totalPredictions: number;
  avgInferenceLatencyMs: number;
  lastUpdated: string;
}

export interface SystemHealth {
  apiStatus: "healthy" | "degraded" | "down";
  modelStatus: "healthy" | "degraded" | "down";
  dbStatus: "healthy" | "degraded" | "down";
  storageStatus: "healthy" | "degraded" | "down";
  concurrentUsers: number;
  requestsPerMinute: number;
  errorRate: number;
}

export interface DashboardStats {
  totalDiagnoses: number;
  totalDiagnosesChange: number;
  modelAccuracy: number;
  activeUsers: number;
  activeUsersChange: number;
  pendingReviews: number;
  deficiencyDistribution: Record<string, number>;
  cropWiseDistribution: Record<string, number>;
  weeklyTrend: { date: string; count: number }[];
  regionalData: { state: string; count: number; lat: number; lng: number }[];
}
