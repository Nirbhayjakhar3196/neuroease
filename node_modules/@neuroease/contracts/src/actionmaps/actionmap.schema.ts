import { z } from "zod";
import { IsoDateTimeSchema, SafeUrlSchema, UuidSchema } from "../common/primitives.js";

export const RequirementTypeSchema = z.enum([
  "deliverable",
  "deadline",
  "quantity",
  "condition",
  "restriction",
  "dependency",
  "other",
]);

export type RequirementType = z.infer<typeof RequirementTypeSchema>;

export const RequirementReviewStatusSchema = z.enum([
  "pending_review",
  "accepted",
  "edited",
  "rejected",
  "flagged",
]);

export type RequirementReviewStatus = z.infer<typeof RequirementReviewStatusSchema>;

export const ActionMapStatusSchema = z.enum([
  "draft",
  "in_review",
  "confirmed",
  "archived",
]);

export type ActionMapStatus = z.infer<typeof ActionMapStatusSchema>;

export const DeadlineInfoSchema = z.object({
  raw: z.string().min(1),
  normalized: z.string().min(1).nullable().default(null),
});

export type DeadlineInfo = z.infer<typeof DeadlineInfoSchema>;

export const AmbiguityInfoSchema = z.object({
  isAmbiguous: z.boolean(),
  reason: z.string().min(1),
  clarificationQuestion: z.string().min(1).optional(),
});

export type AmbiguityInfo = z.infer<typeof AmbiguityInfoSchema>;

/**
 * Structured requirement returned by the AI extraction pipeline (before DB persistence).
 * Enforces sourceQuote traceability, mandatory vs optional, dependencies, and ambiguity flags.
 */
export const ExtractedRequirementSchema = z.object({
  id: z.string().min(1).optional(),
  description: z.string().min(1).max(1000),
  sourceQuote: z.string().min(1).max(2000),
  type: RequirementTypeSchema,
  mandatory: z.boolean().default(true),
  quantity: z.number().nullable().default(null),
  unit: z.string().min(1).nullable().default(null),
  deadline: DeadlineInfoSchema.nullable().default(null),
  condition: z.string().min(1).nullable().default(null),
  dependencies: z.array(z.string().min(1)).default([]),
  ambiguity: AmbiguityInfoSchema.nullable().default(null),
  confidence: z.number().min(0).max(1).default(1),
});

export type ExtractedRequirement = z.infer<typeof ExtractedRequirementSchema>;

export const ActionMapExtractionResultSchema = z.object({
  suggestedTitle: z.string().min(1).max(200),
  summary: z.string().min(1).max(1000),
  requirements: z.array(ExtractedRequirementSchema).min(1),
  ambiguities: z.array(z.string().min(1)).default([]),
});

export type ActionMapExtractionResult = z.infer<typeof ActionMapExtractionResultSchema>;

/**
 * Persisted ActionMap requirement record.
 */
export const ActionMapRequirementSchema = ExtractedRequirementSchema.extend({
  id: UuidSchema,
  actionmapId: UuidSchema,
  reviewStatus: RequirementReviewStatusSchema,
  createdAt: IsoDateTimeSchema,
  updatedAt: IsoDateTimeSchema,
});

export type ActionMapRequirement = z.infer<typeof ActionMapRequirementSchema>;

export const ActionMapSchema = z.object({
  id: UuidSchema,
  userId: UuidSchema,
  courseId: UuidSchema.nullable(),
  title: z.string().min(1).max(200),
  originalText: z.string().min(1),
  sourceUrl: SafeUrlSchema.nullable(),
  status: ActionMapStatusSchema,
  createdAt: IsoDateTimeSchema,
  updatedAt: IsoDateTimeSchema,
});

export type ActionMap = z.infer<typeof ActionMapSchema>;

export const ActionMapWithRequirementsSchema = ActionMapSchema.extend({
  requirements: z.array(ActionMapRequirementSchema),
});

export type ActionMapWithRequirements = z.infer<typeof ActionMapWithRequirementsSchema>;
