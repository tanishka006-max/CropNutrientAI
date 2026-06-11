"use client";

import { useCallback } from "react";
import { useAnalysisStore } from "@/store/analysis-store";
import { predictionService } from "@/services/prediction.service";
import type { AgronomistReview } from "@/types/analysis.types";
import toast from "react-hot-toast";

export function useAnalysis() {
  const {
    currentAnalysis,
    analysisHistory,
    isAnalyzing,
    error,
    setCurrentAnalysis,
    setAnalysisHistory,
    setAnalyzing,
    setError,
    updateAnalysis,
    clearCurrent,
  } = useAnalysisStore();

  const fetchAnalysis = useCallback(
    async (analysisId: string) => {
      setAnalyzing(true);
      setError(null);
      try {
        const res = await predictionService.getAnalysis(analysisId);
        setCurrentAnalysis(res.data);
        return res.data;
      } catch (err: unknown) {
        const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to fetch analysis";
        setError(message);
        toast.error(message);
      } finally {
        setAnalyzing(false);
      }
    },
    [setCurrentAnalysis, setAnalyzing, setError]
  );

  const triggerAnalysis = useCallback(
    async (s3Key: string, cropType: string) => {
      setAnalyzing(true);
      setError(null);
      try {
        const res = await predictionService.triggerAnalysis(s3Key, cropType);
        setCurrentAnalysis(res.data);
        return res.data;
      } catch (err: unknown) {
        const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Analysis failed";
        setError(message);
        toast.error(message);
        throw err;
      } finally {
        setAnalyzing(false);
      }
    },
    [setCurrentAnalysis, setAnalyzing, setError]
  );

  const submitReview = useCallback(
    async (
      analysisId: string,
      review: Omit<AgronomistReview, "reviewerId" | "reviewerName" | "reviewedAt">
    ) => {
      try {
        const res = await predictionService.submitAgronomistReview(analysisId, review);
        const updated = res.data;
        updateAnalysis(analysisId, {
          agronomistReview: updated.agronomistReview,
          status: updated.status,
        });
        toast.success("Review submitted successfully");
        return updated;
      } catch {
        toast.error("Failed to submit review");
        throw new Error("Failed to submit review");
      }
    },
    [updateAnalysis]
  );

  const loadHistory = useCallback(
    async (filters = {}) => {
      try {
        const res = await predictionService.getAnalysisHistory(filters);
        setAnalysisHistory(res.data);
        return res;
      } catch {
        toast.error("Failed to load analysis history");
      }
    },
    [setAnalysisHistory]
  );

  return {
    currentAnalysis,
    analysisHistory,
    isAnalyzing,
    error,
    fetchAnalysis,
    triggerAnalysis,
    submitReview,
    loadHistory,
    clearCurrent,
  };
}
