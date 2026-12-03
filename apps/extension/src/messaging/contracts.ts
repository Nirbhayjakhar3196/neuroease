import { z } from 'zod';
import {
  CreateActionMapMessageSchema,
  CreateActionMapRequestSchema,
  ReviewActionMapRequestSchema,
  SaveLibraryItemMessageSchema,
  SyncPreferencesMessageSchema,
  UnderstandTextMessageSchema,
  type AccessibilityPreferences,
  type ActionMap,
  type ActionMapExtractionResult,
  type ActionMapWithRequirements,
  type ErrorCode,
  type ExplainData,
  type LibraryItem,
  type ReviewActionMapData,
  type VocabularyData,
} from '@neuroease/contracts';

export const UnderstandExtensionRequestSchema = UnderstandTextMessageSchema.refine(
  (msg) => msg.action === 'explain' || msg.action === 'vocabulary',
  {
    message: 'Only explain and vocabulary actions are supported in the extension UI.',
    path: ['action'],
  },
);

export const ExtractActionMapMessageSchema = z.object({
  type: z.literal('EXTRACT_ACTIONMAP'),
  request: CreateActionMapRequestSchema,
  requestId: z.string().min(1),
  selectionId: z.string().min(1),
});

export const ReviewActionMapMessageSchema = z.object({
  type: z.literal('REVIEW_ACTIONMAP'),
  actionmapId: z.string().uuid(),
  request: ReviewActionMapRequestSchema,
  requestId: z.string().min(1),
});

export const ListActionMapsMessageSchema = z.object({
  type: z.literal('LIST_ACTIONMAPS'),
  requestId: z.string().min(1),
});

export const GetActionMapMessageSchema = z.object({
  type: z.literal('GET_ACTIONMAP'),
  actionmapId: z.string().uuid(),
  requestId: z.string().min(1),
});

export const ListLibraryItemsMessageSchema = z.object({
  type: z.literal('LIST_LIBRARY_ITEMS'),
  requestId: z.string().min(1),
});

export const DeleteLibraryItemMessageSchema = z.object({
  type: z.literal('DELETE_LIBRARY_ITEM'),
  id: z.string().uuid(),
  requestId: z.string().min(1),
});

export const AuthLoginMessageSchema = z.object({
  type: z.literal('AUTH_LOGIN'),
  email: z.string().email(),
  password: z.string().min(1),
  requestId: z.string().min(1),
});

export const AuthSignupMessageSchema = z.object({
  type: z.literal('AUTH_SIGNUP'),
  email: z.string().email(),
  password: z.string().min(6),
  displayName: z.string().trim().min(1).max(100).optional(),
  requestId: z.string().min(1),
});

export const AuthLogoutMessageSchema = z.object({
  type: z.literal('AUTH_LOGOUT'),
  requestId: z.string().min(1),
});

export const AuthStatusMessageSchema = z.object({
  type: z.literal('AUTH_STATUS'),
  requestId: z.string().min(1),
});

export const SetApiBaseUrlMessageSchema = z.object({
  type: z.literal('SET_API_BASE_URL'),
  apiBaseUrl: z.string().url(),
  requestId: z.string().min(1),
});

export const PingBackendMessageSchema = z.object({
  type: z.literal('PING_BACKEND'),
  requestId: z.string().min(1),
});

export const FetchPreferencesMessageSchema = z.object({
  type: z.literal('FETCH_PREFERENCES'),
  requestId: z.string().min(1),
});

export const RuntimeRequestSchema = z.discriminatedUnion('type', [
  UnderstandTextMessageSchema,
  ExtractActionMapMessageSchema,
  CreateActionMapMessageSchema,
  ReviewActionMapMessageSchema,
  ListActionMapsMessageSchema,
  GetActionMapMessageSchema,
  SaveLibraryItemMessageSchema,
  ListLibraryItemsMessageSchema,
  DeleteLibraryItemMessageSchema,
  SyncPreferencesMessageSchema,
  FetchPreferencesMessageSchema,
  AuthLoginMessageSchema,
  AuthSignupMessageSchema,
  AuthLogoutMessageSchema,
  AuthStatusMessageSchema,
  SetApiBaseUrlMessageSchema,
  PingBackendMessageSchema,
]);

export type RuntimeRequest = z.infer<typeof RuntimeRequestSchema>;

export type ExtensionErrorCode =
  | ErrorCode
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'INVALID_RESPONSE'
  | 'EXTENSION_CONTEXT_INVALIDATED';

export type ExtensionResult<T> =
  | {
      success: true;
      requestId: string;
      data: T;
    }
  | {
      success: false;
      requestId: string;
      error: {
        code: ExtensionErrorCode;
        message: string;
      };
    };

export type AuthUser = {
  id: string;
  email?: string;
};

export type AuthStatusPayload = {
  authenticated: boolean;
  user: AuthUser | null;
  apiBaseUrl: string;
};

export type HealthPayload = {
  status: string;
  service: string;
  supabaseConfigured: boolean;
  timestamp: string;
};

export type UnderstandResultPayload =
  | { action: 'explain'; data: ExplainData }
  | { action: 'vocabulary'; data: VocabularyData };

export type ActionMapExtractionPayload = ActionMapExtractionResult;
export type SavedActionMapPayload = ActionMapWithRequirements;
export type ActionMapListPayload = ActionMap[];
export type ReviewActionMapPayload = ReviewActionMapData;
export type LibraryItemPayload = LibraryItem;
export type LibraryItemListPayload = LibraryItem[];
export type DeleteLibraryItemPayload = { deletedId: string };
export type AccessibilityPreferencesPayload = AccessibilityPreferences;
