import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { env } from "../config/env";
import { AppError } from "../utils/errors";
import { sendError } from "../utils/response";

export function notFoundHandler(req: Request, res: Response): void {
  sendError(req, res, 404, "NOT_FOUND", `Route ${req.method} ${req.originalUrl} not found`);
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendError(req, res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  if (err instanceof ZodError) {
    sendError(req, res, 400, "VALIDATION_ERROR", "Validation failed", {
      fieldErrors: err.flatten().fieldErrors,
    });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    sendError(req, res, 400, "VALIDATION_ERROR", "Malformed JSON request body");
    return;
  }

  if (typeof err === "object" && err !== null && "type" in err && (err as { type?: string }).type === "entity.too.large") {
    sendError(req, res, 413, "VALIDATION_ERROR", "Request payload exceeds the 256kb size limit");
    return;
  }

  if (env.NODE_ENV !== "production") {
    console.error(`[${req.requestId ?? "no-req-id"}] Unhandled error:`, err);
  } else {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(`[${req.requestId ?? "no-req-id"}] Unhandled error: ${message}`);
  }

  sendError(req, res, 500, "INTERNAL_ERROR", "An unexpected internal error occurred");
}
