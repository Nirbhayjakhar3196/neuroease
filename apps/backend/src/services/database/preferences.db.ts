import type { AccessibilityPreferences, UpdatePreferencesRequest } from "@neuroease/contracts";
import { getSupabaseAdmin } from "../../config/database";
import { AppError } from "../../utils/errors";

interface PreferencesRow {
  id: string;
  user_id: string;
  font_family: string;
  font_size: number;
  letter_spacing: number | string;
  word_spacing: number | string;
  line_height: number | string;
  text_alignment: "left" | "justify" | "center";
  text_colour: string | null;
  background_colour: string | null;
  contrast_preset: "default" | "cream" | "pastel_blue" | "dark_high_contrast" | "custom";
  reading_width: number | null;
  ruler_enabled: boolean;
  focus_mode_enabled: boolean;
  updated_at: string;
}

function mapPreferencesRow(row: PreferencesRow): AccessibilityPreferences {
  return {
    id: row.id,
    userId: row.user_id,
    fontFamily: row.font_family,
    fontSize: row.font_size,
    letterSpacing: Number(row.letter_spacing),
    wordSpacing: Number(row.word_spacing),
    lineHeight: Number(row.line_height),
    textAlignment: row.text_alignment,
    textColour: row.text_colour,
    backgroundColour: row.background_colour,
    contrastPreset: row.contrast_preset,
    readingWidth: row.reading_width,
    rulerEnabled: row.ruler_enabled,
    focusModeEnabled: row.focus_mode_enabled,
    updatedAt: row.updated_at,
  };
}

export async function getPreferencesByUserId(userId: string): Promise<AccessibilityPreferences> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("accessibility_preferences")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle<PreferencesRow>();

  if (error) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to fetch preferences: ${error.message}`);
  }

  if (data) {
    return mapPreferencesRow(data);
  }

  const { data: created, error: createError } = await supabase
    .from("accessibility_preferences")
    .insert({ user_id: userId })
    .select("*")
    .single<PreferencesRow>();

  if (createError || !created) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to initialize preferences: ${createError?.message}`);
  }

  return mapPreferencesRow(created);
}

export async function updatePreferencesForUser(
  userId: string,
  input: UpdatePreferencesRequest,
): Promise<AccessibilityPreferences> {
  const payload: Record<string, unknown> = { user_id: userId };

  if (input.fontFamily !== undefined) payload.font_family = input.fontFamily;
  if (input.fontSize !== undefined) payload.font_size = input.fontSize;
  if (input.letterSpacing !== undefined) payload.letter_spacing = input.letterSpacing;
  if (input.wordSpacing !== undefined) payload.word_spacing = input.wordSpacing;
  if (input.lineHeight !== undefined) payload.line_height = input.lineHeight;
  if (input.textAlignment !== undefined) payload.text_alignment = input.textAlignment;
  if (input.textColour !== undefined) payload.text_colour = input.textColour;
  if (input.backgroundColour !== undefined) payload.background_colour = input.backgroundColour;
  if (input.contrastPreset !== undefined) payload.contrast_preset = input.contrastPreset;
  if (input.readingWidth !== undefined) payload.reading_width = input.readingWidth;
  if (input.rulerEnabled !== undefined) payload.ruler_enabled = input.rulerEnabled;
  if (input.focusModeEnabled !== undefined) payload.focus_mode_enabled = input.focusModeEnabled;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("accessibility_preferences")
    .upsert(payload, { onConflict: "user_id" })
    .select("*")
    .single<PreferencesRow>();

  if (error || !data) {
    throw new AppError(500, "INTERNAL_ERROR", `Failed to update preferences: ${error?.message}`);
  }

  return mapPreferencesRow(data);
}
