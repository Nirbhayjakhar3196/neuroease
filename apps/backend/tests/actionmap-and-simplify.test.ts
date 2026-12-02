import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app";
import { verifyExtractionTraceability } from "../src/modules/actionmaps/actionmaps.service";
import * as geminiService from "../src/services/ai/gemini.service";
import { AppError } from "../src/utils/errors";

const app = createApp();

describe("POST /api/v1/understand/simplify — Edge & Overload Cases", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects empty text with 400 VALIDATION_ERROR", async () => {
    const res = await request(app).post("/api/v1/understand/simplify").send({ selectedText: "   " });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns simplifiedText and preserves originalText", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockResolvedValueOnce({
      simplifiedText: "The fast growth of digital technology has greatly changed how people communicate.",
      insufficientContext: false,
    });

    const inputText = "The rapid proliferation of digital technologies has fundamentally transformed communication.";
    const res = await request(app)
      .post("/api/v1/understand/simplify")
      .send({ selectedText: inputText });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      simplifiedText: "The fast growth of digital technology has greatly changed how people communicate.",
      originalText: inputText,
      insufficientContext: false,
    });
  });
});

describe("POST /api/v1/action-map/extract — Edge, Traceability & Overload Cases", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects instructions shorter than 10 chars or longer than 20,000 chars", async () => {
    const shortRes = await request(app).post("/api/v1/action-map/extract").send({ selectedText: "Too short" });
    const longRes = await request(app)
      .post("/api/v1/action-map/extract")
      .send({ selectedText: "a".repeat(20001) });

    expect(shortRes.status).toBe(400);
    expect(longRes.status).toBe(400);
  });

  it("flags unverified sourceQuote instead of pretending 100% confidence", () => {
    const original = "Submit a 1,500-word report by 15 December.";
    const verified = verifyExtractionTraceability(original, {
      suggestedTitle: "Report",
      summary: "Submit a report",
      requirements: [
        {
          id: "req_001",
          description: "Submit a 1,500-word report",
          sourceQuote: "1,500-word report",
          type: "quantity",
          mandatory: true,
          quantity: 1500,
          unit: "words",
          deadline: null,
          condition: null,
          dependencies: [],
          ambiguity: null,
          confidence: 1,
        },
        {
          id: "req_002",
          description: "Hallucinated requirement",
          sourceQuote: "Include 10 appendices",
          type: "deliverable",
          mandatory: true,
          quantity: 10,
          unit: "appendices",
          deadline: null,
          condition: null,
          dependencies: [],
          ambiguity: null,
          confidence: 1,
        },
      ],
      ambiguities: [],
    });

    expect(verified.requirements[0].confidence).toBe(1);
    expect(verified.requirements[0].ambiguity).toBeNull();
    expect(verified.requirements[1].confidence).toBeLessThanOrEqual(0.6);
    expect(verified.requirements[1].ambiguity?.isAmbiguous).toBe(true);
  });

  it("handles 20 concurrent /action-map/extract burst requests cleanly", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockResolvedValue({
      suggestedTitle: "Assignment",
      summary: "Submit a report.",
      requirements: [
        {
          id: "req_001",
          description: "Submit a report.",
          sourceQuote: "Submit a report",
          type: "deliverable",
          mandatory: true,
          quantity: null,
          unit: null,
          deadline: null,
          condition: null,
          dependencies: [],
          ambiguity: null,
          confidence: 1,
        },
      ],
      ambiguities: [],
    });

    const responses = await Promise.all(
      Array.from({ length: 20 }, () =>
        request(app)
          .post("/api/v1/action-map/extract")
          .send({ selectedText: "Submit a report of 1500 words by Friday." }),
      ),
    );

    for (const res of responses) {
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    }
  });

  it("returns 504 AI_TIMEOUT if Gemini extraction times out", async () => {
    vi.spyOn(geminiService, "generateStructuredJson").mockRejectedValueOnce(
      new AppError(504, "AI_TIMEOUT", "AI request timed out"),
    );

    const res = await request(app)
      .post("/api/v1/action-map/extract")
      .send({ selectedText: "Submit a report of 1500 words by Friday." });

    expect(res.status).toBe(504);
    expect(res.body.error.code).toBe("AI_TIMEOUT");
  });
});
