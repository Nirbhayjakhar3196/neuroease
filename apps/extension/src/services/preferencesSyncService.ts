import type {
  AccessibilityPreferences,
  ContrastPreset,
  UpdatePreferencesRequest,
} from '@neuroease/contracts';
import type { ExtensionResult } from '../messaging/contracts';
import { createRequestId, sendExtensionMessage } from '../messaging/extensionClient';
import {
  DEFAULT_READING_PREFERENCES,
  type ReadingPreferences,
} from './storageService';

const SUPPORTED_EXTENSION_FONTS = new Set([
  'Arial, sans-serif',
  'Georgia, serif',
  'Verdana, sans-serif',
  'Trebuchet MS, sans-serif',
  'system-ui, sans-serif',
]);

const PRESET_TO_COLORS: Record<
  Exclude<ContrastPreset, 'custom'>,
  { backgroundColor: string; textColor: string }
> = {
  default: { backgroundColor: '#FFFFFF', textColor: '#222222' },
  cream: { backgroundColor: '#F5EEDB', textColor: '#302A20' },
  pastel_blue: { backgroundColor: '#E5F1FA', textColor: '#19334A' },
  dark_high_contrast: { backgroundColor: '#17212B', textColor: '#FFFFFF' },
};

function isSixDigitHex(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value);
}

function inferContrastPreset(bg: string, text: string): ContrastPreset {
  const upperBg = bg.toUpperCase();
  const upperText = text.toUpperCase();
  for (const [preset, colors] of Object.entries(PRESET_TO_COLORS)) {
    if (
      colors.backgroundColor.toUpperCase() === upperBg &&
      colors.textColor.toUpperCase() === upperText
    ) {
      return preset as Exclude<ContrastPreset, 'custom'>;
    }
  }
  return 'custom';
}

export function toBackendPreferencesUpdate(
  prefs: ReadingPreferences,
  rulerActive: boolean,
): UpdatePreferencesRequest {
  const fontSize = Math.min(32, Math.max(12, Math.round(prefs.fontSize)));
  const lineHeight = Math.min(2.5, Math.max(1, Number(prefs.lineHeight.toFixed(2))));
  // Extension stores letterSpacing in px (0-3px); backend contract expects 0-0.5em.
  const letterSpacing = Math.min(0.5, Math.max(0, Number((prefs.letterSpacing / 16).toFixed(3))));

  return {
    fontFamily: prefs.fontFamily.trim().slice(0, 100) || DEFAULT_READING_PREFERENCES.fontFamily,
    fontSize,
    lineHeight,
    letterSpacing,
    contrastPreset: inferContrastPreset(prefs.backgroundColor, prefs.textColor),
    ...(isSixDigitHex(prefs.backgroundColor)
      ? { backgroundColour: prefs.backgroundColor }
      : {}),
    ...(isSixDigitHex(prefs.textColor) ? { textColour: prefs.textColor } : {}),
    rulerEnabled: rulerActive,
  };
}

export function fromBackendPreferences(
  remote: AccessibilityPreferences,
  fallback: ReadingPreferences = DEFAULT_READING_PREFERENCES,
): { preferences: ReadingPreferences; rulerEnabled: boolean } {
  const presetColors =
    remote.contrastPreset !== 'custom' ? PRESET_TO_COLORS[remote.contrastPreset] : null;

  const backgroundColor = isSixDigitHex(remote.backgroundColour)
    ? remote.backgroundColour
    : presetColors?.backgroundColor ?? fallback.backgroundColor;

  const textColor = isSixDigitHex(remote.textColour)
    ? remote.textColour
    : presetColors?.textColor ?? fallback.textColor;

  const fontFamily = SUPPORTED_EXTENSION_FONTS.has(remote.fontFamily)
    ? remote.fontFamily
    : fallback.fontFamily;

  return {
    preferences: {
      fontSize: Math.min(32, Math.max(12, Math.round(remote.fontSize))),
      lineHeight: Math.min(2.5, Math.max(1, Number(remote.lineHeight.toFixed(1)))),
      letterSpacing: Math.min(3, Math.max(0, Number((remote.letterSpacing * 16).toFixed(1)))),
      fontFamily,
      backgroundColor,
      textColor,
    },
    rulerEnabled: Boolean(remote.rulerEnabled),
  };
}

export async function fetchAccountPreferences(): Promise<
  ExtensionResult<AccessibilityPreferences>
> {
  return sendExtensionMessage<AccessibilityPreferences>({
    type: 'FETCH_PREFERENCES',
    requestId: createRequestId('pref_get'),
  });
}

export async function syncAccountPreferences(
  prefs: ReadingPreferences,
  rulerActive: boolean,
): Promise<ExtensionResult<AccessibilityPreferences>> {
  return sendExtensionMessage<AccessibilityPreferences>({
    type: 'SYNC_PREFERENCES',
    preferences: toBackendPreferencesUpdate(prefs, rulerActive),
    requestId: createRequestId('pref_sync'),
  });
}
