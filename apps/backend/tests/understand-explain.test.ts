import type { NextFunction, Request, Response } from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/middleware/auth.middleware", () => ({
  requireAuth: (req: Request, _res: Response, next: NextFunction) => {
    req.user = { id: "11111111-1111-4111-8111-111111111111", email: "student@example.edu" };
    next();
  },
}));

import { createApp } from "../src/app";
import * as geminiService from "../src/services/ai/gemini.service";
import { AppError } from "../src/utils/errors";

const app = createApp();

describe("POST /api/v1/understand/explain — Edge & Overload Cases", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects empty or whitespace-only text with 400 VALIDATION_ERROR", async () => {
    const emptyRes = await request(app).post("/api/v1/understand/explain").send({ text: "" });
    const spaceRes = await request(app).post("/api/v1/understand/explain").send({ text: "   \n\t  " });

    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body.error.code).toBe("VALIDATION_ERROR");
    expect(spaceRes.status).toBe(400);
    expect(spaceRes.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects missing text or invalid data types with 400 VALIDATION_ERROR", async () => {
    const missingRes = await request(app).post("/api/v1/understand/explain").send({});
    const numberRes = await request(app).post("/api/v1/understand/explain").send({ text: 12345 });

    expect(missingRes.status).toBe(400);
    expect(numberRes.status).toBe(400);
  });

  it("rejects text exceeding 8,000 characters", async () => {
    const res = await request(app)
      .post("/api/v1/understand/explain")
      .send({ text: "a".repeat(8001) });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns explanation and preserves originalText for valid input", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockResolvedValueOnce({
      explanation: "Plants use sunlight to turn water and carbon dioxide into food energy.",
      keyPoints: ["Plants use sunlight."],
      insufficientContext: false,
    });

    const inputText = "Photosynthesis converts light energy into chemical energy.";
    const res = await request(app)
      .post("/api/v1/understand/explain")
      .send({ text: inputText });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.error).toBeNull();
    expect(res.body.data).toEqual({
      explanation: "Plants use sunlight to turn water and carbon dioxide into food energy.",
      keyPoints: ["Plants use sunlight."],
      originalText: inputText,
      insufficientContext: false,
    });
  });

  it("flags insufficientContext when supplied text is ambiguous", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockResolvedValueOnce({
      explanation: "It refers to something mentioned earlier, which is not included in the selected text.",
      insufficientContext: true,
    });

    const res = await request(app)
      .post("/api/v1/understand/explain")
      .send({ text: "It must be submitted before then." });

    expect(res.status).toBe(200);
    expect(res.body.data.insufficientContext).toBe(true);
  });

  it("returns 504 AI_TIMEOUT when Gemini times out", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockRejectedValueOnce(
      new AppError(504, "AI_TIMEOUT", "AI request timed out after 15000ms"),
    );

    const res = await request(app)
      .post("/api/v1/understand/explain")
      .send({ text: "Explain quantum entanglement." });

    expect(res.status).toBe(504);
    expect(res.body.error.code).toBe("AI_TIMEOUT");
  });

  it("returns 502 AI_INVALID_OUTPUT when Gemini returns malformed output", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockRejectedValueOnce(
      new AppError(502, "AI_INVALID_OUTPUT", "AI provider returned invalid JSON"),
    );

    const res = await request(app)
      .post("/api/v1/understand/explain")
      .send({ text: "Explain mitosis." });

    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe("AI_INVALID_OUTPUT");
  });

  it("handles 20 concurrent /explain burst requests cleanly", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockResolvedValue({
      explanation: "Simple explanation.",
      insufficientContext: false,
    });

    const responses = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        request(app)
          .post("/api/v1/understand/explain")
          .send({ text: `Academic sentence ${i}` }),
      ),
    );

    for (const res of responses) {
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    }
  });
});
