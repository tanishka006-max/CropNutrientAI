import jwt from "jsonwebtoken";
import { getEnv } from "../config/app-config";
import type { UserRole } from "../types/auth.types";

export interface JwtPayload {
  userId: string;
  role: UserRole;
}

export function signAccessToken(payload: JwtPayload): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function signRefreshToken(payload: JwtPayload): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, getEnv().JWT_ACCESS_SECRET) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, getEnv().JWT_REFRESH_SECRET) as JwtPayload;
}

export function getAccessTokenExpiresInSeconds(): number {
  const raw = getEnv().JWT_ACCESS_EXPIRES_IN;
  if (raw.endsWith("m")) return parseInt(raw, 10) * 60;
  if (raw.endsWith("h")) return parseInt(raw, 10) * 3600;
  if (raw.endsWith("d")) return parseInt(raw, 10) * 86400;
  return 900;
}
