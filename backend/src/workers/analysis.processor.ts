import { Worker, type Job } from "bullmq";
import { prisma } from "../config/database";
import { aiService } from "../integrations/ai.service";
import { analysisService } from "../api/services/analysis.service";
import { notificationQueue, reportQueue } from "../jobs/queues";
import { QUEUE_NAMES, type AnalysisJobPayload } from "../jobs/queue.types";
import { getEnv } from "../config/app-config";
import { logger } from "../config/logger";
import {
  mapAiDeficiencyClass,
  mapAiSeverity,
  mapClassProbabilities,
} from "../utils/ai-mapper";
import { CONFIDENCE_THRESHOLD } from "../types/constants";

// ─── Fertilizer Database ────────────────────────────────────────────────────

const FERTILIZER_DB: Record<string, {
  name: string; type: string; dosage: number;
  method: string; timing: string; warnings: string[];
}[]> = {
  nitrogen: [
    {
      name: "Urea (46-0-0)", type: "Nitrogenous Fertilizer", dosage: 65,
      method: "Top dressing / Broadcast", timing: "Split: tillering + panicle initiation",
      warnings: ["Avoid before heavy rain", "Use inhibitor in waterlogged areas"],
    },
    {
      name: "DAP (18-46-0)", type: "Complex Fertilizer", dosage: 50,
      method: "Basal application", timing: "At sowing/transplanting",
      warnings: ["Do not mix with alkaline fertilizers"],
    },
  ],
  phosphorus: [
    {
      name: "Single Super Phosphate (SSP)", type: "Phosphatic Fertilizer", dosage: 375,
      method: "Basal soil incorporation", timing: "Before sowing",
      warnings: ["Ineffective in waterlogged soils", "Apply with organic matter"],
    },
    {
      name: "DAP (18-46-0)", type: "Complex Fertilizer", dosage: 100,
      method: "Basal application", timing: "At planting",
      warnings: ["Avoid contact with seeds"],
    },
  ],
  potassium: [
    {
      name: "Muriate of Potash (MOP)", type: "Potassic Fertilizer", dosage: 60,
      method: "Broadcast + incorporation", timing: "Split: 50% basal + 50% at tillering",
      warnings: ["Avoid excess in saline soils"],
    },
    {
      name: "Sulphate of Potash (SOP)", type: "Potassic Fertilizer", dosage: 50,
      method: "Soil application", timing: "Basal dose at sowing",
      warnings: ["Preferred for chloride-sensitive crops"],
    },
  ],
  iron: [
    {
      name: "Ferrous Sulphate (FeSO₄)", type: "Micronutrient Fertilizer", dosage: 25,
      method: "Soil application or 0.5% foliar spray", timing: "At symptom appearance",
      warnings: ["Soil pH > 7 reduces effectiveness", "Use chelated form for severe cases"],
    },
    {
      name: "Chelated Iron (Fe-EDTA)", type: "Chelated Micronutrient", dosage: 5,
      method: "Foliar spray (0.1-0.5%)", timing: "Early morning application",
      warnings: ["Store in cool dry place", "Do not mix with phosphate fertilizers"],
    },
  ],
  zinc: [
    {
      name: "Zinc Sulphate (ZnSO₄·7H₂O)", type: "Micronutrient Fertilizer", dosage: 25,
      method: "Soil application or 0.5% foliar spray", timing: "Basal or at symptom appearance",
      warnings: ["Avoid excess — toxic at high doses", "pH above 7 reduces availability"],
    },
    {
      name: "Chelated Zinc (Zn-EDTA)", type: "Chelated Micronutrient", dosage: 3,
      method: "Foliar spray", timing: "2-3 applications at 10-day intervals",
      warnings: ["Do not mix with alkaline pesticides"],
    },
  ],
  healthy: [
    {
      name: "NPK Balanced Fertilizer (10-26-26)", type: "Complex Fertilizer", dosage: 50,
      method: "Basal application", timing: "At sowing for maintenance",
      warnings: ["Apply as preventive maintenance only"],
    },
  ],
};

