"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuthStore } from "@/store/auth-store";
import type { LoginCredentials, RegisterData } from "@/types/auth.types";
import { setTokens, clearTokens } from "@/lib/auth";
import { mockLogin, mockRegister } from "@/lib/mock-auth";
import toast from "react-hot-toast";

const ALLOW_MOCK = process.env.NEXT_PUBLIC_ALLOW_MOCK_AUTH === "true";

function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string };
    if (data?.message) return data.message;
    if (err.response?.status === 500)
      return "Backend error (500). Check PostgreSQL and run: cd backend && npx prisma migrate dev";
    if (err.response?.status === 401) return "Invalid email or password";
    if (!err.response)
      return "Cannot reach backend at " + (process.env.NEXT_PUBLIC_API_URL ?? ":4000");
  }
  if (err instanceof Error) return err.message;
  return "Request failed";
}

export function useAuth() {
  const router = useRouter();
  const {
    user, isAuthenticated, isLoading, error,
    setUser, setTokens: storeSetTokens,
    logout: storeLogout, setLoading, setError,
  } = useAuthStore();

  const login = useCallback(async (credentials: LoginCredentials) => {
    setLoading(true);
    setError(null);
    let success = false;

    try {
      const { authService } = await import("@/services/auth.service");
      const res = await authService.login(credentials);
      const result = res.data;

      if (!result?.tokens?.accessToken)
        throw new Error("Invalid login response from server");

      setTokens(result.tokens);
      storeSetTokens(result.tokens);
      setUser(result.user);
      toast.success(`Welcome back, ${result.user.name}!`);
      success = true;
    } catch (err: unknown) {
      if (ALLOW_MOCK) {
        try {
          const result = mockLogin(credentials);
          setTokens(result.tokens);
          storeSetTokens(result.tokens);
          setUser(result.user);
          toast.success(`Demo mode: Welcome, ${result.user.name}!`);
          success = true;
        } catch { /* fall through */ }
      }
      if (!success) {
        const message = getApiErrorMessage(err);
        clearTokens();
        storeLogout();
        setError(message);
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }

    if (success) {
      // FIX: requestAnimationFrame waits for the browser to finish the
      // current paint + Zustand to flush state, THEN navigates.
      // setTimeout(0) sometimes fires before React has committed the state
      // update in low-end devices — rAF is more reliable.
      requestAnimationFrame(() => {
        router.push("/dashboard");
      });
    }
  }, [router, setLoading, setError, setUser, storeSetTokens, storeLogout]);

  const register = useCallback(async (data: RegisterData) => {
    setLoading(true);
    setError(null);
    let success = false;

    try {
      const { authService } = await import("@/services/auth.service");
      const res = await authService.register(data);
      const result = res.data;

      setTokens(result.tokens);
      storeSetTokens(result.tokens);
      setUser(result.user);
      toast.success(`Account created! Welcome, ${result.user.name}!`);
      success = true;
    } catch (err: unknown) {
      if (ALLOW_MOCK) {
        try {
          const result = mockRegister(data);
          setTokens(result.tokens);
          storeSetTokens(result.tokens);
          setUser(result.user);
          toast.success(`Demo mode: Welcome, ${result.user.name}!`);
          success = true;
        } catch { /* fall through */ }
      }
      if (!success) {
        const message = getApiErrorMessage(err);
        setError(message);
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }

    if (success) {
      requestAnimationFrame(() => {
        router.push("/dashboard");
      });
    }
  }, [router, setLoading, setError, setUser, storeSetTokens]);

  const logout = useCallback(async () => {
    try {
      const { authService } = await import("@/services/auth.service");
      await authService.logout();
    } catch { /* proceed regardless */ }
    finally {
      storeLogout();
      clearTokens();
      toast.success("Signed out successfully");
      router.push("/login");
    }
  }, [router, storeLogout]);

  return { user, isAuthenticated, isLoading, error, login, register, logout };
}