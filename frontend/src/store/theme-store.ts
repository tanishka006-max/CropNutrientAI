import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Language } from "@/types/auth.types";

interface ThemeStore {
  language: Language;
  theme: "light" | "dark";
  sidebarCollapsed: boolean;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      language: "en",
      theme: "light",
      sidebarCollapsed: false,

      setLanguage: (language) => set({ language }),

      setTheme: (theme) => set({ theme }),

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
    }),
    {
      name: "cropai-theme",
    }
  )
);
