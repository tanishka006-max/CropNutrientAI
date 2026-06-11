import { z } from "zod";

export const predictSchema = z.object({
  cropType: z.enum(["rice", "wheat", "maize", "other"]),
  location: z.string().optional(),
});

export const analysisIdParamSchema = z.object({
  analysisId: z.string().uuid(),
});

export const listAnalysesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum(["pending", "processing", "completed", "failed", "reviewed", "corrected"])
    .optional(),
  cropType: z.enum(["rice", "wheat", "maize", "other"]).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export const reviewSchema = z.object({
  isCorrect: z.boolean(),
  correctedDeficiency: z
    .enum(["nitrogen", "phosphorus", "potassium", "iron", "zinc", "healthy"])
    .optional(),
  rating: z.number().int().min(1).max(5),
  feedback: z.string().max(2000).optional(),
  flagForRetraining: z.boolean().default(false),
  escalated: z.boolean().default(false),
});
