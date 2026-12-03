import { z } from 'zod';
import { ApiErrorResponseSchema } from '@neuroease/contracts';
import type { ExtensionErrorCode, ExtensionResult } from '../messaging/contracts';
import { getApiBaseUrl, getAuthSession, setAuthSession } from './storageService';

const REQUEST_TIMEOUT_MS = 24_000;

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
}): Promise<ExtensionResult<T>> {
  const {
    path,
    method = 'GET',
    body,
    dataSchema,
    requestId,
    requiresAuth = false,
  } = options;

  const [baseUrl, session] = await Promise.all([getApiBaseUrl(), getAuthSession()]);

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
      if (code === 'UNAUTHORIZED') {
        await setAuthSession(null);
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
