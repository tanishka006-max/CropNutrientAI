import { z } from "zod";

export const analyticsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  cropType: z.enum(["rice", "wheat", "maize", "other"]).optional(),
  state: z.string().optional(),
});
