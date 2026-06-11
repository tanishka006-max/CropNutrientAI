import type { AuthTokens } from "@/types/auth.types";

const ACCESS_TOKEN_KEY = "cropai_access_token";
const REFRESH_TOKEN_KEY = "cropai_refresh_token";

export const MOCK_ACCESS_TOKEN = "mock-jwt-token-cropnutrient-ai";

export function isMockToken(token: string | null): boolean {
  if (!token) return false;
  return token === MOCK_ACCESS_TOKEN || token.startsWith("mock-jwt");
}

export function hasRealBackendToken(): boolean {
  const token = getAccessToken();
  return Boolean(token && !isMockToken(token));
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(tokens: AuthTokens): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function parseJwt(token: string): Record<string, unknown> | null {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}
