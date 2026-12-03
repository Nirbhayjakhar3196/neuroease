import type {
  AccessibilityPreferences,
  ActionMap,
  ActionMapWithRequirements,
  Course,
  CreateCourseRequest,
  CreateLibraryItemRequest,
  CreateTaskRequest,
  LibraryItem,
  ReviewActionMapData,
  ReviewActionMapRequest,
  Task,
  UpdateActionMapRequest,
  UpdatePreferencesRequest,
  UpdateTaskRequest,
} from "@neuroease/contracts";
import { apiFetch, setStoredAccessToken } from "./client";

export interface AuthSessionData {
  user: { id: string; email?: string };
  accessToken: string;
  refreshToken?: string;
}

export const authApi = {
  async signup(email: string, password: string, displayName?: string): Promise<AuthSessionData> {
    const data = await apiFetch<AuthSessionData>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, displayName }),
      token: null,
    });
    setStoredAccessToken(data.accessToken);
    return data;
  },

  async login(email: string, password: string): Promise<AuthSessionData> {
    const data = await apiFetch<AuthSessionData>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      token: null,
    });
    setStoredAccessToken(data.accessToken);
    return data;
  },

  me(): Promise<{ user: { id: string; email?: string } }> {
    return apiFetch("/api/auth/me");
  },

  async logout(): Promise<void> {
    try {
      await apiFetch("/api/auth/logout", { method: "POST", token: null });
    } catch {
      // Ignore network errors on logout
    } finally {
      setStoredAccessToken(null);
    }
  },
};

export const actionMapsApi = {
  list(): Promise<ActionMap[]> {
    return apiFetch("/api/v1/actionmaps");
  },
  getById(id: string): Promise<ActionMapWithRequirements> {
    return apiFetch(`/api/v1/actionmaps/${id}`);
  },
  create(selectedText: string, title?: string, courseId?: string | null): Promise<ActionMapWithRequirements> {
    return apiFetch("/api/v1/actionmaps", {
      method: "POST",
      body: JSON.stringify({ selectedText, title, courseId }),
    });
  },
  update(id: string, input: UpdateActionMapRequest): Promise<ActionMapWithRequirements> {
    return apiFetch(`/api/v1/actionmaps/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  review(id: string, input: ReviewActionMapRequest): Promise<ReviewActionMapData> {
    return apiFetch(`/api/v1/actionmaps/${id}/review`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};

export const tasksApi = {
  list(): Promise<Task[]> {
    return apiFetch("/api/tasks");
  },
  create(input: CreateTaskRequest): Promise<Task> {
    return apiFetch("/api/tasks", { method: "POST", body: JSON.stringify(input) });
  },
  update(id: string, input: UpdateTaskRequest): Promise<Task> {
    return apiFetch(`/api/tasks/${id}`, { method: "PATCH", body: JSON.stringify(input) });
  },
};

export const libraryApi = {
  list(): Promise<LibraryItem[]> {
    return apiFetch("/api/v1/library/items");
  },
  create(input: CreateLibraryItemRequest): Promise<LibraryItem> {
    return apiFetch("/api/v1/library/items", { method: "POST", body: JSON.stringify(input) });
  },
  remove(id: string): Promise<{ deletedId: string }> {
    return apiFetch(`/api/v1/library/items/${id}`, { method: "DELETE" });
  },
};

export const preferencesApi = {
  get(): Promise<AccessibilityPreferences> {
    return apiFetch("/api/preferences");
  },
  update(input: UpdatePreferencesRequest): Promise<AccessibilityPreferences> {
    return apiFetch("/api/preferences", { method: "PUT", body: JSON.stringify(input) });
  },
};

export const coursesApi = {
  list(): Promise<Course[]> {
    return apiFetch("/api/courses");
  },
  create(input: CreateCourseRequest): Promise<Course> {
    return apiFetch("/api/courses", { method: "POST", body: JSON.stringify(input) });
  },
};
