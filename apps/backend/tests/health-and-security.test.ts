import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app";
import * as healthDb from "../src/services/database/health.db";

const app = createApp();

describe("Health, Auth & Security Edge Cases", () => {
  it("GET /api/health returns standard success envelope with requestId", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.error).toBeNull();
    expect(res.body.requestId).toMatch(/^req_/);
    expect(res.body.data.status).toBe("ok");
  });

  it("GET /api/health/db fails gracefully with 503 when Supabase is unconfigured", async () => {
    vi.spyOn(healthDb, "checkDatabaseHealth").mockResolvedValueOnce({
      connected: false,
      detail: "Supabase environment variables are not configured",
    });

    const res = await request(app).get("/api/health/db");

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.data).toBeNull();
    expect(res.body.error.code).toBe("INTERNAL_ERROR");
  });

  it("returns 404 NOT_FOUND envelope for unknown routes", async () => {
    const res = await request(app).get("/api/non-existent-endpoint");

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      success: false,
      data: null,
      error: { code: "NOT_FOUND" },
    });
  });

  it.each([
    ["GET", "/api/preferences"],
    ["PUT", "/api/preferences"],
    ["GET", "/api/tasks"],
    ["POST", "/api/tasks"],
    ["GET", "/api/library"],
    ["POST", "/api/library"],
    ["GET", "/api/courses"],
    ["GET", "/api/auth/me"],
  ])("rejects unauthenticated %s %s with 401 UNAUTHORIZED", async (method, path) => {
    const res = await request(app)[method.toLowerCase() as "get" | "post" | "put"](path);

    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({
      success: false,
      data: null,
      error: { code: "UNAUTHORIZED" },
    });
  });

  it("rejects malformed Authorization headers", async () => {
    const res1 = await request(app).get("/api/tasks").set("Authorization", "Token abc123");
    const res2 = await request(app).get("/api/tasks").set("Authorization", "Bearer   ");

    expect(res1.status).toBe(401);
    expect(res2.status).toBe(401);
  });

  it("rejects malformed JSON body with 400 VALIDATION_ERROR", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{ invalid json");

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({
      success: false,
      data: null,
      error: { code: "VALIDATION_ERROR" },
    });
  });
});
