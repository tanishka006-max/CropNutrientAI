import { prisma } from "../../config/database";
import { NotFoundError, ForbiddenError } from "../../utils/errors";
import { toAnalysisResult } from "./analysis.mapper";
import type { AnalysisResult } from "../../types/analysis.types";
import type { DeficiencyType } from "../../types/analysis.types";

export class ReviewService {
  async submitReview(
    analysisId: string,
    reviewerId: string,
    data: {
      isCorrect: boolean;
      correctedDeficiency?: DeficiencyType;
      rating: number;
      feedback?: string;
      flagForRetraining: boolean;
      escalated: boolean;
    },
  ): Promise<AnalysisResult> {
    const analysis = await prisma.analysis.findUnique({ where: { id: analysisId } });
    if (!analysis) throw new NotFoundError("Analysis not found");
    if (analysis.status !== "completed") {
      throw new ForbiddenError("Analysis must be completed before review");
    }

    await prisma.review.create({
      data: {
        analysisId,
        reviewerId,
        isCorrect: data.isCorrect,
        correctedDeficiency: data.correctedDeficiency,
        rating: data.rating,
        feedback: data.feedback,
        flagForRetraining: data.flagForRetraining,
        escalated: data.escalated,
      },
    });

    const updated = await prisma.analysis.update({
      where: { id: analysisId },
      data: { status: data.isCorrect ? "reviewed" : "corrected" },
      include: {
        uploadedImage: true,
        prediction: { include: { recommendations: true } },
        gradCam: true,
        reviews: { include: { reviewer: true } },
      },
    });

    return toAnalysisResult(updated);
  }
}

export const reviewService = new ReviewService();
