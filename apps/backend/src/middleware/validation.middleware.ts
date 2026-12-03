import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { validationError } from "../utils/errors";

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        validationError("Request body validation failed", {
          fieldErrors: parsed.error.flatten().fieldErrors,
          formErrors: parsed.error.flatten().formErrors,
        }),
      );
      return;
    }

    req.body = parsed.data;
    next();
  };
}

export function validateParams<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.params);
    if (!parsed.success) {
      next(
        validationError("Route parameters validation failed", {
          fieldErrors: parsed.error.flatten().fieldErrors,
        }),
      );
      return;
    }

    req.params = parsed.data as Request["params"];
    next();
  };
}

