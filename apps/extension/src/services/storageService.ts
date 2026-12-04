import { browser } from 'wxt/browser';
import type { AuthUser } from '../messaging/contracts';

export type ReadingPreferences = {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontFamily: string;
  backgroundColor: string;
  textColor: string;
};

export type StoredReadingSettings = {
  enabled: boolean;
  preferences: ReadingPreferences;
};

export type StoredRulerSettings = {
  active: boolean;
  topRatio: number;
  height: number;
  opacity: number;
};

export type AuthSession = {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
};

export const DEFAULT_API_BASE_URL = 'https://neuroease-2.onrender.com';

export const DEFAULT_READING_PREFERENCES: ReadingPreferences = {
  fontSize: 18,
  lineHeight: 1.6,
  letterSpacing: 0.3,
  fontFamily: 'Arial, sans-serif',
  backgroundColor: '#FFFFFF',
  textColor: '#222222',
};

export const DEFAULT_RULER_SETTINGS: StoredRulerSettings = {
  active: false,
  topRatio: 0.45,
  height: 48,
  opacity: 0.35,
};

export type ExtensionFeaturePreferences = {
  syllableAssistanceEnabled: boolean;
  mathAccessibilityEnabled: boolean;
};

export const DEFAULT_FEATURE_PREFERENCES: ExtensionFeaturePreferences = {
  syllableAssistanceEnabled: true,
  mathAccessibilityEnabled: false,
};

const KEYS = {
  apiBaseUrl: 'neuroeaseApiBaseUrl',
  authSession: 'neuroeaseAuthSession',
  readingSettings: 'neuroeaseReadingSettings',
  rulerSettings: 'neuroeaseRulerSettings',
  toolbarPinned: 'neuroeaseToolbarPinned',
  featurePreferences: 'neuroeaseFeaturePreferences',
} as const;

export function normalizeApiBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Backend URL must start with http:// or https://');
  }
  return parsed.origin;
}

export async function getApiBaseUrl(): Promise<string> {
  try {
    const stored = await browser.storage.local.get(KEYS.apiBaseUrl);
    const value = stored[KEYS.apiBaseUrl];
    if (typeof value === 'string' && value.trim()) {
      return normalizeApiBaseUrl(value);
    }
  } catch {
    // Fallback to default URL if storage is unavailable.
  }
  return DEFAULT_API_BASE_URL;
}

export async function setApiBaseUrl(rawUrl: string): Promise<string> {
  const normalized = normalizeApiBaseUrl(rawUrl);
  await browser.storage.local.set({ [KEYS.apiBaseUrl]: normalized });
  return normalized;
}

export async function getAuthSession(): Promise<AuthSession | null> {
  try {
    const stored = await browser.storage.local.get(KEYS.authSession);
    const session = stored[KEYS.authSession] as AuthSession | undefined;
    if (session?.accessToken && session?.user?.id) {
      return session;
    }
  } catch {
    // Ignore storage read failure.
  }
  return null;
}

export async function setAuthSession(session: AuthSession | null): Promise<void> {
  if (!session) {
    await browser.storage.local.remove(KEYS.authSession);
    return;
  }
  await browser.storage.local.set({ [KEYS.authSession]: session });
}

export async function getReadingSettings(): Promise<StoredReadingSettings> {
  try {
    const stored = await browser.storage.local.get(KEYS.readingSettings);
    const raw = stored[KEYS.readingSettings] as Partial<StoredReadingSettings> | undefined;
    if (raw && typeof raw === 'object') {
      return {
        enabled: Boolean(raw.enabled),
        preferences: {
          ...DEFAULT_READING_PREFERENCES,
          ...(raw.preferences ?? {}),
        },
      };
    }
  } catch {
    // Ignore storage read failure.
  }
  return {
    enabled: false,
    preferences: { ...DEFAULT_READING_PREFERENCES },
  };
}

export async function saveReadingSettings(settings: StoredReadingSettings): Promise<void> {
  await browser.storage.local.set({ [KEYS.readingSettings]: settings });
}

export async function getRulerSettings(): Promise<StoredRulerSettings> {
  try {
    const stored = await browser.storage.local.get(KEYS.rulerSettings);
    const raw = stored[KEYS.rulerSettings] as Partial<StoredRulerSettings> | undefined;
    if (raw && typeof raw === 'object') {
      return {
        active: Boolean(raw.active),
        topRatio:
          typeof raw.topRatio === 'number' && Number.isFinite(raw.topRatio)
            ? Math.min(0.95, Math.max(0.05, raw.topRatio))
            : DEFAULT_RULER_SETTINGS.topRatio,
        height:
          typeof raw.height === 'number' && Number.isFinite(raw.height)
            ? Math.min(160, Math.max(24, raw.height))
            : DEFAULT_RULER_SETTINGS.height,
        opacity:
          typeof raw.opacity === 'number' && Number.isFinite(raw.opacity)
            ? Math.min(0.8, Math.max(0.1, raw.opacity))
            : DEFAULT_RULER_SETTINGS.opacity,
      };
    }
  } catch {
    // Ignore storage read failure.
  }
  return { ...DEFAULT_RULER_SETTINGS };
}

export async function saveRulerSettings(settings: StoredRulerSettings): Promise<void> {
  await browser.storage.local.set({ [KEYS.rulerSettings]: settings });
}

export async function getToolbarPinned(): Promise<boolean> {
  try {
    const stored = await browser.storage.local.get(KEYS.toolbarPinned);
    return Boolean(stored[KEYS.toolbarPinned]);
  } catch {
    return false;
  }
}

export async function saveToolbarPinned(pinned: boolean): Promise<void> {
  await browser.storage.local.set({ [KEYS.toolbarPinned]: pinned });
}

export async function getFeaturePreferences(): Promise<ExtensionFeaturePreferences> {
  try {
    const stored = await browser.storage.local.get(KEYS.featurePreferences);
    const raw = stored[KEYS.featurePreferences] as Partial<ExtensionFeaturePreferences> | undefined;
    if (raw && typeof raw === 'object') {
      return {
        syllableAssistanceEnabled:
          typeof raw.syllableAssistanceEnabled === 'boolean'
            ? raw.syllableAssistanceEnabled
            : DEFAULT_FEATURE_PREFERENCES.syllableAssistanceEnabled,
        mathAccessibilityEnabled:
          typeof raw.mathAccessibilityEnabled === 'boolean'
            ? raw.mathAccessibilityEnabled
            : DEFAULT_FEATURE_PREFERENCES.mathAccessibilityEnabled,
      };
    }
  } catch {
    // Ignore storage read failure.
  }
  return { ...DEFAULT_FEATURE_PREFERENCES };
}

export async function saveFeaturePreferences(
  prefs: ExtensionFeaturePreferences,
): Promise<void> {
  await browser.storage.local.set({ [KEYS.featurePreferences]: prefs });
}
