import { ApiService } from "./api.service";
import { API_ENDPOINTS } from "@/lib/api/config";
import apiClient from "@/lib/api/client";
import { API_BASE_URL } from "@/lib/api/config";
import { getAccessToken } from "@/lib/auth";
import type { AnalysisResult } from "@/types/analysis.types";
import type { ApiResponse } from "@/types/api.types";

interface ReportSummary {
  id: string;
  analysisId: string;
  title: string;
  createdAt: string;
  downloadUrl?: string;
}

class ReportService extends ApiService {
  async generatePdfReport(analysisId: string): Promise<ApiResponse<{ pdfUrl: string }>> {
    const res = await this.get<{ pdfUrl: string }>(API_ENDPOINTS.analysis.report(analysisId));
    return res;
  }

  async getReport(reportId: string): Promise<ApiResponse<ReportSummary & { analysis: AnalysisResult }>> {
    return this.get(`/analysis/${reportId}`);
  }

  async listReports(page = 1, limit = 10): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>> {
    const res = await apiClient.get<
      ApiResponse<AnalysisResult[]> & { total: number; page: number; limit: number }
    >(API_ENDPOINTS.analysis.list, { params: { page, limit } });

    const items = res.data.data ?? [];
    return {
      success: true,
      message: "OK",
      data: {
        reports: items.map((a) => ({
          id: a.id,
          analysisId: a.id,
          title: `${a.cropType} — ${a.primaryPrediction}`,
          createdAt: a.createdAt,
        })),
        total: res.data.total ?? items.length,
      },
    };
  }

  async shareReport(_reportId: string, _email: string): Promise<ApiResponse<null>> {
    throw new Error("Share report is not implemented on the backend yet.");
  }

  async deleteReport(_reportId: string): Promise<ApiResponse<null>> {
    throw new Error("Delete report is not implemented on the backend yet.");
  }

  async downloadReport(analysisId: string): Promise<Blob> {
    const token = getAccessToken();
    const report = await this.generatePdfReport(analysisId);
    const pdfUrl = report.data?.pdfUrl;
    if (!pdfUrl) {
      throw new Error("Report URL not available");
    }

    const response = await fetch(pdfUrl, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) {
      const fallback = await fetch(
        `${API_BASE_URL}${API_ENDPOINTS.analysis.report(analysisId)}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );
      const json = await fallback.json();
      const url = json.data?.pdfUrl as string | undefined;
      if (!url) throw new Error("Failed to download report");
      const blobRes = await fetch(url);
      return blobRes.blob();
    }
    return response.blob();
  }
}

export const reportService = new ReportService();
