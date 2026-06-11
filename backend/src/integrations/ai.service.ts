import axios, { type AxiosInstance } from "axios";
import FormData from "form-data";
import { z } from "zod";
import { getEnv } from "../config/app-config";
import { logger } from "../config/logger";
import { ValidationError } from "../utils/errors";
import type { CropType } from "../types/analysis.types";

const aiPredictResponseSchema = z.object({
  deficiencyType: z.string(),
  confidenceScore: z.number().min(0).max(1),
  severity: z.enum(["LOW", "MEDIUM", "HIGH"]),
  recommendations: z.array(z.string()),
  gradcamUrl: z.string().url().optional(),
});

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
  heatmap_url: z.string().nullable().optional(),
  crop_type: z.string().nullable().optional(),
  report_summary: z.string(),
  symptom_description: z.string(),
  recommendations: z.array(z.string()),
  processing_time_ms: z.number(),
  model_version: z.string(),
});

export type AiPredictResponse = z.infer<typeof aiPredictResponseSchema>;
export type AiDiagnoseResponse = z.infer<typeof aiDiagnoseResponseSchema>;

export class AiService {
  private readonly client: AxiosInstance;

  constructor() {
    const env = getEnv();
    this.client = axios.create({
      baseURL: env.AI_SERVICE_URL,
      timeout: env.AI_SERVICE_TIMEOUT_MS,
    });
  }

  async healthCheck(): Promise<{ status: string; modelLoaded?: boolean }> {
    const start = Date.now();
    const { data } = await this.client.get("/health");
    logger.debug({ latencyMs: Date.now() - start }, "AI health check");
    return data as { status: string; modelLoaded?: boolean };
  }

  async getModelInfo(): Promise<Record<string, unknown>> {
    try {
      const { data } = await this.client.get("/model/info");
      return data as Record<string, unknown>;
    } catch {
      return { version: "unknown", endpoint: "/api/v1/diagnose" };
    }
  }

  async getModelMetrics(): Promise<Record<string, unknown>> {
    try {
      const { data } = await this.client.get("/model/metrics");
      return data as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  async predict(imageBuffer: Buffer, mimeType: string, cropType: CropType): Promise<AiDiagnoseResponse> {
  const start = Date.now();
  try {
    // ✅ Log buffer size to debug
    logger.info({ bufferSize: imageBuffer.length, mimeType, cropType }, "Sending to AI service");

    if (!imageBuffer || imageBuffer.length === 0) {
      throw new Error("Image buffer is empty — file may not have saved correctly");
    }

    const form = new FormData();
    form.append("image", imageBuffer, {
      filename: "leaf.jpg",
      contentType: "image/jpeg", // ✅ Always use jpeg
    });
    form.append(
      "metadata",
      JSON.stringify({ crop_type: cropType }),
    );

    const { data } = await this.client.post("/api/v1/diagnose", form, {
      headers: form.getHeaders(),
      maxBodyLength: Infinity,  // ✅ Allow large files
      maxContentLength: Infinity,
    });

    const parsed = aiDiagnoseResponseSchema.safeParse(data);
    if (!parsed.success) {
      logger.warn({ issues: parsed.error.flatten() }, "AI response loose validation");
      return data as AiDiagnoseResponse;
    }

    logger.info({ latencyMs: Date.now() - start }, "AI diagnose completed");
    return parsed.data;
  } catch (err) {
    logger.error({ err, latencyMs: Date.now() - start }, "AI diagnose failed");
    throw err;
  }
}

  async predictSpecEndpoint(imageUrl: string): Promise<AiPredictResponse> {
    const { data } = await this.client.post("/predict", { imageUrl });
    const parsed = aiPredictResponseSchema.safeParse(data);
    if (!parsed.success) {
      throw new ValidationError("Invalid AI predict response", parsed.error.flatten());
    }
    return parsed.data;
  }

  async gradcam(imageUrl: string): Promise<{ gradcamUrl: string }> {
    const { data } = await this.client.post("/gradcam", { imageUrl });
    return data as { gradcamUrl: string };
  }
}

export const aiService = new AiService();
