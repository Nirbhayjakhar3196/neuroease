import type { ApiErrorResponse, ApiSuccessResponse, ErrorCode } from "@neuroease/contracts";
import type { Request, Response } from "express";

export function sendSuccess<T>(
  req: Request,
  res: Response,
  data: T,
  statusCode = 200,
): Response<ApiSuccessResponse<T>> {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
    requestId: req.requestId,
  });
}

export function sendError(
  req: Request,
  res: Response,
  statusCode: number,
  code: ErrorCode,
  message: string,
  details?: unknown,
): Response<ApiErrorResponse> {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    requestId: req.requestId,
  });
}

