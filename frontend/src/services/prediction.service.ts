"use client";

import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/config";
import type {
  AnalysisResult,
  CropType,
  AgronomistReview,
} from "@/types/analysis.types";
import type {
  ApiResponse,
  PaginatedResponse,
  DashboardStats,
  ModelMetrics,
} from "@/types/api.types";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function unwrapData<T>(response: { data: ApiResponse<T> }): T {
  const body = response.data;
  if (!body.success || body.data === undefined) {
    throw new Error(body.message || "Request failed");
  }
  return body.data;
}

interface AnalysisFilter {
  cropType?: string;
  deficiency?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  page?: number;
  limit?: number;
  search?: string;
}

const _resultStore = new Map<string, AnalysisResult>();

class PredictionService {
  /**
   * Orchestrated flow: Frontend → Backend POST /analysis/predict → BullMQ → AI /api/v1/diagnose
   */
  async predictFromFile(
    file: File,
    cropType: CropType,
    location?: string,
  ): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("cropType", cropType);
    if (location) formData.append("location", location);

    const previewUrl = URL.createObjectURL(file);

    const enqueueRes = await apiClient.post<ApiResponse<{ analysisId: string; jobId: string }>>(
      API_ENDPOINTS.analysis.predict,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );

    const { analysisId } = unwrapData(enqueueRes);
    const result = await this.pollUntilComplete(analysisId, previewUrl);

    _resultStore.set(analysisId, result);
    sessionStorage.setItem(`analysis_${analysisId}`, JSON.stringify(result));
    sessionStorage.setItem("latest_analysis", JSON.stringify(result));

    return result;
  }
private async pollUntilComplete(
  analysisId: string,
  previewUrl: string,
  maxAttempts = 150,
  intervalMs = 3000,
  ): Promise<AnalysisResult> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const analysis = await this.fetchAnalysisResult(analysisId);

      if (analysis.status === "failed") {
        throw new Error("Analysis failed on the server. Check AI service, Redis, and worker logs.");
      }

      if (
        analysis.status === "completed" ||
        analysis.status === "reviewed" ||
        analysis.status === "corrected"
      ) {
        if (!analysis.imageUrl || analysis.imageUrl === "") {
          analysis.imageUrl = previewUrl;
        }
        if (!analysis.gradCamData.heatmapUrl) {
          analysis.gradCamData.heatmapUrl = analysis.imageUrl;
        }
        return analysis;
      }

      await sleep(intervalMs);
    }

    throw new Error("Analysis timed out. Ensure the backend worker is running (npm run dev:worker).");
  }

  private async fetchAnalysisResult(analysisId: string): Promise<AnalysisResult> {
    const res = await apiClient.get<ApiResponse<AnalysisResult>>(
      API_ENDPOINTS.analysis.byId(analysisId),
    );
    return unwrapData(res);
  }

  async getAnalysis(analysisId: string): Promise<ApiResponse<AnalysisResult>> {
    const cached = _resultStore.get(analysisId);
    if (cached) {
      return { success: true, message: "OK", data: cached };
    }

    try {
      const stored = sessionStorage.getItem(`analysis_${analysisId}`);
      if (stored) {
        const parsed = JSON.parse(stored) as AnalysisResult;
        return { success: true, message: "OK", data: parsed };
      }
    } catch {
      /* continue to API */
    }

    const data = await this.fetchAnalysisResult(analysisId);
    _resultStore.set(analysisId, data);
    return { success: true, message: "Analysis retrieved", data };
  }

  async triggerAnalysis(s3Key: string, cropType: string): Promise<ApiResponse<AnalysisResult>> {
    void s3Key;
    throw new Error(
      "Direct S3 trigger is not supported. Use predictFromFile or upload flow via POST /analysis/predict.",
    );
  }

  async getAnalysisHistory(filters: AnalysisFilter = {}): Promise<PaginatedResponse<AnalysisResult>> {
    const params: Record<string, unknown> = {
      page: filters.page ?? 1,
      limit: filters.limit ?? 20,
    };
    if (filters.status) params.status = filters.status;
    if (filters.cropType) params.cropType = filters.cropType;
    if (filters.startDate) params.from = filters.startDate;
    if (filters.endDate) params.to = filters.endDate;

    const res = await apiClient.get<
      ApiResponse<AnalysisResult[]> & {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }
    >(API_ENDPOINTS.analysis.list, { params });

    const body = res.data;
    return {
      data: body.data ?? [],
      total: body.total ?? 0,
      page: body.page ?? 1,
      limit: body.limit ?? 20,
      totalPages: body.totalPages ?? 1,
    };
  }

  async submitAgronomistReview(
    analysisId: string,
    review: Omit<AgronomistReview, "reviewerId" | "reviewerName" | "reviewedAt">,
  ): Promise<ApiResponse<AnalysisResult>> {
    const res = await apiClient.post<ApiResponse<AnalysisResult>>(
      API_ENDPOINTS.analysis.review(analysisId),
      review,
    );
    const data = unwrapData(res);
    _resultStore.set(analysisId, data);
    return { success: true, message: res.data.message, data };
  }

  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    const res = await apiClient.get<ApiResponse<DashboardStats>>(
      API_ENDPOINTS.analytics.dashboard,
    );
    return { success: true, message: res.data.message, data: unwrapData(res) };
  }

  async getModelMetrics(): Promise<ApiResponse<ModelMetrics>> {
    const res = await apiClient.get<ApiResponse<ModelMetrics>>(
      API_ENDPOINTS.analytics.modelMetrics,
    );
    return { success: true, message: res.data.message, data: unwrapData(res) };
  }

  async exportHistory(_format: "csv" | "pdf", _filters: AnalysisFilter): Promise<Blob> {
    throw new Error("Export endpoint is not implemented on the backend yet.");
  }

  async deleteAnalysis(analysisId: string): Promise<ApiResponse<null>> {
    _resultStore.delete(analysisId);
    sessionStorage.removeItem(`analysis_${analysisId}`);
    return { success: true, message: "Removed locally", data: null };
  }
}

export const predictionService = new PredictionService();
