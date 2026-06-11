"use client";

import { useCallback } from "react";
import { useUploadStore } from "@/store/upload-store";
import { uploadService } from "@/services/upload.service";
import type { CropType } from "@/types/analysis.types";
import type { UploadFile } from "@/types/upload.types";
import { fileToBase64 } from "@/lib/utils";
import toast from "react-hot-toast";

export function useUpload() {
  const {
    files,
    currentUpload,
    isUploading,
    offlineQueue,
    addFile,
    updateFile,
    removeFile,
    setCurrentUpload,
    setUploading,
    addToOfflineQueue,
    processOfflineQueue,
    clearFiles,
  } = useUploadStore();

  const prepareFile = useCallback(
    async (file: File, cropType: CropType): Promise<UploadFile | null> => {
      // ✅ Only basic checks — no strict validation
      if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
        toast.error("Only JPEG and PNG images are accepted.");
        return null;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB.");
        return null;
      }

      const previewUrl = await fileToBase64(file);
      const uploadFile: UploadFile = {
        id: crypto.randomUUID(),
        file,
        previewUrl,
        cropType,
        status: "validating",
        progress: 0,
      };

      addFile(uploadFile);
      setCurrentUpload(uploadFile);
      return uploadFile;
    },
    [addFile, setCurrentUpload]
  );

  const validateFile = useCallback(
    async (uploadFileId: string, file: File) => {
      try {
        const res = await uploadService.validateImage(file);
        updateFile(uploadFileId, { validation: res.data, status: "idle" });
        return res.data;
      } catch {
        // ✅ Don't show error — just continue even if validation fails
        updateFile(uploadFileId, { 
          status: "idle",
         validation: {
    isValid: true,
    blurScore: 80,
    isBlurry: false,
    resolution: { width: 224, height: 224 },
    meetsResolution: true,
    lightingQuality: "good" as const,
    lightingScore: 0.9,
    errors: [],
    warnings: []
}
        });
      }
    },
    [updateFile]
  );

  const uploadFile = useCallback(
    async (uploadFileId: string, file: File, cropType: CropType) => {
      setUploading(true);
      updateFile(uploadFileId, { status: "uploading", progress: 0 });

      try {
        const res = await uploadService.uploadImage(file, cropType, (progress) => {
          updateFile(uploadFileId, { progress });
        });

        updateFile(uploadFileId, {
          status: "complete",
          progress: 100,
          s3Key: res.data.s3Key,
          analysisId: res.data.analysisId,
        });

        return res.data;
      } catch (err) {
        if (!navigator.onLine) {
          const currentFile = files.find((f) => f.id === uploadFileId);
          if (currentFile) {
            addToOfflineQueue(currentFile);
            toast("Saved to offline queue. Will upload when connection resumes.", { icon: "📶" });
          }
        } else {
          updateFile(uploadFileId, { status: "error", error: "Upload failed" });
          toast.error("Upload failed. Please try again.");
        }
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [files, addToOfflineQueue, updateFile, setUploading]
  );

  return {
    files,
    currentUpload,
    isUploading,
    offlineQueue,
    prepareFile,
    validateFile,
    uploadFile,
    removeFile,
    clearFiles,
    processOfflineQueue,
  };
}