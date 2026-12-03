import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import { env } from "../../config/env";
import { AppError } from "../../utils/errors";

const DEFAULT_AI_TIMEOUT_MS = 15_000;
const TRANSIENT_RETRY_DELAY_MS = 300;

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
  signal?: AbortSignal;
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

function isTransientProviderError(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("status" in err)) {
    return false;
  }
  const status = Number((err as { status?: unknown }).status);
  return status === 500 || status === 502 || status === 503 || status === 504;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiWithTimeout(
  client: GoogleGenAI,
  model: string,
  userPrompt: string,
  systemInstruction: string,
  temperature: number,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<string | undefined> {
  if (signal?.aborted) {
    throw new AppError(499, "AI_PROVIDER_ERROR", "Request was cancelled by the client");
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: (() => void) | undefined;

  const timeoutOrAbortPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new AppError(504, "AI_TIMEOUT", `AI request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    if (signal) {
      onAbort = () => {
        reject(new AppError(499, "AI_PROVIDER_ERROR", "Request was cancelled by the client"));
      };
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });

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
      timeoutOrAbortPromise,
    ]);
    return response.text;
  } finally {
    if (timer) clearTimeout(timer);
    if (signal && onAbort) signal.removeEventListener("abort", onAbort);
  }
}

/**
 * Calls Google Gemini in JSON mode with a strict timeout, 1 transient retry,
 * optional AbortSignal cancellation, and Zod output validation.
 */
export async function generateStructuredJson<T>(options: GenerateStructuredOptions<T>): Promise<T> {
  const {
    systemInstruction,
    userPrompt,
    schema,
    timeoutMs = DEFAULT_AI_TIMEOUT_MS,
    temperature = 0.2,
    signal,
  } = options;

  const client = getGeminiClient();
  const model = env.AI_MODEL || "gemini-3.5-flash-lite";

  let rawText: string | undefined;
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      rawText = await callGeminiWithTimeout(
        client,
        model,
        userPrompt,
        systemInstruction,
        temperature,
        timeoutMs,
        signal,
      );
      lastError = undefined;
      break;
    } catch (err) {
      lastError = err;
      if (err instanceof AppError) {
        throw err;
      }
      if (attempt === 0 && isTransientProviderError(err) && !signal?.aborted) {
        await sleep(TRANSIENT_RETRY_DELAY_MS);
        continue;
      }
      break;
    }
  }

  if (lastError) {
    const message = lastError instanceof Error ? lastError.message : "Unknown Gemini provider error";
    const status =
      typeof lastError === "object" && lastError !== null && "status" in lastError
        ? Number((lastError as { status?: unknown }).status)
        : undefined;

    if (status === 429) {
      throw new AppError(429, "RATE_LIMITED", "AI provider rate limit exceeded. Please try again shortly.");
    }
    throw new AppError(502, "AI_PROVIDER_ERROR", `AI provider request failed: ${message}`);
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
