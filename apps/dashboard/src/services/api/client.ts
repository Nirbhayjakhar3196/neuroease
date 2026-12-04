import type { ApiResponse } from "@neuroease/contracts";

const RAW_API_BASE_URL =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL ??
  "http://localhost:5000";
const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "neuroease_access_token";

let refreshInFlight: Promise<string | null> | null = null;
let onSessionExpiredCallback: (() => void) | null = null;

export function setOnSessionExpired(cb: (() => void) | null): void {
  onSessionExpiredCallback = cb;
}

export function getStoredAccessToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAccessToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setStoredAccessToken(null);
          onSessionExpiredCallback?.();
        }
        return null;
      }

      const payload = (await res.json()) as ApiResponse<{ accessToken: string }>;
      if (payload.success && payload.data.accessToken) {
        setStoredAccessToken(payload.data.accessToken);
        return payload.data.accessToken;
      }
      return null;
    } catch {
      // Temporary network error: preserve existing token state
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null; _retried?: boolean } = {},
): Promise<T> {
  const { token, headers, _retried = false, ...rest } = options;
  const isAuthAttempt = path === "/api/auth/login" || path === "/api/auth/signup" || path === "/api/auth/refresh";
  const authToken = token !== undefined ? token : getStoredAccessToken();

  const mergedHeaders = new Headers(headers);
  if (!mergedHeaders.has("Content-Type") && rest.body) {
    mergedHeaders.set("Content-Type", "application/json");
  }
  if (authToken) {
    mergedHeaders.set("Authorization", `Bearer ${authToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: mergedHeaders,
  });

  if (response.status === 401 && !isAuthAttempt && !_retried && token === undefined) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiFetch<T>(path, { ...options, token: newToken, _retried: true });
    }
  }

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    const code = !payload.success && payload.error ? payload.error.code : "INTERNAL_ERROR";
    const message =
      !payload.success && payload.error ? payload.error.message : `Request failed with status ${response.status}`;

    throw new ApiClientError(response.status, code, message);
  }

  return payload.data;
}
