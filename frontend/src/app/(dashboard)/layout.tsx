"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { MobileNav } from "@/components/layout/mobile-nav";
import { OfflineBanner } from "@/components/farmer/offline-banner";
import { useAuthStore } from "@/store/auth-store";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, _hasHydrated } = useAuthStore();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    // FIX: only redirect AFTER Zustand persist has finished reading
    // localStorage. Before _hasHydrated=true, isAuthenticated is always
    // false even for logged-in users — redirecting here caused the loop
    // where login succeeded but the page stayed on /login.
    if (_hasHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [_hasHydrated, isAuthenticated, router]);

  // Show spinner only during the brief rehydration window (<100ms usually)
  if (!_hasHydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  // Hydrated but not authenticated — blank while router.replace fires
  if (!isAuthenticated) return null;

  return (
    <>
      <OfflineBanner />
      <AppShell>{children}</AppShell>
      <MobileNav />
    </>
  );
}