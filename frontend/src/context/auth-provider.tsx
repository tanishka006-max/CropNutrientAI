"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useAuthStore } from "@/store/auth-store";
import {
  getAccessToken,
  isMockToken,
  hasRealBackendToken,
  clearTokens,
} from "@/lib/auth";
import toast from "react-hot-toast";

interface AuthContextValue {
  isInitialized: boolean;
}

const AuthContext = createContext<AuthContextValue>({ isInitialized: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, setUser, logout, setLoading, isAuthenticated } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      const token = getAccessToken();

      if (token && isMockToken(token)) {
        logout();
        toast.error(
          "Demo session cleared. Log in again while the backend is running (port 4000).",
          { duration: 6000 },
        );
        return;
      }

      if (!token) {
        if (isAuthenticated) logout();
        return;
      }

      if (user) return;

      setLoading(true);
      try {
        const { authService } = await import("@/services/auth.service");
        const res = await authService.getProfile();
        setUser(res.data);
      } catch {
        clearTokens();
        logout();
      } finally {
        setLoading(false);
      }
    };

    void initAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ isInitialized: true }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);
export { hasRealBackendToken };
