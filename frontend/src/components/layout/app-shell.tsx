"use client";

import { type ReactNode, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";
import { useThemeStore } from "@/store/theme-store";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { sidebarCollapsed } = useThemeStore();
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className={cn("transition-all duration-250", sidebarCollapsed ? "ml-[68px]" : "ml-[244px]")}>
        <Navbar />
        <main className="pt-16 px-5 py-5">
          {children}
        </main>
      </div>
    </div>
  );
}