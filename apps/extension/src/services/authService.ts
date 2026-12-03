import type {
  AuthStatusPayload,
  ExtensionResult,
  HealthPayload,
} from '../messaging/contracts';
import { createRequestId, sendExtensionMessage } from '../messaging/extensionClient';

export async function getAuthStatus(): Promise<ExtensionResult<AuthStatusPayload>> {
  return sendExtensionMessage<AuthStatusPayload>({
    type: 'AUTH_STATUS',
    requestId: createRequestId('auth_stat'),
  });
}

export async function loginWithPassword(
  email: string,
  password: string,
): Promise<ExtensionResult<AuthStatusPayload>> {
  return sendExtensionMessage<AuthStatusPayload>({
    type: 'AUTH_LOGIN',
    email: email.trim(),
    password,
    requestId: createRequestId('auth_login'),
  });
}

export async function signupWithPassword(
  email: string,
  password: string,
  displayName?: string,
): Promise<ExtensionResult<AuthStatusPayload>> {
  return sendExtensionMessage<AuthStatusPayload>({
    type: 'AUTH_SIGNUP',
    email: email.trim(),
    password,
    ...(displayName?.trim() ? { displayName: displayName.trim() } : {}),
    requestId: createRequestId('auth_signup'),
  });
}

export async function logout(): Promise<ExtensionResult<AuthStatusPayload>> {
  return sendExtensionMessage<AuthStatusPayload>({
    type: 'AUTH_LOGOUT',
    requestId: createRequestId('auth_logout'),
  });
}

export async function updateApiBaseUrl(
  apiBaseUrl: string,
): Promise<ExtensionResult<{ apiBaseUrl: string }>> {
  return sendExtensionMessage<{ apiBaseUrl: string }>({
    type: 'SET_API_BASE_URL',
    apiBaseUrl,
    requestId: createRequestId('api_url'),
  });
}

export async function pingBackend(): Promise<ExtensionResult<HealthPayload>> {
  return sendExtensionMessage<HealthPayload>({
    type: 'PING_BACKEND',
    requestId: createRequestId('health'),
  });
}
