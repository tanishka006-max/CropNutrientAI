"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, XCircle, Star, Flag, ArrowUpCircle, Send } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { agronomistReviewSchema, type AgronomistReviewInput } from "@/lib/validations";
import { DEFICIENCIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DeficiencyType } from "@/types/analysis.types";

interface AgronomistReviewPanelProps {
  analysisId: string;
  currentPrediction: DeficiencyType;
  onSubmit: (data: AgronomistReviewInput) => Promise<void>;
  existingReview?: AgronomistReviewInput;
}

export function AgronomistReviewPanel({
  analysisId,
  currentPrediction,
  onSubmit,
  existingReview,
}: AgronomistReviewPanelProps) {
  const [isCorrect, setIsCorrect] = useState<boolean | null>(existingReview?.isCorrect ?? null);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AgronomistReviewInput>({
    resolver: zodResolver(agronomistReviewSchema),
    defaultValues: existingReview ?? {
      isCorrect: true,
      rating: 0,
      flagForRetraining: false,
      escalated: false,
    },
  });

  const rating = watch("rating");
  const flagForRetraining = watch("flagForRetraining");
  const escalated = watch("escalated");

  const handleCorrectToggle = (correct: boolean) => {
    setIsCorrect(correct);
    setValue("isCorrect", correct);
  };

  const handleFormSubmit = async (data: AgronomistReviewInput) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-7 w-7 text-green-600" />
            </div>
            <p className="text-base font-semibold text-gray-900">Review Submitted</p>
            <p className="text-sm text-gray-500">Thank you. Your expert feedback has been recorded.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          Agronomist Review
        </CardTitle>
        <p className="text-xs text-gray-500 mt-0.5">Validate or correct this AI prediction</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
          {/* Correct / Incorrect */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Is the prediction correct?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleCorrectToggle(true)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-medium transition-all",
                  isCorrect === true
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                )}
              >
                <CheckCircle className="h-4 w-4" />
                Correct
              </button>
              <button
                type="button"
                onClick={() => handleCorrectToggle(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-medium transition-all",
                  isCorrect === false
                    ? "border-red-400 bg-red-50 text-red-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                )}
              >
                <XCircle className="h-4 w-4" />
                Incorrect
              </button>
            </div>
          </div>

          {/* Correction Dropdown */}
          {isCorrect === false && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Correct Diagnosis
              </p>
              <select
                {...register("correctedDeficiency")}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-600"
              >
                <option value="">Select correct deficiency…</option>
                {DEFICIENCIES.map((d) => (
                  <option key={d.value} value={d.value} disabled={d.value === currentPrediction}>
                    {d.label} {d.value === currentPrediction ? "(current prediction)" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Star Rating */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Prediction Quality Rating
            </p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setValue("rating", star as 1|2|3|4|5)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "h-6 w-6 transition-colors",
                      (hoveredStar || rating) >= star
                        ? "fill-amber-400 text-amber-400"
                        : "text-gray-200"
                    )}
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-xs text-gray-500 self-center">
                  {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}
                </span>
              )}
            </div>
            {errors.rating && <p className="text-xs text-red-500 mt-1">Rating is required</p>}
          </div>

          {/* Feedback Text */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Expert Notes <span className="font-normal text-gray-400">(optional)</span>
            </p>
            <textarea
              {...register("feedback")}
              rows={3}
              placeholder="Add field observations, soil context, or additional notes…"
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-600 resize-none"
            />
          </div>

          {/* Action Flags */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue("flagForRetraining", !flagForRetraining)}
              className={cn(
                "flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-medium transition-all",
                flagForRetraining
                  ? "border-orange-400 bg-orange-50 text-orange-700"
                  : "border-gray-200 text-gray-600 hover:border-orange-300"
              )}
            >
              <Flag className="h-3.5 w-3.5" />
              Flag for Retraining
            </button>
            <button
              type="button"
              onClick={() => setValue("escalated", !escalated)}
              className={cn(
                "flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-medium transition-all",
                escalated
                  ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-600 hover:border-indigo-300"
              )}
            >
              <ArrowUpCircle className="h-3.5 w-3.5" />
              Escalate to Senior
            </button>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={isCorrect === null || !rating}
            className="w-full"
          >
            <Send className="h-4 w-4" />
            Submit Expert Review
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
