import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import type {
  ActionMapRequirement,
  ActionMapWithRequirements,
  Course,
  LibraryItem,
  LibraryItemType,
  RequirementReviewStatus,
  Task,
} from "@neuroease/contracts";
import {
  DEFAULT_PREFERENCES,
  normaliseTheme,
  INITIAL_COURSES,
  type UserPreferences,
} from "../services/mockData";
import {
  actionMapsApi,
  authApi,
  coursesApi,
  libraryApi,
  preferencesApi,
  tasksApi,
} from "../services/api";
import {
  ApiClientError,
  getStoredAccessToken,
  setOnSessionExpired,
  setStoredAccessToken,
} from "../services/api/client";


interface StudentProfile {
  name: string;
  email: string;
  signedIn: boolean;
  explicitlySignedIn?: boolean;
}

interface AppStoreContextValue {
  user: StudentProfile;
  updateDisplayName: (name: string) => void;
  authReady: boolean;
  signInWithBackend: (email: string, password: string) => Promise<void>;
  signUpWithBackend: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;

  courses: Course[];
  addCourse: (title: string, description?: string) => void;
  renameCourse: (id: string, title: string) => void;

  actionMaps: ActionMapWithRequirements[];
  createActionMapFromBrief: (
    title: string,
    originalText: string,
    courseId?: string | null
  ) => Promise<ActionMapWithRequirements>;
  acceptAllAndGenerateTasks: (actionmapId: string) => Promise<void>;
  renameActionMap: (id: string, title: string) => void;
  archiveActionMap: (id: string) => void;
  reviewRequirement: (
    actionmapId: string,
    reqId: string,
    reviewStatus: RequirementReviewStatus,
    newDescription?: string
  ) => void;

  tasks: Task[];
  addTask: (actionmapId: string, title: string, requirementId?: string | null, dueDate?: string | null) => void;
  toggleTask: (taskId: string) => void;
  editTask: (taskId: string, title: string) => void;
  deleteTask: (taskId: string) => void;

  library: LibraryItem[];
  favouriteIds: string[];
  addLibraryItem: (input: {
    itemType: LibraryItemType;
    title: string;
    originalContent: string;
    processedContent?: string | null;
    sourceUrl?: string | null;
  }) => void;
  updateLibraryNote: (id: string, processedContent: string) => void;
  toggleFavouriteLibraryItem: (id: string) => void;
  deleteLibraryItem: (id: string) => void;

  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  syncPreferencesToBackend: () => Promise<boolean>;
  resetPreferences: () => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

const STORAGE_KEY = "neuroease-dashboard-v1";

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "00000000-0000-4000-8000-" + String(Date.now()).padStart(12, "0");
}

