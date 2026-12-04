import { z } from "zod";
import { IsoDateTimeSchema, UuidSchema } from "../common/primitives.js";
import { createApiResponseSchema } from "../common/response.js";

export const TaskStatusSchema = z.enum(["pending", "in_progress", "completed"]);
export type TaskStatus = z.infer<typeof TaskStatusSchema>;

export const TaskSchema = z.object({
  id: UuidSchema,
  userId: UuidSchema,
  courseId: UuidSchema.nullable(),
  actionmapId: UuidSchema.nullable(),
  requirementId: UuidSchema.nullable(),
  title: z.string().min(1).max(300),
  description: z.string().max(2000).nullable(),
  dueDate: IsoDateTimeSchema.nullable(),
  status: TaskStatusSchema,
  createdAt: IsoDateTimeSchema,
  updatedAt: IsoDateTimeSchema,
});
export type Task = z.infer<typeof TaskSchema>;

export const CreateTaskRequestSchema = z.object({
  title: z.string().trim().min(1).max(300),
  description: z.string().trim().max(2000).nullable().optional(),
  courseId: UuidSchema.nullable().optional(),
  actionmapId: UuidSchema.nullable().optional(),
  requirementId: UuidSchema.nullable().optional(),
  dueDate: IsoDateTimeSchema.nullable().optional(),
  status: TaskStatusSchema.optional(),
});
export type CreateTaskRequest = z.infer<typeof CreateTaskRequestSchema>;

export const UpdateTaskRequestSchema = z
  .object({
    title: z.string().trim().min(1).max(300).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    courseId: UuidSchema.nullable().optional(),
    dueDate: IsoDateTimeSchema.nullable().optional(),
    status: TaskStatusSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update a task",
  });
export type UpdateTaskRequest = z.infer<typeof UpdateTaskRequestSchema>;

export const TaskResponseSchema = createApiResponseSchema(TaskSchema);
export type TaskResponse = z.infer<typeof TaskResponseSchema>;

export const TaskListResponseSchema = createApiResponseSchema(z.array(TaskSchema));
export type TaskListResponse = z.infer<typeof TaskListResponseSchema>;
