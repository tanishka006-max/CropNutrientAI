import type { DeficiencyType, SeverityLevel, PredictionProbability } from "../types/analysis.types";

const AI_CLASS_TO_DEFICIENCY: Record<string, DeficiencyType> = {
  "Nitrogen Deficient": "nitrogen",
  "Phosphorus Deficient": "phosphorus",
  "Potassium Deficient": "potassium",
  "Iron Deficient": "iron",
  "Zinc Deficient": "zinc",
  "Healthy": "healthy",
  "nitrogen_deficient": "nitrogen",
  "phosphorus_deficient": "phosphorus",
  "potassium_deficient": "potassium",
  "iron_deficient": "iron",
  "zinc_deficient": "zinc",
  "healthy": "healthy",
};

const AI_SEVERITY_TO_LEVEL: Record<string, SeverityLevel> = {
  Mild: "mild", mild: "mild",
  Moderate: "moderate", moderate: "moderate",
  Severe: "severe", severe: "severe",
};

export function mapAiDeficiencyClass(aiClass: string): DeficiencyType {
  const mapped = AI_CLASS_TO_DEFICIENCY[aiClass];
  if (!mapped) {
    console.warn(`Unknown AI deficiency class: ${aiClass}, defaulting to healthy`);
    return "healthy";
  }
  return mapped;
}

export function mapAiSeverity(aiSeverity: string): SeverityLevel {
  return AI_SEVERITY_TO_LEVEL[aiSeverity] ?? "mild";
}

export function mapClassProbabilities(probs: Record<string, number>): PredictionProbability[] {
  if (!probs) return [];

  // Handle both formats
  const get = (key1: string, key2: string) =>
    probs[key1] ?? probs[key2] ?? 0;

  return [
    { deficiency: "nitrogen",   probability: get("nitrogen_deficient",   "Nitrogen Deficient"),   label: "Nitrogen (N)"   },
    { deficiency: "phosphorus", probability: get("phosphorus_deficient", "Phosphorus Deficient"), label: "Phosphorus (P)" },
    { deficiency: "potassium",  probability: get("potassium_deficient",  "Potassium Deficient"),  label: "Potassium (K)"  },
    { deficiency: "iron",       probability: get("iron_deficient",       "Iron Deficient"),       label: "Iron (Fe)"      },
    { deficiency: "zinc",       probability: get("zinc_deficient",       "Zinc Deficient"),       label: "Zinc (Zn)"      },
    { deficiency: "healthy",    probability: get("healthy",              "Healthy"),              label: "Healthy"        },
  ];
}