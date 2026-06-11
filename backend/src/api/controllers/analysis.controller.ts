import type { Response, NextFunction } from "express";
import { analysisService } from "../services/analysis.service";
import { reviewService } from "../services/review.service";
import { reportService } from "../services/report.service";
import { sendSuccess, sendPaginated } from "../../utils/response";
import type { Request } from "express";

export class AnalysisController {
  async predict(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ success: false, message: "Image file is required" });
        return;
      }
      const { cropType, location } = req.body as {
        cropType: "rice" | "wheat" | "maize" | "other";
        location?: string;
      };
      const result = await analysisService.createPredictionJob(
        req.user!.userId,
        req.file,
        cropType,
        location,
      );
      sendSuccess(res, result, "Analysis job queued", 202);
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { analysisId } = req.params as { analysisId: string };
      const isAdmin = req.user!.role === "admin";
      const result = await analysisService.getById(req.user!.userId, analysisId, isAdmin);
      sendSuccess(res, result, "Analysis retrieved");
    } catch (err) {
      next(err);
    }
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = req.query as unknown as {
        page: number;
        limit: number;
        status?: string;
        cropType?: string;
        from?: string;
        to?: string;
      };
      const isAdmin = req.user!.role === "admin";
      const { items, total } = await analysisService.list(req.user!.userId, query, isAdmin);
      sendPaginated(res, {
        data: items,
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      });
    } catch (err) {
      next(err);
    }
  }

  async submitReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { analysisId } = req.params as { analysisId: string };
      const result = await reviewService.submitReview(
        analysisId,
        req.user!.userId,
        req.body,
      );
      sendSuccess(res, result, "Review submitted");
    } catch (err) {
      next(err);
    }
  }

  async getReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { analysisId } = req.params as { analysisId: string };
      let url = await reportService.getReportUrl(analysisId);
      if (!url) {
        url = await reportService.generatePdf(analysisId, req.user!.userId);
      }
      sendSuccess(res, { pdfUrl: url }, "Report URL retrieved");
    } catch (err) {
      next(err);
    }
  }
}

export const analysisController = new AnalysisController();
