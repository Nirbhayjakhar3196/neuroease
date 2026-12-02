import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import { env } from "../../config/env";
import { AppError } from "../../utils/errors";

const DEFAULT_AI_TIMEOUT_MS = 15_000;

let genAiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!env.AI_PROVIDER_API_KEY) {
    throw new AppError(503, "AI_PROVIDER_ERROR", "AI provider API key is not configured on the server");
  }
  if (!genAiClient) {
    genAiClient = new GoogleGenAI({ apiKey: env.AI_PROVIDER_API_KEY });
  }
  return genAiClient;
}

export interface GenerateStructuredOptions<T> {
  systemInstruction: string;
  userPrompt: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  timeoutMs?: number;
  temperature?: number;
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

/**
 * Calls Google Gemini in JSON mode with a strict timeout and Zod output validation.
 */
export async function generateStructuredJson<T>(options: GenerateStructuredOptions<T>): Promise<T> {
  const {
    systemInstruction,
    userPrompt,
    schema,
    timeoutMs = DEFAULT_AI_TIMEOUT_MS,
    temperature = 0.2,
  } = options;

  const client = getGeminiClient();
  const model = env.AI_MODEL || "gemini-3.5-flash-lite";

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new AppError(504, "AI_TIMEOUT", `AI request timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  let rawText: string | undefined;
  try {
    const response = await Promise.race([
      client.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature,
          responseMimeType: "application/json",
        },
      }),
      timeoutPromise,
    ]);

    rawText = response.text;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    const message = err instanceof Error ? err.message : "Unknown Gemini provider error";
    const status = typeof err === "object" && err !== null && "status" in err ? Number((err as { status?: unknown }).status) : undefined;
    if (status === 429) {
      throw new AppError(429, "RATE_LIMITED", "AI provider rate limit exceeded. Please try again shortly.");
    }
    throw new AppError(502, "AI_PROVIDER_ERROR", `AI provider request failed: ${message}`);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }

  if (!rawText || !rawText.trim()) {
    throw new AppError(502, "AI_INVALID_OUTPUT", "AI provider returned an empty response");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripJsonFences(rawText));
  } catch {
    throw new AppError(502, "AI_INVALID_OUTPUT", "AI provider returned invalid JSON");
  }

  const validated = schema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AppError(502, "AI_INVALID_OUTPUT", "AI provider output did not match the expected schema", {
      fieldErrors: validated.error.flatten().fieldErrors,
    });
  }

  return validated.data;
}
