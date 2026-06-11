import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { sendError } from "../utils/response";
import { logger } from "../config/logger";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err }, err.message);
    }
    sendError(res, err);
    return;
  }
  logger.error({ err }, "Unhandled error");
  sendError(
    res,
    new AppError(500, "INTERNAL_ERROR", "An unexpected error occurred"),
  );
}
