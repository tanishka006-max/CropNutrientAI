import { z } from "zod";
import { ACCEPTED_IMAGE_TYPES, MAX_FILE_SIZE_MB } from "./constants";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  confirmPassword: z.string(),
  role: z.enum(["farmer", "agronomist", "extension_officer", "researcher", "admin"]),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian phone number").optional().or(z.literal("")),
  location: z.string().optional(),
  preferredLanguage: z.enum(["en", "hi", "mr", "ta", "te"]).default("en"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const agronomistReviewSchema = z.object({
  isCorrect: z.boolean(),
  correctedDeficiency: z.enum(["nitrogen", "phosphorus", "potassium", "iron", "zinc", "healthy"]).optional(),
  rating: z.number().min(1).max(5),
  feedback: z.string().max(500).optional(),
  flagForRetraining: z.boolean().default(false),
  escalated: z.boolean().default(false),
});

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const type = file.type?.toLowerCase() || "";
  const accepted = ACCEPTED_IMAGE_TYPES.includes(type) || type === "image/webp";
  if (!accepted) {
    return { valid: false, error: "Only JPEG, PNG, or WebP images are accepted." };
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    return { valid: false, error: `File size must be less than ${MAX_FILE_SIZE_MB}MB.` };
  }
  return { valid: true };
}

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type AgronomistReviewInput = z.infer<typeof agronomistReviewSchema>;
