import type { NextFunction, Request, Response } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/middleware/auth.middleware", () => ({
  requireAuth: (req: Request, _res: Response, next: NextFunction) => {
    req.user = { id: "11111111-1111-4111-8111-111111111111", email: "student@example.edu" };
    next();
  },
  optionalAuth: (_req: Request, _res: Response, next: NextFunction) => {
    next();
  },
}));

vi.mock("../src/services/database/tasks.db", () => ({
  listTasksByUser: vi.fn().mockResolvedValue([]),
  createTaskForUser: vi.fn().mockImplementation(async (userId, input) => ({
    id: "22222222-2222-4222-8222-222222222222",
    userId,
    courseId: input.courseId ?? null,
    actionmapId: null,
    requirementId: null,
    title: input.title,
    description: input.description ?? null,
    dueDate: null,
    status: input.status ?? "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })),
  updateTaskForUser: vi.fn(),
}));

vi.mock("../src/services/database/preferences.db", () => ({
  getPreferencesByUserId: vi.fn(),
  updatePreferencesForUser: vi.fn().mockImplementation(async (userId, input) => ({
    userId,
    fontFamily: input.fontFamily ?? "OpenDyslexic",
    fontSize: input.fontSize ?? 16,
    letterSpacing: input.letterSpacing ?? 0.05,
    wordSpacing: input.wordSpacing ?? 0.16,
    lineHeight: input.lineHeight ?? 1.6,
    textAlignment: input.textAlignment ?? "left",
    textColour: input.textColour ?? null,
    backgroundColour: input.backgroundColour ?? null,
    contrastPreset: input.contrastPreset ?? "default",
    readingWidth: input.readingWidth ?? null,
    rulerEnabled: input.rulerEnabled ?? false,
    focusModeEnabled: input.focusModeEnabled ?? false,
  })),
}));

vi.mock("../src/services/database/library.db", () => ({
  listLibraryItemsByUser: vi.fn().mockResolvedValue([]),
  createLibraryItemForUser: vi.fn(),
  deleteLibraryItemForUser: vi.fn(),
}));

import { createApp } from "../src/app";
import { updateTaskForUser } from "../src/services/database/tasks.db";
import { notFoundError } from "../src/utils/errors";

const app = createApp();

describe("CRUD Validation & Edge Cases", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("POST /api/tasks rejects empty title and oversized title", async () => {
    const emptyRes = await request(app).post("/api/tasks").send({ title: "   " });
    const longRes = await request(app).post("/api/tasks").send({ title: "a".repeat(301) });

    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body.error.code).toBe("VALIDATION_ERROR");
    expect(longRes.status).toBe(400);
    expect(longRes.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("POST /api/tasks creates valid task with 201", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "Review 5 references" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe("Review 5 references");
  });

  it("PATCH /api/tasks/:id rejects invalid UUID and empty update body", async () => {
    const badIdRes = await request(app).patch("/api/tasks/not-a-uuid").send({ status: "completed" });
    const emptyBodyRes = await request(app)
      .patch("/api/tasks/22222222-2222-4222-8222-222222222222")
      .send({});

    expect(badIdRes.status).toBe(400);
    expect(emptyBodyRes.status).toBe(400);
  });

  it("PATCH /api/tasks/:id returns 404 when task does not belong to user", async () => {
    vi.mocked(updateTaskForUser).mockRejectedValueOnce(notFoundError("Task not found"));

    const res = await request(app)
      .patch("/api/tasks/33333333-3333-4333-8333-333333333333")
      .send({ status: "completed" });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });

  it("PUT /api/preferences rejects out-of-range fontSize and invalid hex colour", async () => {
    const smallFont = await request(app).put("/api/preferences").send({ fontSize: 6 });
    const hugeFont = await request(app).put("/api/preferences").send({ fontSize: 100 });
    const badColour = await request(app).put("/api/preferences").send({ textColour: "red" });

    expect(smallFont.status).toBe(400);
    expect(hugeFont.status).toBe(400);
    expect(badColour.status).toBe(400);
  });

  it("PUT /api/preferences accepts valid partial accessibility update", async () => {
    const res = await request(app)
      .put("/api/preferences")
      .send({ fontSize: 20, contrastPreset: "cream", rulerEnabled: true });

    expect(res.status).toBe(200);
    expect(res.body.data.fontSize).toBe(20);
    expect(res.body.data.contrastPreset).toBe("cream");
    expect(res.body.data.rulerEnabled).toBe(true);
  });

  it("POST /api/library blocks unsafe javascript: URLs (XSS protection)", async () => {
    const res = await request(app).post("/api/library").send({
      itemType: "vocabulary",
      title: "Photosynthesis",
      originalContent: "Photosynthesis",
      sourceUrl: "javascript:alert(1)",
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
});
