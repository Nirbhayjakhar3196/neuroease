import { z } from "zod";
import { IsoDateTimeSchema, UuidSchema } from "../common/primitives.js";
import { createApiResponseSchema } from "../common/response.js";

export const TextAlignmentSchema = z.enum(["left", "justify", "center"]);
export type TextAlignment = z.infer<typeof TextAlignmentSchema>;

export const ContrastPresetSchema = z.enum([
  "default",
  "cream",
  "pastel_blue",
  "dark_high_contrast",
  "custom",
]);
export type ContrastPreset = z.infer<typeof ContrastPresetSchema>;

export const AccessibilityPreferencesSchema = z.object({
  id: UuidSchema.optional(),
  userId: UuidSchema.optional(),
  fontFamily: z.string().min(1).max(100).default("OpenDyslexic"),
  fontSize: z.number().min(12).max(32).default(16),
  letterSpacing: z.number().min(0).max(0.5).default(0.05),
  wordSpacing: z.number().min(0).max(1).default(0.16),
  lineHeight: z.number().min(1).max(3).default(1.6),
  textAlignment: TextAlignmentSchema.default("left"),
  textColour: z.string().regex(/^#[0-9A-Fa-f]{6}$/).nullable().default(null),
  backgroundColour: z.string().regex(/^#[0-9A-Fa-f]{6}$/).nullable().default(null),
  contrastPreset: ContrastPresetSchema.default("default"),
  readingWidth: z.number().min(40).max(120).nullable().default(null),
  rulerEnabled: z.boolean().default(false),
  focusModeEnabled: z.boolean().default(false),
  updatedAt: IsoDateTimeSchema.optional(),
});
export type AccessibilityPreferences = z.infer<typeof AccessibilityPreferencesSchema>;

export const UpdatePreferencesRequestSchema = AccessibilityPreferencesSchema.omit({
  id: true,
  userId: true,
  updatedAt: true,
}).partial();
export type UpdatePreferencesRequest = z.infer<typeof UpdatePreferencesRequestSchema>;

export const PreferencesResponseSchema = createApiResponseSchema(AccessibilityPreferencesSchema);
export type PreferencesResponse = z.infer<typeof PreferencesResponseSchema>;
