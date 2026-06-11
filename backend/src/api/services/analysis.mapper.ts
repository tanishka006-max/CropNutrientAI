import type {
  Analysis,
  Prediction,
  Recommendation,
  GradCam,
  Review,
  UploadedImage,
  User,
} from "@prisma/client";
import type { AnalysisResult, PredictionProbability } from "../../types/analysis.types";

type FullAnalysis = Analysis & {
  uploadedImage: UploadedImage;
  prediction: (Prediction & { recommendations: Recommendation[] }) | null;
  gradCam: GradCam | null;
  reviews: (Review & { reviewer: User })[];
};

// ✅ Safely convert probabilities from any format to PredictionProbability[]
function parseProbabilities(raw: unknown): PredictionProbability[] {
  if (!raw) return [];

  // Already an array
  if (Array.isArray(raw)) return raw as PredictionProbability[];

  // Object format from DB e.g. { nitrogen_deficient: 0.9, ... }
  if (typeof raw === "object") {
    const obj = raw as Record<string, number>;
    const keyMap: Record<string, { deficiency: string; label: string }> = {
      nitrogen_deficient:   { deficiency: "nitrogen",   label: "Nitrogen (N)"   },
      phosphorus_deficient: { deficiency: "phosphorus", label: "Phosphorus (P)" },
      potassium_deficient:  { deficiency: "potassium",  label: "Potassium (K)"  },
      iron_deficient:       { deficiency: "iron",       label: "Iron (Fe)"      },
      zinc_deficient:       { deficiency: "zinc",       label: "Zinc (Zn)"      },
      healthy:              { deficiency: "healthy",    label: "Healthy"        },
      // Also handle already-mapped keys
      nitrogen:   { deficiency: "nitrogen",   label: "Nitrogen (N)"   },
      phosphorus: { deficiency: "phosphorus", label: "Phosphorus (P)" },
      potassium:  { deficiency: "potassium",  label: "Potassium (K)"  },
      iron:       { deficiency: "iron",       label: "Iron (Fe)"      },
      zinc:       { deficiency: "zinc",       label: "Zinc (Zn)"      },
    };

    return Object.entries(obj)
      .map(([key, value]) => {
        const mapped = keyMap[key];
        if (!mapped) return null;
        return {
          deficiency: mapped.deficiency,
          probability: typeof value === "number" ? value : 0,
          label: mapped.label,
        } as PredictionProbability;
      })
      .filter((p): p is PredictionProbability => p !== null)
      .sort((a, b) => b.probability - a.probability);
  }

  return [];
}

export function toAnalysisResult(record: FullAnalysis): AnalysisResult {
  const prediction = record.prediction;
  const gradCam = record.gradCam;
  const review = record.reviews[0];

  return {
    id: record.id,
    cropType: record.cropType,
    imageUrl: record.uploadedImage.originalUrl,
    gradCamData: gradCam
      ? {
          heatmapUrl: gradCam.heatmapUrl,
          affectedRegions: gradCam.affectedRegions as string[],
          interpretationText: gradCam.interpretationText ?? "",
          confidenceReasoning: gradCam.confidenceReasoning ?? "",
          featureImportance: (gradCam.featureImportance as { feature: string; score: number }[]) ?? [],
          explainabilityScore: gradCam.explainabilityScore ?? 0,
        }
      : {
          heatmapUrl: "",
          affectedRegions: [],
          interpretationText: "",
          confidenceReasoning: "",
          featureImportance: [],
          explainabilityScore: 0,
        },
    primaryPrediction: prediction?.primaryDeficiency ?? "healthy",
    confidence: prediction?.confidence ?? 0,
    // ✅ Always return proper array
    probabilities: parseProbabilities(prediction?.probabilities),
    severity: prediction?.severity ?? "mild",
    symptoms: (prediction?.symptoms as string[]) ?? [],
    recommendations:
      prediction?.recommendations.map((r: Recommendation) => ({
        name: r.name,
        type: r.type,
        dosage: r.dosage,
        applicationMethod: r.applicationMethod,
        timing: r.timing,
        warnings: r.warnings as string[],
        exceedsLimit: r.exceedsLimit,
      })) ?? [],
    status: record.status,
    agronomistReview: review
      ? {
          reviewerId: review.reviewerId,
          reviewerName: review.reviewer.name,
          isCorrect: review.isCorrect,
          correctedDeficiency: review.correctedDeficiency ?? undefined,
          rating: review.rating as 1 | 2 | 3 | 4 | 5,
          feedback: review.feedback ?? undefined,
          flagForRetraining: review.flagForRetraining,
          escalated: review.escalated,
          reviewedAt: review.reviewedAt.toISOString(),
        }
      : undefined,
    location: record.location ?? undefined,
    userId: record.userId,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    inferenceLatencyMs: record.inferenceLatencyMs ?? 0,
    modelVersion: record.modelVersion ?? "ResNet50-v2.1.0",
    lowConfidenceWarning: record.lowConfidenceWarning,
  };
}