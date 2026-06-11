"use client";

import { motion } from "framer-motion";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadProgressProps {
  progress: number;
  status: "uploading" | "processing" | "complete" | "error";
  errorMessage?: string;
}

export function UploadProgress({ progress, status, errorMessage }: UploadProgressProps) {
  const stages = [
    { key: "uploading", label: "Uploading image" },
    { key: "processing", label: "AI analysis running" },
    { key: "complete", label: "Diagnosis complete" },
  ];

  const stageIndex = stages.findIndex((s) => s.key === status);

  return (
    <div className="space-y-4">
      {/* Progress Bar */}
      {status !== "error" && (
        <div>
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
            <span>{status === "complete" ? "Complete!" : "Processing…"}</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
            <motion.div
              className={cn("h-full rounded-full", status === "complete" ? "bg-primary-600" : "bg-primary-400")}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeOut", duration: 0.3 }}
            />
          </div>
        </div>
      )}

      {/* Stages */}
      {status !== "error" ? (
        <div className="space-y-2">
          {stages.map((stage, i) => {
            const isDone = i < stageIndex || status === "complete";
            const isCurrent = i === stageIndex && status !== "complete";
            return (
              <div key={stage.key} className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                    isDone ? "bg-primary-600 text-white" : isCurrent ? "bg-primary-100" : "bg-gray-100"
                  )}
                >
                  {isDone ? (
                    <CheckCircle className="h-3.5 w-3.5" />
                  ) : isCurrent ? (
                    <Loader2 className="h-3.5 w-3.5 text-primary-600 animate-spin" />
                  ) : (
                    <span className="text-gray-400">{i + 1}</span>
                  )}
                </div>
                <span
                  className={cn(
                    "text-sm",
                    isDone ? "text-primary-700 font-medium" : isCurrent ? "text-gray-800 font-medium" : "text-gray-400"
                  )}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 px-4 py-3">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-700">Upload Failed</p>
            <p className="text-xs text-red-500">{errorMessage ?? "Please try again."}</p>
          </div>
        </div>
      )}
    </div>
  );
}
