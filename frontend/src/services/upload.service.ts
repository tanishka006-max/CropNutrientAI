import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/config";
import { predictionService } from "@/services/prediction.service";
import type { ImageValidation } from "@/types/upload.types";
import type { CropType, AnalysisResult } from "@/types/analysis.types";
import type { ApiResponse } from "@/types/api.types";

interface UploadResponse {
  s3Key: string;
  imageUrl: string;
  analysisId: string;
}

function unwrapData<T>(response: { data: ApiResponse<T> }): T {
  const body = response.data;
  if (!body.success || body.data === undefined) {
    throw new Error(body.message || "Request failed");
  }
  return body.data;
}

class UploadService {
  /**
   * Validate image via backend (Sharp checks — synced with upload.types.ts).
   */
  async validateImage(file: File): Promise<ApiResponse<ImageValidation>> {
    const formData = new FormData();
    formData.append("image", file);
    const response = await apiClient.post<ApiResponse<ImageValidation>>(
      API_ENDPOINTS.upload.validate,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  }

  async getPresignedUrl(
    mimeType: string,
  ): Promise<ApiResponse<{ uploadUrl: string; key: string }>> {
    const response = await apiClient.post<ApiResponse<{ uploadUrl: string; key: string }>>(
      API_ENDPOINTS.upload.presigned,
      { mimeType },
    );
    return response.data;
  }

  /**
   * Full upload + diagnosis via backend orchestration (same as predictFromFile).
   */
  async uploadImage(
    file: File,
    cropType: CropType,
    onProgress?: (progress: number) => void,
  ): Promise<ApiResponse<UploadResponse>> {
    onProgress?.(10);
    const result: AnalysisResult = await predictionService.predictFromFile(file, cropType);
    onProgress?.(100);

    return {
      success: true,
      message: "Analysis complete",
      data: {
        s3Key: "",
        imageUrl: result.imageUrl,
        analysisId: result.id,
      },
    };
  }

  async uploadToS3(presignedUrl: string, file: File, onProgress?: (p: number) => void): Promise<void> {
    await apiClient.put(presignedUrl, file, {
      headers: { "Content-Type": file.type },
      onUploadProgress: (e) => {
        if (e.total) onProgress?.(Math.round((e.loaded * 100) / e.total));
      },
    });
  }
}

export const uploadService = new UploadService();
