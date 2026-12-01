import { z } from "zod";
import { IsoDateTimeSchema, SafeUrlSchema, UuidSchema } from "../common/primitives";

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

export const AmbiguityInfoSchema = z.object({
  isAmbiguous: z.boolean(),
  reason: z.string().min(1),
  clarificationQuestion: z.string().min(1).optional(),
});

export type AmbiguityInfo = z.infer<typeof AmbiguityInfoSchema>;

/**
 * Structured requirement returned by the AI extraction pipeline (before DB persistence).
 * Enforces sourceQuote traceability and explicit ambiguity handling (PRD 5.3, TRD 7.3).
 */
export const ExtractedRequirementSchema = z.object({
  description: z.string().min(1).max(1000),
  sourceQuote: z.string().min(1).max(2000),
  requirementType: RequirementTypeSchema,
  deadline: z.string().min(1).nullable().default(null),
  quantity: z.number().nullable().default(null),
  unit: z.string().min(1).nullable().default(null),
  condition: z.string().min(1).nullable().default(null),
  ambiguity: AmbiguityInfoSchema.nullable().default(null),
});

export type ExtractedRequirement = z.infer<typeof ExtractedRequirementSchema>;

export const ActionMapExtractionResultSchema = z.object({
  suggestedTitle: z.string().min(1).max(200),
  requirements: z.array(ExtractedRequirementSchema).min(1),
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
