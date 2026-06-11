// Mock authentication – works 100% without a backend.
// Stores users in localStorage so sessions persist across refreshes.

import type { User, AuthTokens } from "@/types/auth.types";
import type { RegisterData, LoginCredentials } from "@/types/auth.types";

const USERS_KEY = "cropai_mock_users";
const MOCK_TOKEN = "mock-jwt-token-cropnutrient-ai";

function getUsers(): (User & { password: string })[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users: (User & { password: string })[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function makeTokens(): AuthTokens {
  return {
    accessToken: MOCK_TOKEN,
    refreshToken: MOCK_TOKEN + "-refresh",
    expiresIn: 86400,
  };
}

export function mockRegister(data: RegisterData): { user: User; tokens: AuthTokens } {
  const users = getUsers();
  const existing = users.find((u) => u.email === data.email);
  if (existing) throw new Error("An account with this email already exists.");

  const newUser: User & { password: string } = {
    id: crypto.randomUUID(),
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role,
    phone: data.phone,
    location: data.location,
    preferredLanguage: data.preferredLanguage ?? "en",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveUsers(users);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _p, ...user } = newUser;
  return { user, tokens: makeTokens() };
}

export function mockLogin(credentials: LoginCredentials): { user: User; tokens: AuthTokens } {
  const users = getUsers();
  const found = users.find((u) => u.email === credentials.email);

  if (!found) throw new Error("No account found with this email address.");
  if (found.password !== credentials.password) throw new Error("Incorrect password.");

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _p, ...user } = found;
  return { user, tokens: makeTokens() };
}

export function mockGetProfile(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("cropai-auth");
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return parsed?.state?.user ?? null;
  } catch {
    return null;
  }
}
