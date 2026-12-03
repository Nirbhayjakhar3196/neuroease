import type { NextFunction, Request, Response } from "express";
import { getSupabaseAuth, isSupabaseConfigured } from "../config/database";
import { AppError, unauthorizedError } from "../utils/errors";

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.header("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw unauthorizedError("Missing or invalid Authorization header");
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      throw unauthorizedError("Access token is empty");
    }

    if (!isSupabaseConfigured()) {
      throw new AppError(503, "INTERNAL_ERROR", "Authentication service is not configured yet");
    }

    const supabase = getSupabaseAuth();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      throw unauthorizedError("Invalid or expired access token");
    }

    req.user = {
      id: data.user.id,
      email: data.user.email,
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Attaches req.user if a valid Bearer token is present, otherwise continues without failing.
 */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.header("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      next();
      return;
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token || !isSupabaseConfigured()) {
      next();
      return;
    }

    const supabase = getSupabaseAuth();
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data.user) {
      req.user = {
        id: data.user.id,
        email: data.user.email,
      };
    }

    next();
  } catch {
    next();
  }
}

