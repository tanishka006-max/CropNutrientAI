import type { CropType } from "../types/analysis.types";

export interface AnalysisJobPayload {
  analysisId: string;
  userId: string;
  imageS3Key: string;
  imageUrl: string;
  mimeType: string;
  cropType: CropType;
}

export interface ReportJobPayload {
  analysisId: string;
  userId: string;
}

export interface NotificationJobPayload {
  userId: string;
  email: string;
  name: string;
  analysisId: string;
  deficiency: string;
  type: "analysis_complete" | "report_ready" | "review_requested";
}

export const QUEUE_NAMES = {
  analysis: "analysisQueue",
  report: "reportQueue",
  notification: "notificationQueue",
} as const;
