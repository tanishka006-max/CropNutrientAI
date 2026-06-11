import { z } from "zod";

const userRole = z.enum([
  "farmer",
  "agronomist",
  "extension_officer",
  "researcher",
  "admin",
]);

const language = z.enum(["en", "hi", "mr", "ta", "te"]);

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: userRole.default("farmer"),
  phone: z.string().optional(),
  location: z.string().optional(),
  preferredLanguage: language.optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});
