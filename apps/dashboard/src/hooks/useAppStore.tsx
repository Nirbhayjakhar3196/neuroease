import React, { createContext, useContext, useEffect, useState } from "react";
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
  INITIAL_ACTIONMAPS,
  INITIAL_COURSES,
  INITIAL_LIBRARY,
  INITIAL_TASKS,
  type UserPreferences,
} from "../services/mockData";


interface StudentProfile {
  name: string;
  email: string;
  signedIn: boolean;
  explicitlySignedIn?: boolean;
}

interface AppStoreContextValue {
  user: StudentProfile;
  authReady: boolean;
  signIn: (name?: string, email?: string) => void;
  signOut: () => void;

  courses: Course[];
  addCourse: (title: string, description?: string) => void;
  renameCourse: (id: string, title: string) => void;

  actionMaps: ActionMapWithRequirements[];
  createActionMapFromBrief: (
    title: string,
    originalText: string,
    courseId?: string | null
  ) => ActionMapWithRequirements;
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
      requirementType: hasRelativeDate ? "deadline" : "deliverable",
      deadline: null,
      quantity: null,
      unit: null,
      condition: null,
      ambiguity: hasRelativeDate
        ? {
          isAmbiguous: true,
          reason: "Date wording looks relative; please confirm the exact deadline.",
        }
        : null,
      reviewStatus: "pending_review",
      createdAt: now,
      updatedAt: now,
    };
  });
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const saved = loadSavedState();

  const [user, setUser] = useState<StudentProfile>(() => {
    const u = saved?.user;
    if (u && u.signedIn === true && u.explicitlySignedIn === true) {
      return u;
    }
    return {
      name: u?.name ?? "Payal",
      email: u?.email ?? "payal@university.edu",
      signedIn: false,
      explicitlySignedIn: false,
    };
  });
  const [authReady] = useState(true);
  const [courses, setCourses] = useState<Course[]>(saved?.courses ?? INITIAL_COURSES);
  const [actionMaps, setActionMaps] = useState<ActionMapWithRequirements[]>(
    saved?.actionMaps ?? INITIAL_ACTIONMAPS
  );
  const [tasks, setTasks] = useState<Task[]>(saved?.tasks ?? INITIAL_TASKS);
  const [library, setLibrary] = useState<LibraryItem[]>(saved?.library ?? INITIAL_LIBRARY);
  const [favouriteIds, setFavouriteIds] = useState<string[]>(saved?.favouriteIds ?? []);
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const merged = { ...DEFAULT_PREFERENCES, ...(saved?.preferences ?? {}) };
    return { ...merged, theme: normaliseTheme(merged.theme) };
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  function signIn(name = "Payal", email = "payal@university.edu") {
    setUser({
      name: name.trim() || "Payal",
      email,
      signedIn: true,
      explicitlySignedIn: true,
    });
    showToast("Signed in to your workspace.");
  }

  function signOut() {
    setUser((prev) => ({ ...prev, signedIn: false, explicitlySignedIn: false }));
    showToast("Signed out.");
  }

  function addCourse(title: string, description = "") {
    const now = new Date().toISOString();
    const next: Course = {
      id: makeId(),
      userId: INITIAL_COURSES[0].userId,
      title: title.trim(),
      description: description.trim() || null,
      createdAt: now,
      updatedAt: now,
    };
    setCourses((prev) => [next, ...prev]);
    showToast(`Course "${next.title}" added.`);
  }

  function renameCourse(id: string, title: string) {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: title.trim(), updatedAt: new Date().toISOString() } : c))
    );
    showToast("Course name updated.");
  }

  function createActionMapFromBrief(
    title: string,
    originalText: string,
    courseId: string | null = null
  ): ActionMapWithRequirements {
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
    showToast("Requirements extracted. Please review each one.");
    return newMap;
  }

  function renameActionMap(id: string, title: string) {
    setActionMaps((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, title: title.trim(), updatedAt: new Date().toISOString() } : m
      )
    );
    showToast("ActionMap renamed.");
  }

  function archiveActionMap(id: string) {
    setActionMaps((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: "archived", updatedAt: new Date().toISOString() } : m
      )
    );
    showToast("ActionMap archived.");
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
  }

  function addTask(
    actionmapId: string,
    title: string,
    requirementId: string | null = null,
    dueDate: string | null = null
  ) {
    const now = new Date().toISOString();
    const map = actionMaps.find((m) => m.id === actionmapId);
    const next: Task = {
      id: makeId(),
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
  }

  function editTask(taskId: string, title: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, title: title.trim(), updatedAt: new Date().toISOString() } : t
      )
    );
    showToast("Task updated.");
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
    const next: LibraryItem = {
      id: makeId(),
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
  }

  function updatePreferences(patch: Partial<UserPreferences>) {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }

  function resetPreferences() {
    setPreferences(DEFAULT_PREFERENCES);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    showToast("Preferences restored to defaults.");
  }

  return (
    <AppStoreContext.Provider
      value={{
        user,
        authReady,
        signIn,
        signOut,
        courses,
        addCourse,
        renameCourse,
        actionMaps,
        createActionMapFromBrief,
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

