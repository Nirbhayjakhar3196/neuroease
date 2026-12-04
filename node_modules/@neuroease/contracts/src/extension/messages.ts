import { z } from "zod";
import { CreateActionMapRequestSchema } from "../api/actionmaps.api.js";
import { CreateLibraryItemRequestSchema } from "../api/library.api.js";
import { UpdatePreferencesRequestSchema } from "../api/preferences.api.js";
import { UnderstandActionSchema, UnderstandTextRequestSchema } from "../api/understand.api.js";

export const UnderstandTextMessageSchema = z.object({
  type: z.literal("UNDERSTAND_TEXT"),
  action: UnderstandActionSchema,
  request: UnderstandTextRequestSchema,
  requestId: z.string().min(1),
  selectionId: z.string().min(1),
});

export const CreateActionMapMessageSchema = z.object({
  type: z.literal("CREATE_ACTIONMAP"),
  request: CreateActionMapRequestSchema,
  requestId: z.string().min(1),
});

export const SaveLibraryItemMessageSchema = CreateLibraryItemRequestSchema.extend({
  type: z.literal("SAVE_LIBRARY_ITEM"),
  requestId: z.string().min(1),
});

export const SyncPreferencesMessageSchema = z.object({
  type: z.literal("SYNC_PREFERENCES"),
  requestId: z.string().min(1),
  preferences: UpdatePreferencesRequestSchema,
});

export const OpenSidePanelMessageSchema = z.object({
  type: z.literal("OPEN_SIDE_PANEL"),
  view: z.enum(["actionmap", "library", "settings"]).default("actionmap"),
  actionmapId: z.string().uuid().optional(),
});

export const ExtensionMessageSchema = z.discriminatedUnion("type", [
  UnderstandTextMessageSchema,
  CreateActionMapMessageSchema,
  SaveLibraryItemMessageSchema,
  SyncPreferencesMessageSchema,
  OpenSidePanelMessageSchema,
]);

export type ExtensionMessage = z.infer<typeof ExtensionMessageSchema>;
export type UnderstandTextMessage = z.infer<typeof UnderstandTextMessageSchema>;
export type CreateActionMapMessage = z.infer<typeof CreateActionMapMessageSchema>;
export type SaveLibraryItemMessage = z.infer<typeof SaveLibraryItemMessageSchema>;
export type SyncPreferencesMessage = z.infer<typeof SyncPreferencesMessageSchema>;
export type OpenSidePanelMessage = z.infer<typeof OpenSidePanelMessageSchema>;
