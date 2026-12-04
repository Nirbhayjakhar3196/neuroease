import { z } from "zod";
import { IsoDateTimeSchema, UuidSchema } from "../common/primitives.js";
import { createApiResponseSchema } from "../common/response.js";

export const CourseSchema = z.object({
  id: UuidSchema,
  userId: UuidSchema,
  title: z.string().min(1).max(200),
  description: z.string().max(1000).nullable(),
  createdAt: IsoDateTimeSchema,
  updatedAt: IsoDateTimeSchema,
});
export type Course = z.infer<typeof CourseSchema>;

export const CreateCourseRequestSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).nullable().optional(),
});
export type CreateCourseRequest = z.infer<typeof CreateCourseRequestSchema>;

export const CourseResponseSchema = createApiResponseSchema(CourseSchema);
export type CourseResponse = z.infer<typeof CourseResponseSchema>;

export const CourseListResponseSchema = createApiResponseSchema(z.array(CourseSchema));
export type CourseListResponse = z.infer<typeof CourseListResponseSchema>;
