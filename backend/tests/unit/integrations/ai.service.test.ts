import { describe, it, expect } from "vitest";
import { z } from "zod";

const aiDiagnoseResponseSchema = z.object({
  diagnosis_id: z.string(),
  deficiency_class: z.string(),
  confidence: z.number().min(0).max(1),
  severity: z.string(),
  class_probabilities: z.object({
    nitrogen_deficient: z.number(),
    phosphorus_deficient: z.number(),
    potassium_deficient: z.number(),
    iron_deficient: z.number(),
    zinc_deficient: z.number(),
    healthy: z.number(),
  }),
  recommendations: z.array(z.string()),
  processing_time_ms: z.number(),
  model_version: z.string(),
  report_summary: z.string(),
  symptom_description: z.string(),
});

describe("AI response validation", () => {
  it("accepts valid diagnose response shape", () => {
    const sample = {
      diagnosis_id: "abc",
      deficiency_class: "Nitrogen Deficient",
      confidence: 0.91,
      severity: "Severe",
      class_probabilities: {
        nitrogen_deficient: 0.91,
        phosphorus_deficient: 0.02,
        potassium_deficient: 0.02,
        iron_deficient: 0.02,
        zinc_deficient: 0.02,
        healthy: 0.01,
      },
      recommendations: ["Apply urea"],
      processing_time_ms: 120,
      model_version: "1.0.0",
      report_summary: "N deficiency detected",
      symptom_description: "Yellow leaves",
    };
    expect(aiDiagnoseResponseSchema.safeParse(sample).success).toBe(true);
  });
});
