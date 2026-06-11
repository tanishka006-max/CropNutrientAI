"use client";

import { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
// @ts-ignore
import { motion, AnimatePresence } from "framer-motion";
// @ts-ignore
import { Upload, Image, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { MAX_FILE_SIZE_MB, CROPS } from "@/lib/constants";
import { validateImageFile } from "@/lib/validations";
import { uploadService } from "@/services/upload.service";
import { hasRealBackendToken, isMockToken, getAccessToken } from "@/lib/auth";
import type { CropType } from "@/types/analysis.types";
import { Button } from "@/components/ui/button";

interface UploadZoneProps {
  onFileSelect: (file: File, cropType: CropType) => void;
  isUploading?: boolean;
}

/**
 * Validates image via backend (Sharp) — synced with upload.types.ts ImageValidation.
 * Falls back to local file checks if backend is unreachable (never blocks on Gemini 404).
 */
async function validateForUpload(
  file: File,
): Promise<{ valid: boolean; reason: string }> {
  const local = validateImageFile(file);
  if (!local.valid) {
    return { valid: false, reason: local.error ?? "Invalid file" };
  }

  const token = getAccessToken();
  if (!token || isMockToken(token) || !hasRealBackendToken()) {
    return {
      valid: false,
      reason:
        "Not connected to the real backend. Log out, start the backend (npm run dev on port 4000), then log in again.",
    };
  }

  try {
    const res = await uploadService.validateImage(file);
    if (res.success && res.data) {
      if (!res.data.isValid) {
        const msg =
          res.data.errors?.join(" ") ||
          res.data.warnings?.join(" ") ||
          "Image did not pass validation";
        return { valid: false, reason: msg };
      }
      return { valid: true, reason: "Validated" };
    }
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } })?.response?.status;
    if (status === 401) {
      return {
        valid: false,
        reason:
          "Session expired or invalid. Log out and log in again with the backend running.",
      };
    }
    console.warn("Backend validation skipped:", err);
  }

  return { valid: true, reason: "Local validation passed" };
}

export function UploadZone({ onFileSelect, isUploading }: UploadZoneProps) {
  const [selectedCrop, setSelectedCrop] = useState<CropType | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) {
        setError(fileRejections[0].errors[0].message);
        return;
      }
      const file = acceptedFiles[0];
      if (!file) return;
      setError(null);
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    },
    [],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE_MB * 1024 * 1024,
    disabled: isUploading || validating,
  });

  const handleSubmit = async () => {
    if (!selectedFile || !selectedCrop) return;

    setValidating(true);
    setError(null);

    const result = await validateForUpload(selectedFile);
    setValidating(false);

    if (!result.valid) {
      const cropLabel =
        CROPS.find((c) => c.value === selectedCrop)?.label.split(" ")[0] ||
        selectedCrop;
      setError(
        result.reason.includes("sign in")
          ? result.reason
          : `${result.reason}. Please upload a clear ${cropLabel} leaf image (JPEG/PNG, min 224×224).`,
      );
      return;
    }

    onFileSelect(selectedFile, selectedCrop);
  };

  const clearFile = () => {
    setPreview(null);
    setSelectedFile(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">
          Select Crop Type <span className="text-red-400">*</span>
        </p>
        <div className="grid grid-cols-4 gap-3">
          {CROPS.map((crop) => (
            <button
              key={crop.value}
              type="button"
              onClick={() => {
                setSelectedCrop(crop.value as CropType);
                setError(null);
              }}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border-2 p-3 text-sm font-medium transition-all duration-150",
                selectedCrop === crop.value
                  ? "border-primary-600 bg-primary-50 text-primary-700 shadow-sm"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50",
              )}
            >
              <span className="text-2xl">{crop.icon}</span>
              <span className="text-xs">{crop.label.split(" ")[0]}</span>
              <span className="text-xs text-gray-400">{crop.hindiLabel}</span>
              {selectedCrop === crop.value && (
                <CheckCircle className="h-3.5 w-3.5 text-primary-600" />
              )}
            </button>
          ))}
        </div>

        {selectedCrop && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-xs text-primary-600 font-medium text-center"
          >
            Upload a clear{" "}
            <span className="font-bold">
              {CROPS.find((c) => c.value === selectedCrop)?.label.split(" ")[0]}
            </span>{" "}
            leaf image (validated by the backend API)
          </motion.p>
        )}
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">
          Upload Leaf Image <span className="text-red-400">*</span>
        </p>
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative rounded-xl border-2 border-primary-200 bg-primary-50 overflow-hidden"
            >
              <img src={preview} alt="Uploaded leaf" className="w-full h-64 object-cover" />
              <button
                type="button"
                onClick={clearFile}
                className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              >
                <X className="h-4 w-4 text-gray-600" />
              </button>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-white/90 px-3 py-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-primary-600" />
                <span className="text-xs font-medium text-gray-800">{selectedFile?.name}</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dropzone"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              {...(getRootProps() as Record<string, unknown>)}
              className={cn(
                "flex h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all duration-200",
                isDragActive
                  ? "border-primary-600 bg-primary-50 scale-[1.01]"
                  : "border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50/40",
                (isUploading || validating) && "pointer-events-none opacity-50",
              )}
            >
              <input {...getInputProps()} />
              <div
                className={cn(
                  "mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-colors",
                  isDragActive ? "bg-primary-100" : "bg-gray-200",
                )}
              >
                {isDragActive ? (
                  <Image className="h-7 w-7 text-primary-600" />
                ) : (
                  <Upload className="h-7 w-7 text-gray-500" />
                )}
              </div>
              <p className="text-sm font-medium text-gray-700">
                {isDragActive ? "Drop your image here" : "Drag & drop or click to upload"}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                JPEG, PNG or WebP • Max {MAX_FILE_SIZE_MB}MB • Min 224×224px
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {validating && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-2 rounded-xl bg-blue-50 border border-blue-100 px-4 py-3"
            >
              <Loader2 className="h-4 w-4 text-blue-500 animate-spin shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-700">Validating image…</p>
                <p className="text-xs text-blue-500">Checking format, size, and quality via backend</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 flex items-start gap-2 rounded-lg bg-red-50 border border-red-100 px-3 py-2.5 text-xs text-red-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!selectedFile || !selectedCrop || isUploading || validating}
        className="w-full"
        size="lg"
      >
        {validating ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Validating image…
          </span>
        ) : isUploading ? (
          "Analysing…"
        ) : (
          "Analyse Leaf Image"
        )}
      </Button>

      {!selectedCrop && selectedFile && (
        <p className="text-center text-xs text-amber-600">
          Please select a crop type before proceeding
        </p>
      )}
    </div>
  );
}
