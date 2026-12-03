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

describe("POST /api/v1/understand/vocabulary — Edge & Overload Cases", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects empty or whitespace-only text with 400 VALIDATION_ERROR", async () => {
    const res1 = await request(app).post("/api/v1/understand/vocabulary").send({ text: "" });
    const res2 = await request(app).post("/api/v1/understand/vocabulary").send({ text: "   \n  " });

    expect(res1.status).toBe(400);
    expect(res1.body.error.code).toBe("VALIDATION_ERROR");
    expect(res2.status).toBe(400);
  });

  it("rejects text exceeding 8,000 characters", async () => {
    const res = await request(app)
      .post("/api/v1/understand/vocabulary")
      .send({ text: "w".repeat(8001) });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns structured vocabulary words and preserves originalText", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockResolvedValueOnce({
      words: [
        {
          word: "Eukaryotic",
          definition: "Cells that have a nucleus enclosed inside a membrane.",
          contextMeaning: "Organisms whose cells have a nucleus.",
          example: "Plants and animals are made of eukaryotic cells.",
        },
      ],
      insufficientContext: false,
    });

    const inputText = "The mitochondrion is found in most eukaryotic organisms.";
    const res = await request(app)
      .post("/api/v1/understand/vocabulary")
      .send({ selectedText: inputText });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.originalText).toBe(inputText);
    expect(res.body.data.words).toHaveLength(1);
    expect(res.body.data.words[0].word).toBe("Eukaryotic");
  });

  it("returns 502 AI_INVALID_OUTPUT when Gemini fails schema validation", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockRejectedValueOnce(
      new AppError(502, "AI_INVALID_OUTPUT", "AI provider output did not match the expected schema"),
    );

    const res = await request(app)
      .post("/api/v1/understand/vocabulary")
      .send({ text: "photosynthesis" });

    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe("AI_INVALID_OUTPUT");
  });

  it("handles 20 concurrent /vocabulary burst requests cleanly", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockResolvedValue({
      terms: [{ term: "osmosis", definition: "Movement of water through a membrane." }],
      insufficientContext: false,
    });

    const responses = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        request(app)
          .post("/api/v1/understand/vocabulary")
          .send({ text: `osmosis example ${i}` }),
      ),
    );

    for (const res of responses) {
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    }
  });
});