function getRecommendations(
  deficiency: string,
  _aiRecs: string[],
): Array<{
  name: string; type: string; dosage: number; applicationMethod: string;
  timing: string; warnings: string[]; exceedsLimit: boolean;
}> {
  const key = deficiency
    .toLowerCase()
    .replace("_deficiency", "")
    .replace("_deficient", "");

  const dbRecs = FERTILIZER_DB[key] ?? FERTILIZER_DB["healthy"];

  return dbRecs.map((r) => ({
    name: r.name,
    type: r.type,
    dosage: r.dosage,
    applicationMethod: r.method,
    timing: r.timing,
    warnings: r.warnings,
    exceedsLimit: false,
  }));
}

// ─── Worker ─────────────────────────────────────────────────────────────────

export function createAnalysisWorker(): Worker<AnalysisJobPayload> {
  return new Worker<AnalysisJobPayload>(
    QUEUE_NAMES.analysis,
    async (job: Job<AnalysisJobPayload>) => {
      const { analysisId, userId, imageS3Key, mimeType, cropType } = job.data;

      await prisma.analysis.update({
        where: { id: analysisId },
        data: { status: "processing" },
      });

      try {
        const buffer = await analysisService.getImageBuffer(imageS3Key);
        logger.info(
          { bufferSize: buffer.length, first4bytes: buffer.slice(0, 4).toString("hex") },
          "Image buffer loaded",
        );

        const aiResult = await aiService.predict(buffer, mimeType, cropType);

        const primaryDeficiency = mapAiDeficiencyClass(aiResult.deficiency_class);
        const severity = mapAiSeverity(aiResult.severity);
        const lowConfidence = aiResult.confidence < CONFIDENCE_THRESHOLD;

        // ✅ Store probabilities as proper array for frontend
        const probabilitiesArray = mapClassProbabilities(aiResult.class_probabilities);
        logger.info({ probabilitiesArray }, "Mapped probabilities");

        await prisma.$transaction(async (tx) => {
          await tx.prediction.create({
            data: {
              analysisId,
              primaryDeficiency,
              confidence: aiResult.confidence,
              severity,
              symptoms: [aiResult.symptom_description],
              // ✅ Store as array directly — mapper returns PredictionProbability[]
              probabilities: probabilitiesArray as unknown as object,
              recommendations: {
                // ✅ Use structured fertilizer DB instead of raw AI text
                create: getRecommendations(primaryDeficiency, aiResult.recommendations),
              },
            },
          });

          if (aiResult.heatmap_url) {
            await tx.gradCam.create({
              data: {
                analysisId,
                heatmapUrl: aiResult.heatmap_url,
                affectedRegions: [],
                interpretationText: aiResult.report_summary,
                confidenceReasoning: `Model confidence: ${(aiResult.confidence * 100).toFixed(1)}%`,
                featureImportance: [],
                explainabilityScore: aiResult.confidence,
              },
            });
          }

          await tx.analysis.update({
            where: { id: analysisId },
            data: {
              status: "completed",
              inferenceLatencyMs: Math.round(aiResult.processing_time_ms),
              modelVersion: aiResult.model_version,
              lowConfidenceWarning: lowConfidence,
            },
          });
        });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (user) {
          await notificationQueue.add("notify", {
            userId,
            email: user.email,
            name: user.name,
            analysisId,
            deficiency: primaryDeficiency,
            type: "analysis_complete",
          });
        }

        await reportQueue.add("generate", { analysisId, userId });
        logger.info({ analysisId, jobId: job.id }, "Analysis job completed");
      } catch (err) {
        await prisma.analysis.update({
          where: { id: analysisId },
          data: {
            status: "failed",
            errorMessage: err instanceof Error ? err.message : "Unknown error",
          },
        });
        logger.error({ err, analysisId }, "Analysis job failed");
        throw err;
      }
    },
    {
      connection: getEnv().REDIS_URL.startsWith("rediss://")
        ? { url: getEnv().REDIS_URL, tls: { rejectUnauthorized: false } }
        : { url: getEnv().REDIS_URL },
      concurrency: 5,
    },
  );
}