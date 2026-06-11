import type { Response } from "express";
import type { ApiResponse, PaginatedResponse } from "../types/api.types";
import { AppError } from "./errors";

export function sendSuccess<T>(res: Response, data: T, message = "Success", statusCode = 200): void {
  const body: ApiResponse<T> = { success: true, message, data };
  res.status(statusCode).json(body);
}

export function sendPaginated<T>(
  res: Response,
  payload: PaginatedResponse<T>,
  message = "Success",
): void {
  res.status(200).json({ success: true, message, ...payload });
}

export function sendError(res: Response, error: AppError): void {
  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    error: { code: error.code, details: error.details },
  });
}