// Turns pasted assignment text into reviewable requirement items while keeping exact quotes intact.
function extractRequirementsFromBrief(
  actionmapId: string,
  brief: string
): ActionMapRequirement[] {
  const now = new Date().toISOString();
  const sentences = brief
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);

  const list = sentences.length > 0 ? sentences : [brief.trim()];

  return list.slice(0, 8).map((sentence) => {
    const lower = sentence.toLowerCase();
    const hasRelativeDate =
      lower.includes("next week") ||
      lower.includes("next friday") ||
      lower.includes("soon") ||
      lower.includes("tbd");

    return {
      id: makeId(),
      actionmapId,
      description: sentence.replace(/\.$/, ""),
      sourceQuote: sentence,
      type: hasRelativeDate ? "deadline" : "deliverable",
      mandatory: true,
      deadline: null,
      quantity: null,
      unit: null,
      condition: null,
      dependencies: [],
      ambiguity: hasRelativeDate
        ? {
          isAmbiguous: true,
          reason: "Date wording looks relative; please confirm the exact deadline.",
        }
        : null,
      confidence: 1,
      reviewStatus: "pending_review",
      createdAt: now,
      updatedAt: now,
    };
  });
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const saved = loadSavedState();

  const initialAuthenticated = Boolean(getStoredAccessToken() && saved?.user?.signedIn);
  const [user, setUser] = useState<StudentProfile>(() => {
    if (initialAuthenticated && saved?.user) {
      return { ...saved.user, signedIn: true };
    }
    return {
      name: "",
      email: "",
      signedIn: false,
      explicitlySignedIn: false,
    };
  });
  const [courses, setCourses] = useState<Course[]>(initialAuthenticated ? (saved?.courses ?? []) : []);
  const [authReady] = useState(true);
  const [actionMaps, setActionMaps] = useState<ActionMapWithRequirements[]>(
    initialAuthenticated ? (saved?.actionMaps ?? []) : []
  );
  const [tasks, setTasks] = useState<Task[]>(initialAuthenticated ? (saved?.tasks ?? []) : []);
  const [library, setLibrary] = useState<LibraryItem[]>(initialAuthenticated ? (saved?.library ?? []) : []);
  const [favouriteIds, setFavouriteIds] = useState<string[]>(
    initialAuthenticated ? (saved?.favouriteIds ?? []) : []
  );
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const merged = { ...DEFAULT_PREFERENCES, ...(saved?.preferences ?? {}) };
    return { ...merged, theme: normaliseTheme(merged.theme) };
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const authEpochRef = useRef(0);

  // Persist workspace data locally so refreshing the browser keeps changes.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          courses,
          actionMaps,
          tasks,
          library,
          favouriteIds,
          preferences,
        })
      );
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [user, courses, actionMaps, tasks, library, favouriteIds, preferences]);

  // Apply global theme, text scaling, focus mode, and reduced motion to <html> / <body>.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove("text-large", "text-xl");
    if (preferences.interfaceTextSize === "large") html.classList.add("text-large");
    if (preferences.interfaceTextSize === "extra_large") html.classList.add("text-xl");

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved =
      preferences.theme === "system" ? (prefersDark ? "dark" : "clean") : preferences.theme;

    const body = document.body;
    body.classList.remove("theme-focus", "theme-clean", "theme-dark", "high-contrast");
    if (resolved === "high_contrast") body.classList.add("high-contrast");
    else body.classList.add(`theme-${resolved}`);

    body.classList.toggle("focus-mode", preferences.focusModeEnabled);
    body.classList.toggle("reduce-motion", preferences.reduceMotion);
  }, [preferences]);

  function showToast(msg: string) {
    setToastMessage(msg);
  }

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  function clearWorkspaceState() {
    authEpochRef.current += 1;
    setCourses([]);
    setActionMaps([]);
    setTasks([]);
    setLibrary([]);
    setFavouriteIds([]);
    setPreferences(DEFAULT_PREFERENCES);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  async function syncFromBackend(): Promise<boolean> {
    const tokenAtStart = getStoredAccessToken();
    const authEpoch = authEpochRef.current;
    if (!tokenAtStart) return false;
    try {
      const [meRes, remoteCourses, remoteMaps, remoteTasks, remoteLibrary, remotePrefs] =
        await Promise.all([
          authApi.me(),
          coursesApi.list(),
          actionMapsApi.list(),
          tasksApi.list(),
          libraryApi.list(),
          preferencesApi.get(),
        ]);

      const detailedMaps = await Promise.all(
        remoteMaps.map((m) => actionMapsApi.getById(m.id)),
      );

      if (
        authEpoch !== authEpochRef.current ||
        tokenAtStart !== getStoredAccessToken()
      ) {
        return false;
      }

      if (meRes.user.email) {
        const prefix = meRes.user.email.split("@")[0] || "Student";
        setUser((prev) => ({
          name: prev.name && prev.name !== "Payal" ? prev.name : prefix.charAt(0).toUpperCase() + prefix.slice(1),
          email: meRes.user.email ?? prev.email,
          signedIn: true,
          explicitlySignedIn: true,
        }));
      }

      setCourses(remoteCourses);
      setActionMaps(detailedMaps);
      setTasks(remoteTasks);
      setLibrary(remoteLibrary);
      setPreferences((prev) => ({
        ...prev,
        fontFamily: remotePrefs.fontFamily,
        fontSize: remotePrefs.fontSize,
        letterSpacing: remotePrefs.letterSpacing,
        wordSpacing: remotePrefs.wordSpacing,
        lineHeight: remotePrefs.lineHeight,
        textAlignment: remotePrefs.textAlignment,
        ...(remotePrefs.backgroundColour ? { readingBg: remotePrefs.backgroundColour } : {}),
        ...(remotePrefs.textColour ? { readingTextColor: remotePrefs.textColour } : {}),
        readingWidth:
          typeof remotePrefs.readingWidth === "number"
            ? remotePrefs.readingWidth <= 65
              ? "narrow"
              : remotePrefs.readingWidth <= 85
                ? "medium"
                : "wide"
            : prev.readingWidth,
        rulerEnabled: remotePrefs.rulerEnabled,
        focusModeEnabled: remotePrefs.focusModeEnabled,
      }));
      return true;
    } catch (error) {
      if (authEpoch !== authEpochRef.current) return false;
      if (!getStoredAccessToken()) {
        setUser({ name: "", email: "", signedIn: false, explicitlySignedIn: false });
        return false;
      }
      const message =
        error instanceof ApiClientError && error.status === 401
          ? "Your sign-in is saved, but the session could not be checked. Check your connection and try again."
          : "Could not sync your workspace. Your sign-in is saved; check your connection and try again.";
      showToast(message);
      return false;
    }
  }

  useEffect(() => {
    setOnSessionExpired(() => {
      clearWorkspaceState();
      setUser({ name: "", email: "", signedIn: false, explicitlySignedIn: false });
      showToast("Your session expired. Please sign in again.");
    });
    void syncFromBackend();
    return () => setOnSessionExpired(null);
  }, []);

  function updateDisplayName(name: string) {
    if (!user.signedIn) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    setUser((prev) => ({ ...prev, name: trimmed }));
    showToast("Display name updated.");
  }

  async function signInWithBackend(email: string, password: string) {
    const session = await authApi.login(email, password);
    clearWorkspaceState();
    const displayName = email.split("@")[0] || "Student";
    const formatted = displayName.charAt(0).toUpperCase() + displayName.slice(1);
    setUser({
      name: formatted,
      email: session.user.email ?? email,
      signedIn: true,
      explicitlySignedIn: true,
    });
    const synced = await syncFromBackend();
    showToast(
      synced
        ? "Signed in and synced with backend."
        : "Signed in, but your workspace could not sync. Check your connection and try again.",
    );
  }

  async function signUpWithBackend(name: string, email: string, password: string) {
    const session = await authApi.signup(email, password, name);
    clearWorkspaceState();
    setUser({
      name: name.trim() || "Student",
      email: session.user.email ?? email,
      signedIn: true,
      explicitlySignedIn: true,
    });
    const synced = await syncFromBackend();
    showToast(
      synced
        ? "Account created and workspace synced."
        : "Account created, but your workspace could not sync. Check your connection and try again.",
    );
  }

  function signOut() {
    void authApi.logout();
    setStoredAccessToken(null);
    clearWorkspaceState();
    setUser({ name: "", email: "", signedIn: false, explicitlySignedIn: false });
    showToast("Signed out.");
  }

  function addCourse(title: string, description = "") {
    const now = new Date().toISOString();
    const tempId = makeId();
    const next: Course = {
      id: tempId,
      userId: INITIAL_COURSES[0].userId,
      title: title.trim(),
      description: description.trim() || null,
      createdAt: now,
      updatedAt: now,
    };
    setCourses((prev) => [next, ...prev]);
    showToast(`Course "${next.title}" added.`);

    if (getStoredAccessToken()) {
      void coursesApi
        .create({ title: next.title, description: next.description })
        .then((saved) => {
          setCourses((prev) => prev.map((c) => (c.id === tempId ? saved : c)));
        })
        .catch(() => showToast("Could not sync course to backend."));
    }
  }

  function renameCourse(id: string, title: string) {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: title.trim(), updatedAt: new Date().toISOString() } : c))
    );
    showToast("Course name updated.");
  }

  async function createActionMapFromBrief(
    title: string,
    originalText: string,
    courseId: string | null = null
  ): Promise<ActionMapWithRequirements> {
    if (getStoredAccessToken()) {
      const savedMap = await actionMapsApi.create(
        originalText.trim(),
        title.trim() || undefined,
        courseId,
      );
      setActionMaps((prev) => [savedMap, ...prev]);
      showToast("Requirements extracted! Please review and confirm.");
      return savedMap;
    }

    const id = makeId();
    const now = new Date().toISOString();
    const newMap: ActionMapWithRequirements = {
      id,
      userId: INITIAL_COURSES[0].userId,
      courseId,
      title: title.trim() || "Untitled assignment",
      originalText: originalText.trim(),
      sourceUrl: null,
      status: "in_review",
      createdAt: now,
      updatedAt: now,
      requirements: extractRequirementsFromBrief(id, originalText),
    };
    setActionMaps((prev) => [newMap, ...prev]);
    showToast("Requirements extracted locally. Please review each one.");
    return newMap;
  }

  async function acceptAllAndGenerateTasks(actionmapId: string): Promise<void> {
    const target = actionMaps.find((m) => m.id === actionmapId);
    if (!target) return;

    const toAccept = target.requirements.filter((r) => r.reviewStatus !== "rejected");
    if (toAccept.length === 0) {
      showToast("No non-rejected requirements to convert into tasks.");
      return;
    }

    if (getStoredAccessToken()) {
      const result = await actionMapsApi.review(actionmapId, {
        generateTasks: true,
        requirements: toAccept.map((r) => ({
          id: r.id,
          reviewStatus: r.reviewStatus === "edited" ? "edited" : "accepted",
          description: r.description,
        })),
      });
      setActionMaps((prev) => prev.map((m) => (m.id === actionmapId ? result.actionmap : m)));
      if (result.createdTasks.length > 0) {
        setTasks((prev) => {
          const existingIds = new Set(prev.map((t) => t.id));
          const uniqueNew = result.createdTasks.filter((t) => !existingIds.has(t.id));
          return [...uniqueNew, ...prev];
        });
        showToast(`Created ${result.createdTasks.length} new tasks!`);
      } else {
        showToast("Requirements confirmed (tasks already exist).");
      }
      return;
    }

    const now = new Date().toISOString();
    setActionMaps((prev) =>
      prev.map((m) =>
        m.id === actionmapId
          ? {
              ...m,
              status: "confirmed",
              updatedAt: now,
              requirements: m.requirements.map((r) =>
                r.reviewStatus === "rejected" ? r : { ...r, reviewStatus: "accepted", updatedAt: now },
              ),
            }
          : m,
      ),
    );
    for (const req of toAccept) {
      const alreadyExists = tasks.some(
        (t) => t.actionmapId === actionmapId && t.requirementId === req.id,
      );
      if (!alreadyExists) {
        addTask(actionmapId, req.description, req.id);
      }
    }
    showToast("Confirmed requirements and synced tasks!");
  }

  function renameActionMap(id: string, title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    setActionMaps((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, title: trimmed, updatedAt: new Date().toISOString() } : m
      )
    );
    showToast("ActionMap renamed.");

    if (getStoredAccessToken()) {
      void actionMapsApi
        .update(id, { title: trimmed })
        .catch(() => showToast("Could not sync ActionMap rename to backend."));
    }
  }

  function archiveActionMap(id: string) {
    setActionMaps((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: "archived", updatedAt: new Date().toISOString() } : m
      )
    );
    showToast("ActionMap archived.");

    if (getStoredAccessToken()) {
      void actionMapsApi
        .update(id, { status: "archived" })
        .catch(() => showToast("Could not sync ActionMap archive to backend."));
    }
  }

  function reviewRequirement(
    actionmapId: string,
    reqId: string,
    reviewStatus: RequirementReviewStatus,
    newDescription?: string
  ) {
    const now = new Date().toISOString();
    setActionMaps((prev) =>
      prev.map((m) => {
        if (m.id !== actionmapId) return m;
        const updatedReqs = m.requirements.map((r) => {
          if (r.id !== reqId) return r;
          return {
            ...r,
            reviewStatus,
            // Notice: sourceQuote is NEVER modified when editing an interpretation.
            description: newDescription ? newDescription.trim() : r.description,
            updatedAt: now,
          };
        });
        const allReviewed = updatedReqs.every((r) => r.reviewStatus !== "pending_review");
        return {
          ...m,
          status: allReviewed ? "confirmed" : "in_review",
          updatedAt: now,
          requirements: updatedReqs,
        };
      })
    );

    const messages: Record<RequirementReviewStatus, string> = {
      accepted: "Requirement accepted.",
      edited: "Requirement updated. Original wording kept unchanged.",
      rejected: "Requirement marked as rejected.",
      flagged: "Requirement flagged for clarification.",
      pending_review: "Requirement marked for review.",
    };
    showToast(messages[reviewStatus]);

    if (getStoredAccessToken()) {
      void actionMapsApi
        .review(actionmapId, {
          generateTasks: false,
          requirements: [
            {
              id: reqId,
              reviewStatus,
              ...(newDescription ? { description: newDescription.trim() } : {}),
            },
          ],
        })
        .catch(() => showToast("Could not sync requirement review to backend."));
    }
  }

  function addTask(
    actionmapId: string,
    title: string,
    requirementId: string | null = null,
    dueDate: string | null = null
  ) {
    if (
      requirementId &&
      tasks.some((t) => t.actionmapId === actionmapId && t.requirementId === requirementId)
    ) {
      showToast("Task for this requirement already exists.");
      return;
    }
    const now = new Date().toISOString();
    const tempId = makeId();
    const map = actionMaps.find((m) => m.id === actionmapId);
    const next: Task = {
      id: tempId,
      userId: INITIAL_COURSES[0].userId,
      courseId: map?.courseId ?? null,
      actionmapId,
      requirementId,
      title: title.trim(),
      description: null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [...prev, next]);
    showToast("Task added to your checklist.");

    if (getStoredAccessToken()) {
      void tasksApi
        .create({
          title: next.title,
          courseId: next.courseId,
          actionmapId,
          requirementId,
          dueDate: next.dueDate,
        })
        .then((saved) => {
          setTasks((prev) => prev.map((t) => (t.id === tempId ? saved : t)));
        })
        .catch(() => showToast("Could not sync task to backend."));
    }
  }

  function toggleTask(taskId: string) {
    let nextCompleted = false;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        nextCompleted = t.status !== "completed";
        return {
          ...t,
          status: nextCompleted ? "completed" : "pending",
          updatedAt: new Date().toISOString(),
        };
      })
    );
    showToast(nextCompleted ? "Task marked complete." : "Task reopened.");

    if (getStoredAccessToken()) {
      void tasksApi
        .update(taskId, { status: nextCompleted ? "completed" : "pending" })
        .catch(() => showToast("Could not sync task status."));
    }
  }

  function editTask(taskId: string, title: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, title: title.trim(), updatedAt: new Date().toISOString() } : t
      )
    );
    showToast("Task updated.");

    if (getStoredAccessToken()) {
      void tasksApi
        .update(taskId, { title: title.trim() })
        .catch(() => showToast("Could not sync task update."));
    }
  }

  function deleteTask(taskId: string) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast("Task removed.");
  }

  function addLibraryItem(input: {
    itemType: LibraryItemType;
    title: string;
    originalContent: string;
    processedContent?: string | null;
    sourceUrl?: string | null;
  }) {
    const tempId = makeId();
    const next: LibraryItem = {
      id: tempId,
      userId: INITIAL_COURSES[0].userId,
      itemType: input.itemType,
      title: input.title.trim(),
      originalContent: input.originalContent.trim(),
      processedContent: input.processedContent?.trim() || null,
      sourceUrl: input.sourceUrl?.trim() || null,
      createdAt: new Date().toISOString(),
    };
    setLibrary((prev) => [next, ...prev]);
    showToast("Saved to your Learning Library.");

    if (getStoredAccessToken()) {
      void libraryApi
        .create({
          itemType: next.itemType,
          title: next.title,
          originalContent: next.originalContent,
          processedContent: next.processedContent,
          sourceUrl: next.sourceUrl,
        })
        .then((saved) => {
          setLibrary((prev) => prev.map((item) => (item.id === tempId ? saved : item)));
        })
        .catch(() => showToast("Could not sync library item to backend."));
    }
  }

  function updateLibraryNote(id: string, processedContent: string) {
    setLibrary((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, processedContent: processedContent.trim() || null } : item
      )
    );
    showToast("Personal note updated.");
  }

  function toggleFavouriteLibraryItem(id: string) {
    setFavouriteIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function deleteLibraryItem(id: string) {
    setLibrary((prev) => prev.filter((item) => item.id !== id));
    setFavouriteIds((prev) => prev.filter((x) => x !== id));
    showToast("Saved item removed.");

    if (getStoredAccessToken()) {
      void libraryApi.remove(id).catch(() => showToast("Could not delete item on backend."));
    }
  }

  function toBackendPrefsPayload(patch: Partial<UserPreferences>) {
    const widthMap = { narrow: 60, medium: 80, wide: 100 } as const;
    const isHex = (v: string | undefined) => typeof v === "string" && /^#[0-9A-Fa-f]{6}$/.test(v);

    return {
      ...(patch.fontFamily !== undefined ? { fontFamily: patch.fontFamily } : {}),
      ...(patch.fontSize !== undefined
        ? { fontSize: Math.min(32, Math.max(12, patch.fontSize)) }
        : {}),
      ...(patch.letterSpacing !== undefined
        ? { letterSpacing: Math.min(0.5, Math.max(0, patch.letterSpacing)) }
        : {}),
      ...(patch.wordSpacing !== undefined
        ? { wordSpacing: Math.min(1, Math.max(0, patch.wordSpacing)) }
        : {}),
      ...(patch.lineHeight !== undefined
        ? { lineHeight: Math.min(3, Math.max(1, patch.lineHeight)) }
        : {}),
      ...(patch.textAlignment !== undefined ? { textAlignment: patch.textAlignment } : {}),
      ...(isHex(patch.readingTextColor) ? { textColour: patch.readingTextColor } : {}),
      ...(isHex(patch.readingBg) ? { backgroundColour: patch.readingBg } : {}),
      ...(patch.readingWidth !== undefined ? { readingWidth: widthMap[patch.readingWidth] } : {}),
      ...(patch.rulerEnabled !== undefined ? { rulerEnabled: patch.rulerEnabled } : {}),
      ...(patch.focusModeEnabled !== undefined ? { focusModeEnabled: patch.focusModeEnabled } : {}),
    };
  }

  function updatePreferences(patch: Partial<UserPreferences>) {
    setPreferences((prev) => ({ ...prev, ...patch }));
    if (getStoredAccessToken()) {
      void preferencesApi.update(toBackendPrefsPayload(patch)).catch(() => {});
    }
  }

  async function syncPreferencesToBackend(): Promise<boolean> {
    if (!getStoredAccessToken()) {
      return false;
    }
    await preferencesApi.update(toBackendPrefsPayload(preferences));
    return true;
  }

  function resetPreferences() {
    setPreferences(DEFAULT_PREFERENCES);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (getStoredAccessToken()) {
      void preferencesApi.update(toBackendPrefsPayload(DEFAULT_PREFERENCES)).catch(() => {});
    }
    showToast("Preferences restored to defaults.");
  }

  return (
    <AppStoreContext.Provider
      value={{
        user,
        updateDisplayName,
        authReady,
        signInWithBackend,
        signUpWithBackend,
        signOut,
        courses,
        addCourse,
        renameCourse,
        actionMaps,
        createActionMapFromBrief,
        acceptAllAndGenerateTasks,
        renameActionMap,
        archiveActionMap,
        reviewRequirement,
        tasks,
        addTask,
        toggleTask,
        editTask,
        deleteTask,
        library,
        favouriteIds,
        addLibraryItem,
        updateLibraryNote,
        toggleFavouriteLibraryItem,
        deleteLibraryItem,
        preferences,
        updatePreferences,
        syncPreferencesToBackend,
        resetPreferences,
        toastMessage,
        showToast,
      }}
    >
      {children}
      {preferences.rulerEnabled && <div className="reading-ruler" aria-hidden="true" />}
      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppStoreProvider");
  return ctx;
}

