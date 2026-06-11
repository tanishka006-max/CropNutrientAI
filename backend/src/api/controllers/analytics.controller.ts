import type { Response, NextFunction } from "express";
import { analyticsService } from "../services/analytics.service";
import { sendSuccess } from "../../utils/response";
import type { Request } from "express";

export class AnalyticsController {
  async dashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await analyticsService.getDashboardStats(req.query as {
        from?: string;
        to?: string;
      });
      sendSuccess(res, stats, "Dashboard stats retrieved");
    } catch (err) {
      next(err);
    }
  }

  async modelMetrics(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const metrics = await analyticsService.getModelMetrics();
      sendSuccess(res, metrics, "Model metrics retrieved");
    } catch (err) {
      next(err);
    }
  }

  async health(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const health = await analyticsService.getSystemHealth();
      sendSuccess(res, health, "System health retrieved");
    } catch (err) {
      next(err);
    }
  }
}

export const analyticsController = new AnalyticsController();
