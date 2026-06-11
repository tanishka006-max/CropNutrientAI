import express, { Router } from "express";
import { analysisController } from "../controllers/analysis.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { upload } from "../../middleware/upload";
import { validateBody, validateParams, validateQuery } from "../../middleware/validate";
import {
  predictSchema,
  analysisIdParamSchema,
  listAnalysesQuerySchema,
  reviewSchema,
} from "../schemas/analysis.schema";

const router: express.Router = Router();

router.use(authenticate);

/**
 * @openapi
 * /analysis/predict:
 *   post:
 *     tags: [Analysis]
 *     summary: Upload image and queue AI analysis
 */
router.post(
  "/predict",
  upload.single("image"),
  validateBody(predictSchema),
  (req, res, next) => analysisController.predict(req, res, next),
);

router.get("/", validateQuery(listAnalysesQuerySchema), (req, res, next) =>
  analysisController.list(req, res, next),
);

router.get("/:analysisId", validateParams(analysisIdParamSchema), (req, res, next) =>
  analysisController.getById(req, res, next),
);

router.post(
  "/:analysisId/review",
authorize("agronomist", "admin", "extension_officer", "farmer"),
  validateParams(analysisIdParamSchema),
  validateBody(reviewSchema),
  (req, res, next) => analysisController.submitReview(req, res, next),
);

router.get(
  "/:analysisId/report",
  validateParams(analysisIdParamSchema),
  (req, res, next) => analysisController.getReport(req, res, next),
);

export default router;
