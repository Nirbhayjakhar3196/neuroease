import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { errorHandler } from "../src/middleware/error.middleware";
import { createRateLimiter } from "../src/middleware/rateLimit.middleware";
import { requestIdMiddleware } from "../src/middleware/requestId.middleware";

describe("Overload, Burst & Rate-Limit Stress Tests", () => {
  it("rejects oversized JSON payload (>256kb) without crashing", async () => {
    const app = createApp();
    const oversizedText = "x".repeat(300 * 1024);

    const res = await request(app).post("/api/auth/login").send({
      email: "student@example.edu",
      password: oversizedText,
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  it("handles 50 concurrent burst requests cleanly with unique requestIds", async () => {
    const app = createApp();
    const responses = await Promise.all(
      Array.from({ length: 50 }, () => request(app).get("/api/health")),
    );

    const requestIds = new Set<string>();
    for (const res of responses) {
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      requestIds.add(res.body.requestId);
    }

    expect(requestIds.size).toBe(50);
  });

  it("enforces rate limit and returns 429 RATE_LIMITED envelope on flood", async () => {
    process.env.ENABLE_TEST_RATE_LIMIT = "true";
    const limitedApp = express();
    limitedApp.use(requestIdMiddleware);
    limitedApp.use(createRateLimiter(3, 60_000));
    limitedApp.get("/ping", (_req, res) => res.json({ ok: true }));
    limitedApp.use(errorHandler);

    const r1 = await request(limitedApp).get("/ping");
    const r2 = await request(limitedApp).get("/ping");
    const r3 = await request(limitedApp).get("/ping");
    const r4 = await request(limitedApp).get("/ping");

    delete process.env.ENABLE_TEST_RATE_LIMIT;

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(200);
    expect(r4.status).toBe(429);
    expect(r4.body).toMatchObject({
      success: false,
      data: null,
      error: { code: "RATE_LIMITED" },
    });
  });
});
