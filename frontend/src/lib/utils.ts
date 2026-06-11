import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { DeficiencyType, SeverityLevel } from "@/types/analysis.types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatConfidence(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function formatDateShort(dateString: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
}

export function getSeverityColor(severity: SeverityLevel): string {
  const colors: Record<SeverityLevel, string> = {
    mild: "text-green-600 bg-green-50",
    moderate: "text-amber-600 bg-amber-50",
    severe: "text-red-600 bg-red-50",
  };
  return colors[severity];
}

export function getDeficiencyColor(deficiency: DeficiencyType): string {
  const colors: Record<DeficiencyType, string> = {
    nitrogen: "#3B82F6",
    phosphorus: "#A855F7",
    potassium: "#F59E0B",
    iron: "#EF4444",
    zinc: "#06B6D4",
    healthy: "#22C55E",
  };
  return colors[deficiency];
}

export function getDeficiencyLabel(deficiency: DeficiencyType): string {
  const labels: Record<DeficiencyType, string> = {
    nitrogen: "Nitrogen (N) Deficiency",
    phosphorus: "Phosphorus (P) Deficiency",
    potassium: "Potassium (K) Deficiency",
    iron: "Iron (Fe) Deficiency",
    zinc: "Zinc (Zn) Deficiency",
    healthy: "Healthy Crop",
  };
  return labels[deficiency];
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

export function generateCaseId(): string {
  const prefix = "CNA";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export function isLowConfidence(confidence: number): boolean {
  return confidence < 0.7;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}
