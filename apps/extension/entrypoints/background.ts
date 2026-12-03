import { z } from 'zod';
import {
  AccessibilityPreferencesSchema,
  ActionMapExtractionResultSchema,
  ActionMapSchema,
  ActionMapWithRequirementsSchema,
  ExplainDataSchema,
  LibraryItemSchema,
  ReviewActionMapDataSchema,
  VocabularyDataSchema,
} from '@neuroease/contracts';
import {
  RuntimeRequestSchema,
  type ExtensionResult,
  type RuntimeRequest,
} from '../src/messaging/contracts';
import { callBackendApi, isJwtExpired, refreshExtensionSession } from '../src/services/apiClient';
import {
  getApiBaseUrl,
  getAuthSession,
  setApiBaseUrl,
  setAuthSession,
} from '../src/services/storageService';

const AuthResponseDataSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string().optional(),
  }),
  accessToken: z.string().min(1),
  refreshToken: z.string().optional(),
});

const HealthDataSchema = z.object({
  status: z.string(),
  service: z.string(),
  supabaseConfigured: z.boolean(),
  timestamp: z.string(),
});

const DeleteLibraryItemDataSchema = z.object({
  deletedId: z.string().uuid(),
});

async function handleRuntimeRequest(raw: unknown): Promise<ExtensionResult<unknown>> {
  const parsed = RuntimeRequestSchema.safeParse(raw);
  const fallbackRequestId =
    typeof raw === 'object' && raw !== null && 'requestId' in raw && typeof raw.requestId === 'string'
      ? raw.requestId
      : 'unknown';

  if (!parsed.success) {
    return {
      success: false,
      requestId: fallbackRequestId,
      error: {
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid extension request payload.',
      },
    };
  }

  const msg: RuntimeRequest = parsed.data;

  switch (msg.type) {
    case 'UNDERSTAND_TEXT': {
      if (msg.action === 'explain') {
        const res = await callBackendApi({
          path: '/api/v1/understand/explain',
          method: 'POST',
          body: msg.request,
          dataSchema: ExplainDataSchema,
          requestId: msg.requestId,
        });
        return res.success
          ? { success: true, requestId: msg.requestId, data: { action: 'explain', data: res.data } }
          : res;
      }

      if (msg.action === 'vocabulary') {
        const res = await callBackendApi({
          path: '/api/v1/understand/vocabulary',
          method: 'POST',
          body: msg.request,
          dataSchema: VocabularyDataSchema,
          requestId: msg.requestId,
        });
        return res.success
          ? { success: true, requestId: msg.requestId, data: { action: 'vocabulary', data: res.data } }
          : res;
      }

      return {
        success: false,
        requestId: msg.requestId,
        error: {
          code: 'VALIDATION_ERROR',
          message: `Unsupported understanding action "${msg.action}" in extension.`,
        },
      };
    }

    case 'EXTRACT_ACTIONMAP':
      return callBackendApi({
        path: '/api/v1/action-map/extract',
        method: 'POST',
        body: msg.request,
        dataSchema: ActionMapExtractionResultSchema,
        requestId: msg.requestId,
      });

    case 'CREATE_ACTIONMAP':
      return callBackendApi({
        path: '/api/v1/actionmaps',
        method: 'POST',
        body: msg.request,
        dataSchema: ActionMapWithRequirementsSchema,
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'REVIEW_ACTIONMAP':
      return callBackendApi({
        path: `/api/v1/actionmaps/${msg.actionmapId}/review`,
        method: 'POST',
        body: msg.request,
        dataSchema: ReviewActionMapDataSchema,
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'LIST_ACTIONMAPS':
      return callBackendApi({
        path: '/api/v1/actionmaps',
        method: 'GET',
        dataSchema: z.array(ActionMapSchema),
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'GET_ACTIONMAP':
      return callBackendApi({
        path: `/api/v1/actionmaps/${msg.actionmapId}`,
        method: 'GET',
        dataSchema: ActionMapWithRequirementsSchema,
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'SAVE_LIBRARY_ITEM': {
      const { type: _type, requestId, ...payload } = msg;
      return callBackendApi({
        path: '/api/v1/library/items',
        method: 'POST',
        body: payload,
        dataSchema: LibraryItemSchema,
        requestId,
        requiresAuth: true,
      });
    }

    case 'LIST_LIBRARY_ITEMS':
      return callBackendApi({
        path: '/api/v1/library/items',
        method: 'GET',
        dataSchema: z.array(LibraryItemSchema),
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'DELETE_LIBRARY_ITEM':
      return callBackendApi({
        path: `/api/v1/library/items/${msg.id}`,
        method: 'DELETE',
        dataSchema: DeleteLibraryItemDataSchema,
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'FETCH_PREFERENCES':
      return callBackendApi({
        path: '/api/preferences',
        method: 'GET',
        dataSchema: AccessibilityPreferencesSchema,
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'SYNC_PREFERENCES':
      return callBackendApi({
        path: '/api/preferences',
        method: 'PUT',
        body: msg.preferences,
        dataSchema: AccessibilityPreferencesSchema,
        requestId: msg.requestId,
        requiresAuth: true,
      });

    case 'AUTH_LOGIN': {
      const res = await callBackendApi({
        path: '/api/auth/login',
        method: 'POST',
        body: { email: msg.email, password: msg.password },
        dataSchema: AuthResponseDataSchema,
        requestId: msg.requestId,
      });

      if (!res.success) return res;

      await setAuthSession({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user: res.data.user,
      });

      const apiBaseUrl = await getApiBaseUrl();
      return {
        success: true,
        requestId: msg.requestId,
        data: { authenticated: true, user: res.data.user, apiBaseUrl },
      };
    }

    case 'AUTH_SIGNUP': {
      const res = await callBackendApi({
        path: '/api/auth/signup',
        method: 'POST',
        body: {
          email: msg.email,
          password: msg.password,
          ...(msg.displayName ? { displayName: msg.displayName } : {}),
        },
        dataSchema: AuthResponseDataSchema,
        requestId: msg.requestId,
      });

      if (!res.success) return res;

      await setAuthSession({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user: res.data.user,
      });

      const apiBaseUrl = await getApiBaseUrl();
      return {
        success: true,
        requestId: msg.requestId,
        data: { authenticated: true, user: res.data.user, apiBaseUrl },
      };
    }

    case 'AUTH_LOGOUT': {
      await setAuthSession(null);
      const apiBaseUrl = await getApiBaseUrl();
      return {
        success: true,
        requestId: msg.requestId,
        data: { authenticated: false, user: null, apiBaseUrl },
      };
    }

    case 'AUTH_STATUS': {
      const apiBaseUrl = await getApiBaseUrl();
      let session = await getAuthSession();
      if (session && isJwtExpired(session.accessToken)) {
        session = await refreshExtensionSession(apiBaseUrl);
      }
      return {
        success: true,
        requestId: msg.requestId,
        data: {
          authenticated: Boolean(session?.accessToken),
          user: session?.user ?? null,
          apiBaseUrl,
        },
      };
    }

    case 'SET_API_BASE_URL': {
      try {
        const apiBaseUrl = await setApiBaseUrl(msg.apiBaseUrl);
        return {
          success: true,
          requestId: msg.requestId,
          data: { apiBaseUrl },
        };
      } catch (err) {
        return {
          success: false,
          requestId: msg.requestId,
          error: {
            code: 'VALIDATION_ERROR',
            message: err instanceof Error ? err.message : 'Invalid backend URL.',
          },
        };
      }
    }

    case 'PING_BACKEND':
      return callBackendApi({
        path: '/api/health',
        method: 'GET',
        dataSchema: HealthDataSchema,
        requestId: msg.requestId,
      });
  }
}

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    const fallbackRequestId =
      typeof message === 'object' &&
      message !== null &&
      'requestId' in message &&
      typeof (message as { requestId?: unknown }).requestId === 'string'
        ? (message as { requestId: string }).requestId
        : 'unknown';

    try {
      void handleRuntimeRequest(message)
        .then((result) => {
          sendResponse(result);
        })
        .catch((error: unknown) => {
          sendResponse({
            success: false,
            requestId: fallbackRequestId,
            error: {
              code: 'INTERNAL_ERROR',
              message:
                error instanceof Error
                  ? error.message
                  : 'Unexpected error in the NeuroEase background worker.',
            },
          });
        });
    } catch (error) {
      sendResponse({
        success: false,
        requestId: fallbackRequestId,
        error: {
          code: 'INTERNAL_ERROR',
          message:
            error instanceof Error
              ? error.message
              : 'Failed to dispatch request in the NeuroEase background worker.',
        },
      });
    }

    return true;
  });
});
