import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { validateBody } from "../../middleware/validate";
import { authenticate } from "../../middleware/auth";
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "../schemas/auth.schema";

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 */
router.post("/register", validateBody(registerSchema), (req, res, next) =>
  authController.register(req, res, next),
);

router.post("/login", validateBody(loginSchema), (req, res, next) =>
  authController.login(req, res, next),
);

router.post("/refresh", validateBody(refreshTokenSchema), (req, res, next) =>
  authController.refresh(req, res, next),
);

router.post("/logout", authenticate, (req, res, next) =>
  authController.logout(req, res, next),
);

router.get("/me", authenticate, (req, res, next) => authController.me(req, res, next));

router.post("/forgot-password", validateBody(forgotPasswordSchema), (req, res, next) =>
  authController.forgotPassword(req, res, next),
);

router.post("/reset-password", validateBody(resetPasswordSchema), (req, res, next) =>
  authController.resetPassword(req, res, next),
);

router.post(
  "/change-password",
  authenticate,
  validateBody(changePasswordSchema),
  (req, res, next) => authController.changePassword(req, res, next),
);

export default router;
