import { z } from "zod";
import { SafeUrlSchema } from "../common/primitives";
import { createApiResponseSchema } from "../common/response";

export const UnderstandActionSchema = z.enum(["explain", "simplify", "vocabulary"]);
export type UnderstandAction = z.infer<typeof UnderstandActionSchema>;

export const UnderstandRequestSchema = z.object({
  action: UnderstandActionSchema,
  selectedText: z.string().trim().min(1, "Selected text cannot be empty").max(8000, "Selected text exceeds 8,000 characters"),
  pageUrl: SafeUrlSchema.optional(),
});
export type UnderstandRequest = z.infer<typeof UnderstandRequestSchema>;

export const VocabularyTermSchema = z.object({
  term: z.string().min(1),
  definition: z.string().min(1),
  example: z.string().min(1).optional(),
});
export type VocabularyTerm = z.infer<typeof VocabularyTermSchema>;

export const UnderstandDataSchema = z.object({
  action: UnderstandActionSchema,
  originalText: z.string().min(1),
  result: z.string().min(1),
  vocabularyTerms: z.array(VocabularyTermSchema).optional(),
});
export type UnderstandData = z.infer<typeof UnderstandDataSchema>;

export const UnderstandResponseSchema = createApiResponseSchema(UnderstandDataSchema);
export type UnderstandResponse = z.infer<typeof UnderstandResponseSchema>;
