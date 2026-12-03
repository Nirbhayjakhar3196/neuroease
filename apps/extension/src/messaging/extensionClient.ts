import { browser } from 'wxt/browser';
import type { ExtensionResult } from './contracts';

export function createRequestId(prefix = 'req'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getSafePageContext(): { sourceTitle?: string; sourceUrl?: string } {
  const context: { sourceTitle?: string; sourceUrl?: string } = {};

  if (typeof document !== 'undefined') {
    const title = document.title.trim();
    if (title) {
      context.sourceTitle = title.slice(0, 200);
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const url = new URL(window.location.href);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        context.sourceUrl = url.toString();
      }
    } catch {
      // Ignore invalid/non-http URLs (chrome://, file://, etc.)
    }
  }

  return context;
}

function isRetryableWorkerError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('receiving end does not exist') ||
    lower.includes('message port closed')
  );
}

export async function sendExtensionMessage<TResponse>(
  payload: Record<string, unknown> & { requestId: string },
): Promise<ExtensionResult<TResponse>> {
  if (!browser?.runtime?.id) {
    return {
      success: false,
      requestId: payload.requestId,
      error: {
        code: 'EXTENSION_CONTEXT_INVALIDATED',
        message: 'NeuroEase was updated or reloaded. Please refresh this page to continue.',
      },
    };
  }

  let lastError: unknown = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = (await browser.runtime.sendMessage(payload)) as
        | ExtensionResult<TResponse>
        | undefined;

      if (!response || typeof response !== 'object' || !('success' in response)) {
        return {
          success: false,
          requestId: payload.requestId,
          error: {
            code: 'INVALID_RESPONSE',
            message: 'No valid response received from the NeuroEase background worker.',
          },
        };
      }

      return response;
    } catch (error) {
      lastError = error;
      const rawMessage = error instanceof Error ? error.message : String(error);
      if (attempt === 0 && isRetryableWorkerError(rawMessage)) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        continue;
      }
      break;
    }
  }

  const rawMessage = lastError instanceof Error ? lastError.message : String(lastError ?? '');
  const invalidated = rawMessage.toLowerCase().includes('context invalidated');

  return {
    success: false,
    requestId: payload.requestId,
    error: {
      code: invalidated ? 'EXTENSION_CONTEXT_INVALIDATED' : 'NETWORK_ERROR',
      message: invalidated
        ? 'NeuroEase was updated or reloaded. Please refresh this page to continue.'
        : rawMessage
          ? `Could not communicate with the NeuroEase extension worker (${rawMessage}). Refresh the page or reload the extension.`
          : 'Could not communicate with the NeuroEase extension worker.',
    },
  };
}
