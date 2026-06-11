export const thresholds = {
  confidence: {
    low: 0.5,
    medium: 0.7,
    high: 0.85,
    veryHigh: 0.95,
  },
  severity: {
    mild: { min: 0, max: 0.33 },
    moderate: { min: 0.33, max: 0.66 },
    severe: { min: 0.66, max: 1 },
  },
  image: {
    minWidth: 224,
    minHeight: 224,
    maxFileSizeMB: 10,
    minBlurScore: 100,
    minLightingScore: 50,
  },
  model: {
    inferenceTimeoutMs: 30000,
    maxConcurrentRequests: 10,
    retrainTriggerAccuracyDrop: 0.05,
  },
  fertilizer: {
    safetyWarningPercent: 80,
    excessWarningPercent: 100,
  },
};

export type ConfidenceLevel = "low" | "medium" | "high" | "veryHigh";

export function getConfidenceLevel(confidence: number): ConfidenceLevel {
  if (confidence >= thresholds.confidence.veryHigh) return "veryHigh";
  if (confidence >= thresholds.confidence.high) return "high";
  if (confidence >= thresholds.confidence.medium) return "medium";
  return "low";
}

export function isConfidenceAcceptable(confidence: number): boolean {
  return confidence >= thresholds.confidence.medium;
}
