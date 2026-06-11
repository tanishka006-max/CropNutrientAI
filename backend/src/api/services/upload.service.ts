import { s3Service } from "../../integrations/s3.service";
import type { ImageValidation } from "../../types/upload.types";

export class UploadService {
 async validateBuffer(buffer: Buffer): Promise<ImageValidation> {
    // Basic validation — just check it's a valid image buffer
    const isJpeg = buffer[0] === 0xFF && buffer[1] === 0xD8;
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50;
    
    const isValid = isJpeg || isPng;
    
    return {
      isValid,
    } as ImageValidation;
}

  async getPresignedUploadUrl(
    mimeType: string,
    folder = "uploads",
  ): Promise<{ uploadUrl: string; key: string }> {
    const ext = mimeType.split("/")[1] ?? "jpg";
    const key = s3Service.buildKey(folder, ext === "jpeg" ? "jpg" : ext);
    const uploadUrl = await s3Service.getPresignedPutUrl(key, mimeType);
    return { uploadUrl, key };
  }

  async getPresignedDownloadUrl(key: string): Promise<string> {
    return s3Service.getPresignedGetUrl(key);
  }
}

export const uploadService = new UploadService();
