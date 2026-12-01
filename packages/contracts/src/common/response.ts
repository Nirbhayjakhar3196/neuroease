import { z } from "zod";

export const ErrorCodeSchema = z.enum([
  "VALIDATION_ERROR",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "AI_PROVIDER_ERROR",
  "AI_TIMEOUT",
  "AI_INVALID_OUTPUT",
  "RATE_LIMITED",
  "INTERNAL_ERROR",
]);

export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

export const ApiErrorSchema = z.object({
  code: ErrorCodeSchema,
  message: z.string().min(1),
  details: z.unknown().optional(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;

export const ApiErrorResponseSchema = z.object({
  success: z.literal(false),
  data: z.null(),
  error: ApiErrorSchema,
  requestId: z.string().optional(),
});

export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  error: null;
  requestId?: string;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

/**
 * Builds a discriminated-union Zod schema for any endpoint's response envelope.
 */
export function createApiResponseSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  const successSchema = z.object({
    success: z.literal(true),
    data: dataSchema,
    error: z.null(),
    requestId: z.string().optional(),
  });

  return z.discriminatedUnion("success", [successSchema, ApiErrorResponseSchema]);
}
