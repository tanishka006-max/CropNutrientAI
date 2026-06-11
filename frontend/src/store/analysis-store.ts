import { create } from "zustand";
import type { AnalysisResult } from "@/types/analysis.types";

interface AnalysisStore {
  currentAnalysis: AnalysisResult | null;
  analysisHistory: AnalysisResult[];
  isAnalyzing: boolean;
  error: string | null;
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void;
  setAnalysisHistory: (history: AnalysisResult[]) => void;
  addToHistory: (analysis: AnalysisResult) => void;
  updateAnalysis: (id: string, partial: Partial<AnalysisResult>) => void;
  setAnalyzing: (analyzing: boolean) => void;
  setError: (error: string | null) => void;
  clearCurrent: () => void;
}

export const useAnalysisStore = create<AnalysisStore>((set) => ({
  currentAnalysis: null,
  analysisHistory: [],
  isAnalyzing: false,
  error: null,

  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),

  setAnalysisHistory: (history) => set({ analysisHistory: history }),

  addToHistory: (analysis) =>
    set((state) => ({
      analysisHistory: [analysis, ...state.analysisHistory],
    })),

  updateAnalysis: (id, partial) =>
    set((state) => ({
      currentAnalysis:
        state.currentAnalysis?.id === id
          ? { ...state.currentAnalysis, ...partial }
          : state.currentAnalysis,
      analysisHistory: state.analysisHistory.map((a) =>
        a.id === id ? { ...a, ...partial } : a
      ),
    })),

  setAnalyzing: (isAnalyzing) => set({ isAnalyzing }),

  setError: (error) => set({ error }),

  clearCurrent: () => set({ currentAnalysis: null, error: null }),
}));
