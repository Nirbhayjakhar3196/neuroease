import { z } from "zod";
import {
  ActionMapSchema,
  ActionMapStatusSchema,
  ActionMapWithRequirementsSchema,
  RequirementReviewStatusSchema,
} from "../actionmaps/actionmap.schema";
import { SafeUrlSchema, UuidSchema } from "../common/primitives";
import { createApiResponseSchema } from "../common/response";
import { TaskSchema } from "./tasks.api";

export const CreateActionMapRequestSchema = z.object({
  instructionsText: z
    .string()
    .trim()
    .min(10, "Assignment instructions must be at least 10 characters")
    .max(20000, "Assignment instructions exceed 20,000 characters"),
  title: z.string().trim().min(1).max(200).optional(),
  sourceUrl: SafeUrlSchema.nullable().optional(),
  courseId: UuidSchema.nullable().optional(),
});
export type CreateActionMapRequest = z.infer<typeof CreateActionMapRequestSchema>;

export const UpdateActionMapRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    status: ActionMapStatusSchema.optional(),
    courseId: UuidSchema.nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update an ActionMap",
  });
export type UpdateActionMapRequest = z.infer<typeof UpdateActionMapRequestSchema>;

export const ReviewedRequirementInputSchema = z.object({
  id: UuidSchema,
  reviewStatus: RequirementReviewStatusSchema,
  description: z.string().trim().min(1).max(1000).optional(),
  deadline: z.string().trim().min(1).nullable().optional(),
  quantity: z.number().nullable().optional(),
  unit: z.string().trim().min(1).nullable().optional(),
  condition: z.string().trim().min(1).nullable().optional(),
});
export type ReviewedRequirementInput = z.infer<typeof ReviewedRequirementInputSchema>;

export const ReviewActionMapRequestSchema = z.object({
  requirements: z.array(ReviewedRequirementInputSchema).min(1),
  generateTasks: z.boolean().default(true),
});
export type ReviewActionMapRequest = z.infer<typeof ReviewActionMapRequestSchema>;

export const ReviewActionMapDataSchema = z.object({
  actionmap: ActionMapWithRequirementsSchema,
  createdTasks: z.array(TaskSchema),
});
export type ReviewActionMapData = z.infer<typeof ReviewActionMapDataSchema>;

export const ActionMapResponseSchema = createApiResponseSchema(ActionMapWithRequirementsSchema);
export type ActionMapResponse = z.infer<typeof ActionMapResponseSchema>;

export const ActionMapListResponseSchema = createApiResponseSchema(z.array(ActionMapSchema));
export type ActionMapListResponse = z.infer<typeof ActionMapListResponseSchema>;

export const ReviewActionMapResponseSchema = createApiResponseSchema(ReviewActionMapDataSchema);
export type ReviewActionMapResponse = z.infer<typeof ReviewActionMapResponseSchema>;
