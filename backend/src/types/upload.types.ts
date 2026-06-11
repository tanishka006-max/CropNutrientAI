import type { CropType } from "./analysis.types";

export type UploadStatus = "idle" | "validating" | "uploading" | "processing" | "complete" | "error";

export interface ImageValidation {
  isValid: boolean;
  blurScore: number;
  isBlurry: boolean;
  resolution: { width: number; height: number };
  meetsResolution: boolean;
  lightingQuality: "good" | "poor" | "dark" | "overexposed";
  lightingScore: number;
  errors: string[];
  warnings: string[];
}

export interface UploadFile {
  id: string;
  file: File;
  previewUrl: string;
  cropType: CropType;
  validation?: ImageValidation;
  status: UploadStatus;
  progress: number;
  error?: string;
  s3Key?: string;
  analysisId?: string;
}

export interface UploadState {
  files: UploadFile[];
  currentUpload: UploadFile | null;
  isUploading: boolean;
  offlineQueue: UploadFile[];
}
