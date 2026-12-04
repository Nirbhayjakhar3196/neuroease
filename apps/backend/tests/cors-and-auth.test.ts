import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app";
import * as database from "../src/config/database";

const app = createApp();

const PREVIEW_ORIGIN = "https://neuroease-f6tc-d9m1tkmea-jakharnirbhay0000-6642s-projects.vercel.app";
const PROD_ORIGIN = "https://neuroease-f6tc-ten.vercel.app";
const DISALLOWED_ORIGIN = "https://evil-site.example.com";

describe("CORS Policy & Auth Login", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("allows requests from approved Vercel preview and production origins", async () => {
    const previewRes = await request(app).get("/api/health").set("Origin", PREVIEW_ORIGIN);
    expect(previewRes.status).toBe(200);
    expect(previewRes.headers["access-control-allow-origin"]).toBe(PREVIEW_ORIGIN);
    expect(previewRes.headers["access-control-allow-credentials"]).toBe("true");

    const prodRes = await request(app).get("/api/health").set("Origin", PROD_ORIGIN);
    expect(prodRes.status).toBe(200);
    expect(prodRes.headers["access-control-allow-origin"]).toBe(PROD_ORIGIN);
    expect(prodRes.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("rejects unknown external origins without setting Access-Control-Allow-Origin", async () => {
    const res = await request(app).get("/api/health").set("Origin", DISALLOWED_ORIGIN);

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
    expect(res.status).not.toBe(500);
  });

  it("handles OPTIONS preflight requests for approved Vercel origins", async () => {
    const res = await request(app)
      .options("/api/auth/login")
      .set("Origin", PREVIEW_ORIGIN)
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "Content-Type, Authorization");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe(PREVIEW_ORIGIN);
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
    expect(res.headers["access-control-allow-methods"]).toContain("POST");
    expect(res.headers["access-control-allow-headers"]).toContain("Content-Type");
    expect(res.headers["access-control-allow-headers"]).toContain("Authorization");
  });

  it("allows POST /api/auth/login from allowed origin and returns 401 on invalid credentials", async () => {
    vi.spyOn(database, "isSupabaseConfigured").mockReturnValue(true);
    vi.spyOn(database, "getSupabaseAuth").mockReturnValue({
      auth: {
        signInWithPassword: vi.fn().mockResolvedValue({
          data: { session: null, user: null },
          error: { message: "Invalid login credentials" },
        }),
      },
    } as unknown as ReturnType<typeof database.getSupabaseAuth>);

    const res = await request(app)
      .post("/api/auth/login")
      .set("Origin", PREVIEW_ORIGIN)
      .send({ email: "student@example.edu", password: "wrong-password" });

    expect(res.status).toBe(401);
    expect(res.headers["access-control-allow-origin"]).toBe(PREVIEW_ORIGIN);
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
    expect(res.body).toMatchObject({
      success: false,
      data: null,
      error: {
        code: "UNAUTHORIZED",
        message: "Invalid login credentials",
      },
    });
  });

  it("allows POST /api/auth/login from allowed origin and returns session on valid credentials", async () => {
    vi.spyOn(database, "isSupabaseConfigured").mockReturnValue(true);
    vi.spyOn(database, "getSupabaseAuth").mockReturnValue({
      auth: {
        signInWithPassword: vi.fn().mockResolvedValue({
          data: {
            session: {
              access_token: "test-access-token",
              refresh_token: "test-refresh-token",
            },
            user: {
              id: "11111111-1111-4111-8111-111111111111",
              email: "student@example.edu",
              user_metadata: { display_name: "Student" },
            },
          },
          error: null,
        }),
      },
    } as unknown as ReturnType<typeof database.getSupabaseAuth>);

    const res = await request(app)
      .post("/api/auth/login")
      .set("Origin", PREVIEW_ORIGIN)
      .send({ email: "student@example.edu", password: "correct-password" });

    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe(PREVIEW_ORIGIN);
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBe("test-access-token");
    expect(res.body.data.user.email).toBe("student@example.edu");
  });
});
