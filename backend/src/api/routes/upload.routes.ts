import { Router } from "express";
import { z } from "zod";
import { uploadController } from "../controllers/upload.controller";
import { authenticate } from "../../middleware/auth";
import { upload } from "../../middleware/upload";
import { validateBody } from "../../middleware/validate";

const presignedSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/jpg", "image/png", "image/webp"]),
});

const router: Router = Router();

router.use(authenticate);

router.post("/validate", upload.single("image"), (req, res, next) =>
  uploadController.validate(req, res, next),
);

router.post("/presigned", validateBody(presignedSchema), (req, res, next) =>
  uploadController.presigned(req, res, next),
);

export default router;
