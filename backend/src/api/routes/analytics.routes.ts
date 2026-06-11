import { Router } from "express";
import { analyticsController } from "../controllers/analytics.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validateQuery } from "../../middleware/validate";
import { analyticsQuerySchema } from "../schemas/analytics.schema";

const router = Router();

router.get("/health", (req, res, next) => analyticsController.health(req, res, next));

router.use(authenticate);

router.get(
  "/dashboard",
  authorize("admin", "agronomist", "researcher"),
  validateQuery(analyticsQuerySchema),
  (req, res, next) => analyticsController.dashboard(req, res, next),
);

router.get(
  "/model-metrics",
  authorize("admin", "researcher"),
  (req, res, next) => analyticsController.modelMetrics(req, res, next),
);

export default router;
