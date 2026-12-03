import { z } from 'zod';
import { ApiErrorResponseSchema } from '@neuroease/contracts';
import type { ExtensionErrorCode, ExtensionResult } from '../messaging/contracts';
import { getApiBaseUrl, getAuthSession, setAuthSession, type AuthSession } from './storageService';

const REQUEST_TIMEOUT_MS = 24_000;
let refreshInFlight: Promise<AuthSession | null> | null = null;

const RefreshDataSchema = z.object({
  user: z.object({
    id: z.string().min(1),
    email: z.string().email().optional(),
  }),
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1).optional(),
});

export function isJwtExpired(token: string, skewSeconds = 30): boolean {
  try {
    const parts = token.split('.');
    const payloadSegment = parts[1];
    if (parts.length !== 3 || !payloadSegment) return true;
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    return Date.now() >= (payload.exp - skewSeconds) * 1000;
  } catch {
    return true;
  }
}

export async function refreshExtensionSession(baseUrl?: string): Promise<AuthSession | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    const currentSession = await getAuthSession();
    if (!currentSession?.refreshToken) {
      await setAuthSession(null);
      return null;
    }

    const resolvedBaseUrl = baseUrl ?? (await getApiBaseUrl());
    try {
      const response = await fetch(`${resolvedBaseUrl}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken: currentSession.refreshToken }),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          await setAuthSession(null);
        }
        return null;
      }

      const rawJson = await response.json();
      const parsedSuccess = SuccessEnvelopeSchema.safeParse(rawJson);
      if (!parsedSuccess.success) return null;

      const parsedData = RefreshDataSchema.safeParse(parsedSuccess.data.data);
      if (!parsedData.success) return null;

      const nextSession: AuthSession = {
        accessToken: parsedData.data.accessToken,
        refreshToken: parsedData.data.refreshToken ?? currentSession.refreshToken,
        user: parsedData.data.user,
      };
      await setAuthSession(nextSession);
      return nextSession;
    } catch {
      // Preserve existing session on temporary network errors
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function mapErrorMessage(code: ExtensionErrorCode, fallback: string): string {
  switch (code) {
    case 'UNAUTHORIZED':
      return 'Please sign in from NeuroEase Settings or the extension popup to use this feature.';
    case 'RATE_LIMITED':
      return 'Too many requests right now. Please wait a moment and try again.';
    case 'AI_TIMEOUT':
      return 'The AI request took too long to respond. Please try again.';
    case 'AI_PROVIDER_ERROR':
      return 'The AI service is temporarily unavailable. Please try again shortly.';
    case 'AI_INVALID_OUTPUT':
      return 'Received an unexpected AI response format. Please retry.';
    case 'VALIDATION_ERROR':
      return fallback || 'The submitted text did not pass validation.';
    case 'NETWORK_ERROR':
      return 'Cannot reach the NeuroEase backend. Make sure the backend server is running.';
    case 'TIMEOUT':
      return 'Request timed out while contacting the NeuroEase backend.';
    default:
      return fallback || 'Something went wrong while contacting NeuroEase.';
  }
}

const SuccessEnvelopeSchema = z.object({
  success: z.literal(true),
  data: z.unknown(),
  error: z.null(),
  requestId: z.string().optional(),
});

export async function callBackendApi<T>(options: {
  path: string;
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  dataSchema: z.ZodType<T, z.ZodTypeDef, unknown>;
  requestId: string;
  requiresAuth?: boolean;
  _retried?: boolean;
}): Promise<ExtensionResult<T>> {
  const {
    path,
    method = 'GET',
    body,
    dataSchema,
    requestId,
    requiresAuth = false,
    _retried = false,
  } = options;

  const isAuthAttempt =
    path === '/api/auth/login' || path === '/api/auth/signup' || path === '/api/auth/refresh';
  const baseUrl = await getApiBaseUrl();
  let session = await getAuthSession();

  if (!isAuthAttempt && session && isJwtExpired(session.accessToken)) {
    session = await refreshExtensionSession(baseUrl);
  }

  if (requiresAuth && !session?.accessToken) {
    return {
      success: false,
      requestId,
      error: {
        code: 'UNAUTHORIZED',
        message: mapErrorMessage('UNAUTHORIZED', 'Sign in required'),
      },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (session?.accessToken) {
      headers.Authorization = `Bearer ${session.accessToken}`;
    }

    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let rawJson: unknown;
    try {
      rawJson = await response.json();
    } catch {
      return {
        success: false,
        requestId,
        error: {
          code: 'INVALID_RESPONSE',
          message: `Backend returned a non-JSON response (HTTP ${response.status}).`,
        },
      };
    }

    const parsedSuccess = SuccessEnvelopeSchema.safeParse(rawJson);
    if (parsedSuccess.success) {
      const parsedData = dataSchema.safeParse(parsedSuccess.data.data);
      if (parsedData.success) {
        return {
          success: true,
          requestId,
          data: parsedData.data,
        };
      }
      return {
        success: false,
        requestId,
        error: {
          code: 'INVALID_RESPONSE',
          message: 'Backend response data did not match the expected contract.',
        },
      };
    }

    const parsedError = ApiErrorResponseSchema.safeParse(rawJson);
    if (parsedError.success) {
      const code = parsedError.data.error.code;
      if ((code === 'UNAUTHORIZED' || response.status === 401) && !isAuthAttempt && !_retried) {
        const refreshed = await refreshExtensionSession(baseUrl);
        if (refreshed?.accessToken) {
          return callBackendApi({ ...options, _retried: true });
        }
      }

      return {
        success: false,
        requestId,
        error: {
          code,
          message: mapErrorMessage(code, parsedError.data.error.message),
        },
      };
    }

    return {
      success: false,
      requestId,
      error: {
        code: 'INVALID_RESPONSE',
        message: response.ok
          ? 'Backend response did not match the expected contract.'
          : `Backend returned an unexpected error format (HTTP ${response.status}).`,
      },
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return {
        success: false,
        requestId,
        error: {
          code: 'TIMEOUT',
          message: mapErrorMessage('TIMEOUT', ''),
        },
      };
    }

    return {
      success: false,
      requestId,
      error: {
        code: 'NETWORK_ERROR',
        message: mapErrorMessage('NETWORK_ERROR', ''),
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
