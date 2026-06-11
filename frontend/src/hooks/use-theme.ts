"use client";

import { useThemeStore } from "@/store/theme-store";
import { useEffect } from "react";

export function useTheme() {
  const { theme, language, sidebarCollapsed, setTheme, toggleTheme, setLanguage, toggleSidebar } =
    useThemeStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return { theme, language, sidebarCollapsed, setTheme, toggleTheme, setLanguage, toggleSidebar };
}
