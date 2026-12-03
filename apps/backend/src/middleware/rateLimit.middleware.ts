import rateLimit from "express-rate-limit";
import { env } from "../config/env";
import { sendError } from "../utils/response";

export function createRateLimiter(maxRequests = 120, windowMs = 60_000) {
  return rateLimit({
    windowMs,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.NODE_ENV === "test" && process.env.ENABLE_TEST_RATE_LIMIT !== "true",
    handler: (req, res) => {
      sendError(req, res, 429, "RATE_LIMITED", "Too many requests, please slow down and try again.");
    },
  });
}
