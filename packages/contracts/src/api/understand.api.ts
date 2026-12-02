import { z } from "zod";
import { SafeUrlSchema } from "../common/primitives";
import { createApiResponseSchema } from "../common/response";

export const UnderstandActionSchema = z.enum(["explain", "simplify", "vocabulary"]);
export type UnderstandAction = z.infer<typeof UnderstandActionSchema>;

export const UnderstandContextSchema = z.object({
  sourceTitle: z.string().trim().max(300).optional(),
  sourceUrl: SafeUrlSchema.optional(),
});
export type UnderstandContext = z.infer<typeof UnderstandContextSchema>;

/**
 * Accepts either `selectedText` (Developer A extension handoff) or `text` (v1 shorthand)
 * and normalizes to `{ selectedText, context }`.
 */
export const UnderstandTextRequestSchema = z
  .object({
    selectedText: z
      .string()
      .trim()
      .min(1, "Selected text cannot be empty or whitespace-only")
      .max(8000, "Selected text exceeds the maximum limit of 8,000 characters")
      .optional(),
    text: z
      .string()
      .trim()
      .min(1, "Text cannot be empty or whitespace-only")
      .max(8000, "Text exceeds the maximum limit of 8,000 characters")
      .optional(),
    context: UnderstandContextSchema.optional(),
    pageUrl: SafeUrlSchema.optional(),
  })
  .refine((data) => Boolean(data.selectedText || data.text), {
    message: "selectedText is required",
    path: ["selectedText"],
  })
  .transform((data) => ({
    selectedText: (data.selectedText ?? data.text)!,
    context: data.context ?? (data.pageUrl ? { sourceUrl: data.pageUrl } : undefined),
  }));

export type UnderstandTextRequest = z.infer<typeof UnderstandTextRequestSchema>;

export const ExplainDataSchema = z.object({
  explanation: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).default([]),
  originalText: z.string().min(1),
  insufficientContext: z.boolean().optional(),
});
export type ExplainData = z.infer<typeof ExplainDataSchema>;

export const ExplainResponseSchema = createApiResponseSchema(ExplainDataSchema);
export type ExplainResponse = z.infer<typeof ExplainResponseSchema>;

export const SimplifyDataSchema = z.object({
  simplifiedText: z.string().min(1),
  originalText: z.string().min(1),
  insufficientContext: z.boolean().optional(),
});
export type SimplifyData = z.infer<typeof SimplifyDataSchema>;

export const SimplifyResponseSchema = createApiResponseSchema(SimplifyDataSchema);
export type SimplifyResponse = z.infer<typeof SimplifyResponseSchema>;

export const VocabularyWordSchema = z.object({
  word: z.string().min(1),
  definition: z.string().min(1),
  contextMeaning: z.string().min(1),
  example: z.string().min(1).optional(),
});
export type VocabularyWord = z.infer<typeof VocabularyWordSchema>;

export const VocabularyDataSchema = z.object({
  words: z.array(VocabularyWordSchema),
  originalText: z.string().min(1),
  insufficientContext: z.boolean().optional(),
});
export type VocabularyData = z.infer<typeof VocabularyDataSchema>;

export const VocabularyResponseSchema = createApiResponseSchema(VocabularyDataSchema);
export type VocabularyResponse = z.infer<typeof VocabularyResponseSchema>;
