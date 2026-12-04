import { z } from "zod";
import { IsoDateTimeSchema, SafeUrlSchema, UuidSchema } from "../common/primitives.js";
import { createApiResponseSchema } from "../common/response.js";

export const LibraryItemTypeSchema = z.enum([
  "vocabulary",
  "explanation",
  "simplified_text",
  "academic_material",
]);
export type LibraryItemType = z.infer<typeof LibraryItemTypeSchema>;

export const LibraryItemSchema = z.object({
  id: UuidSchema,
  userId: UuidSchema,
  itemType: LibraryItemTypeSchema,
  title: z.string().min(1).max(200),
  originalContent: z.string().min(1),
  processedContent: z.string().min(1).nullable(),
  sourceUrl: SafeUrlSchema.nullable(),
  createdAt: IsoDateTimeSchema,
});
export type LibraryItem = z.infer<typeof LibraryItemSchema>;

export const CreateLibraryItemRequestSchema = z.object({
  itemType: LibraryItemTypeSchema,
  title: z.string().trim().min(1).max(200),
  originalContent: z.string().trim().min(1).max(10000),
  processedContent: z.string().trim().min(1).max(10000).nullable().optional(),
  sourceUrl: SafeUrlSchema.nullable().optional(),
});
export type CreateLibraryItemRequest = z.infer<typeof CreateLibraryItemRequestSchema>;

export const LibraryItemResponseSchema = createApiResponseSchema(LibraryItemSchema);
export type LibraryItemResponse = z.infer<typeof LibraryItemResponseSchema>;

export const LibraryItemListResponseSchema = createApiResponseSchema(z.array(LibraryItemSchema));
export type LibraryItemListResponse = z.infer<typeof LibraryItemListResponseSchema>;

export const DeleteLibraryItemResponseSchema = createApiResponseSchema(
  z.object({ deletedId: UuidSchema }),
);
export type DeleteLibraryItemResponse = z.infer<typeof DeleteLibraryItemResponseSchema>;
