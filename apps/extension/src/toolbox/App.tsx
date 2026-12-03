import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { browser } from 'wxt/browser';
import type { ActionMapExtractionResult } from '@neuroease/contracts';
import {
  applyMathAccessibility,
  resetMathAccessibility,
} from '../reading/mathAccessibility';
import {
  applyReadingPreferences,
  resetReadingPreferences,
  type ReadingPreferences,
} from '../reading/readingEngine';
import {
  detectPdfDocument,
  extractTextFromPdfLayers,
  type PdfDocumentInfo,
} from '../services/pdfService';
import {
  moveReadingRuler,
  setRulerHeight,
  setRulerOpacity,
  startReadingRuler,
  stopReadingRuler,
  type RulerState,
} from '../reading/readingRuler';
import {
  startSelectionTracking,
  type PageSelection,
} from '../selection/selectionManager';
import SelectionToolbar, { type SelectionAiAction } from '../selection/SelectionToolbar';
import TextActionResult, { type TextActionState } from '../selection/TextActionResult';
import { createRequestId } from '../messaging/extensionClient';
import type { AuthStatusPayload } from '../messaging/contracts';
import { extractActionMap } from '../services/actionMapService';
import { getAuthStatus } from '../services/authService';
import { requestUnderstandAction } from '../services/explainService';
import { saveToLibrary } from '../services/libraryService';
import {
  fetchAccountPreferences,
  fromBackendPreferences,
  syncAccountPreferences,
} from '../services/preferencesSyncService';
import {
  pauseSpeech,
  resumeSpeech,
  setSpeechRate as setSpeechRateInEngine,
  speakText,
  stopSpeech,
} from '../services/speechService';
import {
  DEFAULT_API_BASE_URL,
  DEFAULT_FEATURE_PREFERENCES,
  DEFAULT_READING_PREFERENCES,
  DEFAULT_RULER_SETTINGS,
  getFeaturePreferences,
  getReadingSettings,
  getRulerSettings,
  getToolbarPinned,
  saveFeaturePreferences,
  saveReadingSettings,
  saveRulerSettings,
  saveToolbarPinned,
  type ExtensionFeaturePreferences,
} from '../services/storageService';
import {
  ActionMapIcon,
  ChevronRightIcon,
  ExplainIcon,
  LibraryIcon,
  LogoIcon,
  PinIcon,
  PdfIcon,
  ReadPrefsIcon,
  RulerIcon,
  SettingsIcon,
  SpeechIcon,
  VocabIcon,
} from './components/Icons';
import SpeechPlayer, { type SpeechState } from './components/SpeechPlayer';
import ActionMapPanel, { type ActionMapSessionState } from './features/ActionMapPanel';
import LibraryPanel from './features/LibraryPanel';
import Read from './features/Read';
import RulerPanel from './features/RulerPanel';
import SettingsPanel from './features/SettingsPanel';
import SpeechPanel from './features/SpeechPanel';
import UnderstandPanel from './features/UnderstandPanel';
import { TOOLBOX_STYLES } from './styles';

const PdfReaderPanel = lazy(() => import('./features/PdfReaderPanel'));

type ToolId =
  | 'read'
  | 'ruler'
  | 'speech'
  | 'explain'
  | 'vocabulary'
  | 'actionmap'
  | 'library'
  | 'pdf-reader'
  | 'settings';

type AppProps = {
  host: HTMLElement;
  initialTool?: ToolId;
  standaloneReader?: boolean;
};

const PRIMARY_TOOLS: Array<{
  id: ToolId;
  label: string;
  title: string;
  Icon: typeof ReadPrefsIcon;
}> = [
  { id: 'read', label: 'Reading Prefs', title: 'Reading preferences', Icon: ReadPrefsIcon },
  { id: 'ruler', label: 'Reading Ruler', title: 'Reading ruler', Icon: RulerIcon },
  { id: 'speech', label: 'Read Aloud', title: 'Read aloud controls', Icon: SpeechIcon },
  { id: 'explain', label: 'Explain', title: 'Explain selected text', Icon: ExplainIcon },
  { id: 'vocabulary', label: 'Vocabulary', title: 'Define difficult words', Icon: VocabIcon },
];

const SECONDARY_TOOLS: Array<{
  id: ToolId;
  label: string;
  title: string;
  Icon: typeof ActionMapIcon;
}> = [
  { id: 'actionmap', label: 'ActionMap', title: 'Extract assignment tasks', Icon: ActionMapIcon },
  { id: 'library', label: 'Library', title: 'Learning library', Icon: LibraryIcon },
  { id: 'pdf-reader', label: 'PDF Reader', title: 'Open a local PDF', Icon: PdfIcon },
  { id: 'settings', label: 'Settings', title: 'Account & backend settings', Icon: SettingsIcon },
];

const TOOL_TITLES: Record<ToolId, string> = {
  read: 'Reading Preferences',
  ruler: 'Reading Ruler',
  speech: 'Read Aloud',
  explain: 'Explain',
  vocabulary: 'Vocabulary',
  actionmap: 'ActionMap',
  library: 'Learning Library',
  'pdf-reader': 'PDF Reader',
  settings: 'Settings & Account',
};

export default function App({
  host,
  initialTool,
  standaloneReader = false,
}: AppProps) {
  const [activeTool, setActiveTool] = useState<ToolId | null>(initialTool ?? null);
  const [railHovered, setRailHovered] = useState(false);
  const [railFocused, setRailFocused] = useState(false);
  const [pinned, setPinned] = useState(false);

  const [readingEnabled, setReadingEnabled] = useState(false);
  const [readingPreferences, setReadingPreferences] =
    useState<ReadingPreferences>(DEFAULT_READING_PREFERENCES);
  const [featurePrefs, setFeaturePrefs] =
    useState<ExtensionFeaturePreferences>(DEFAULT_FEATURE_PREFERENCES);
  const [pdfInfo, setPdfInfo] = useState<PdfDocumentInfo>(() =>
    detectPdfDocument(document, window.location),
  );
  const [rulerState, setRulerState] = useState<RulerState>(DEFAULT_RULER_SETTINGS);

  const [pageSelection, setPageSelection] = useState<PageSelection | null>(null);
  const [pdfSelection, setPdfSelection] = useState<PageSelection | null>(null);
  const activeSelection = pdfSelection ?? pageSelection;
  const [textActionState, setTextActionState] = useState<TextActionState | null>(null);
  const [textActionRect, setTextActionRect] = useState<DOMRect | null>(null);

  const [speechState, setSpeechState] = useState<SpeechState>({ status: 'idle' });
  const [speechRate, setSpeechRate] = useState(1);

  const [authStatus, setAuthStatus] = useState<AuthStatusPayload>({
    authenticated: false,
    user: null,
    apiBaseUrl: DEFAULT_API_BASE_URL,
  });

  const [actionMapSession, setActionMapSession] = useState<ActionMapSessionState>({
    sourceText: '',
    extraction: null,
    saved: null,
    createdTasks: [],
  });

  const hydratedRef = useRef(false);
  const hoverCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefsSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRequestIdRef = useRef<string | null>(null);
  const textActionSelectionIdRef = useRef<string | null>(null);
  const pdfSelectionIdRef = useRef<string | null>(null);
  const railButtonRefs = useRef<Partial<Record<ToolId, HTMLButtonElement | null>>>({});

  // Hydrate persisted reading settings, ruler state, pin preference, and auth status.
  useEffect(() => {
    let mounted = true;

    async function hydrate(): Promise<void> {
      const [storedReading, storedRuler, storedPinned, storedFeatures, authRes] = await Promise.all([
        getReadingSettings(),
        getRulerSettings(),
        getToolbarPinned(),
        getFeaturePreferences(),
        getAuthStatus(),
      ]);

      if (!mounted) return;

      setReadingEnabled(storedReading.enabled);
      setReadingPreferences(storedReading.preferences);
      if (storedReading.enabled) {
        applyReadingPreferences(storedReading.preferences);
      }

      setFeaturePrefs(storedFeatures);
      if (storedFeatures.mathAccessibilityEnabled) {
        applyMathAccessibility();
      }

      setPdfInfo(detectPdfDocument(document, window.location));

      if (storedRuler.active) {
        const nextRuler = startReadingRuler(storedRuler, (updated) => {
          setRulerState(updated);
          void saveRulerSettings(updated);
        });
        setRulerState(nextRuler);
      } else {
        setRulerState(storedRuler);
      }

      setPinned(storedPinned);
      if (authRes.success) {
        setAuthStatus(authRes.data);
      }

      hydratedRef.current = true;
    }

    void hydrate();

    return () => {
      mounted = false;
    };
  }, []);

  // Persist and live-apply reading preferences whenever they change.
  useEffect(() => {
    if (!hydratedRef.current) return;

    if (readingEnabled) {
      applyReadingPreferences(readingPreferences);
    } else {
      resetReadingPreferences();
    }

    if (prefsSaveTimerRef.current) {
      clearTimeout(prefsSaveTimerRef.current);
    }

    prefsSaveTimerRef.current = setTimeout(() => {
      void saveReadingSettings({
        enabled: readingEnabled,
        preferences: readingPreferences,
      });
      if (authStatus.authenticated && readingEnabled) {
        void syncAccountPreferences(readingPreferences, rulerState.active);
      }
    }, 300);

    return () => {
      if (prefsSaveTimerRef.current) {
        clearTimeout(prefsSaveTimerRef.current);
      }
    };
  }, [authStatus.authenticated, readingEnabled, readingPreferences, rulerState.active]);

  // Track webpage text selections.
  useEffect(() => {
    return startSelectionTracking(host, (selection) => {
      setPageSelection(selection);
      if (!selection) return;

      if (
        textActionSelectionIdRef.current &&
        selection.id !== textActionSelectionIdRef.current
      ) {
        // User selected a different passage: clear stale result card and ignore in-flight old requests.
        latestRequestIdRef.current = null;
        textActionSelectionIdRef.current = null;
        setTextActionState(null);
        setTextActionRect(null);
      } else if (
        textActionSelectionIdRef.current &&
        selection.id === textActionSelectionIdRef.current
      ) {
        setTextActionRect((prev) => (prev ? selection.rect : prev));
      }
    });
  }, [host]);

  // Sync auth, API base URL, and toolbar/reading preferences across popup and open tabs.
  useEffect(() => {
    function handleStorageChange(
      changes: Record<string, { newValue?: unknown }>,
      areaName: string,
    ): void {
      if (areaName !== 'local') return;

      if ('neuroeaseAuthSession' in changes || 'neuroeaseApiBaseUrl' in changes) {
        void getAuthStatus().then((res) => {
          if (res.success) {
            setAuthStatus(res.data);
          }
        });
      }

      if ('neuroeaseToolbarPinned' in changes) {
        setPinned(Boolean(changes.neuroeaseToolbarPinned?.newValue));
      }

      if ('neuroeaseFeaturePreferences' in changes) {
        void getFeaturePreferences().then((next) => {
          setFeaturePrefs(next);
          if (next.mathAccessibilityEnabled) {
            applyMathAccessibility();
          } else {
            resetMathAccessibility();
          }
        });
      }
    }

    browser.storage.onChanged.addListener(handleStorageChange);
    return () => {
      browser.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  // Collapse unpinned drawer and expanded rail when clicking outside the extension host.
  useEffect(() => {
    function handleOutsidePointerDown(event: PointerEvent): void {
      if (pinned) return;
      if (event.composedPath().includes(host)) return;
      setRailHovered(false);
      setRailFocused(false);
      if (activeTool) {
        setActiveTool(null);
      }
    }

    document.addEventListener('pointerdown', handleOutsidePointerDown, true);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown, true);
    };
  }, [activeTool, host, pinned]);

  // Apply Mathematical Accessibility CSS whenever toggled.
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (featurePrefs.mathAccessibilityEnabled) {
      applyMathAccessibility();
    } else {
      resetMathAccessibility();
    }
    void saveFeaturePreferences(featurePrefs);
  }, [featurePrefs]);

  // Re-detect PDF text layer when opening tools (supports dynamically loaded PDF.js viewers).
  useEffect(() => {
    if (!activeTool) return;
    setPdfInfo(detectPdfDocument(document, window.location));
  }, [activeTool]);

  // Clean up reading engine, math styles, ruler, and speech when unmounting.
  useEffect(() => {
    return () => {
      if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
      if (prefsSaveTimerRef.current) clearTimeout(prefsSaveTimerRef.current);
      stopReadingRuler();
      stopSpeech();
      resetReadingPreferences();
      resetMathAccessibility();
    };
  }, []);

  function handleReadingPrefsChange(next: ReadingPreferences): void {
    setReadingEnabled(true);
    setReadingPreferences(next);
  }

  function handleResetReading(): void {
    setReadingEnabled(false);
    setReadingPreferences(DEFAULT_READING_PREFERENCES);
    resetReadingPreferences();
    void saveReadingSettings({
      enabled: false,
      preferences: DEFAULT_READING_PREFERENCES,
    });
  }

  async function handlePullAccountPreferences(): Promise<{ ok: boolean; message: string }> {
    const res = await fetchAccountPreferences();
    if (!res.success) {
      return { ok: false, message: res.error.message };
    }
    const mapped = fromBackendPreferences(res.data, readingPreferences);
    setReadingPreferences(mapped.preferences);
    void saveReadingSettings({
      enabled: readingEnabled,
      preferences: mapped.preferences,
    });
    return { ok: true, message: 'Reading preferences synced from your NeuroEase account.' };
  }

  function handleToggleRuler(): void {
    if (rulerState.active) {
      const next = stopReadingRuler();
      setRulerState(next);
      void saveRulerSettings(next);
      return;
    }

    const next = startReadingRuler(rulerState, (updated) => {
      setRulerState(updated);
      void saveRulerSettings(updated);
    });
    setRulerState(next);
    void saveRulerSettings(next);
  }

  function handleMoveRuler(deltaPx: number): void {
    const next = moveReadingRuler(deltaPx);
    setRulerState(next);
    void saveRulerSettings(next);
  }

  function handleChangeRulerHeight(height: number): void {
    const next = setRulerHeight(height);
    setRulerState(next);
    void saveRulerSettings(next);
  }

  function handleChangeRulerOpacity(opacity: number): void {
    const next = setRulerOpacity(opacity);
    setRulerState(next);
    void saveRulerSettings(next);
  }

  function handleReadAloud(text: string): void {
    speakText(
      text,
      {
        onStart: () => setSpeechState({ status: 'speaking', text }),
        onPause: () =>
          setSpeechState((prev) =>
            prev.status === 'speaking' ? { ...prev, status: 'paused' } : prev,
          ),
        onResume: () =>
          setSpeechState((prev) =>
            prev.status === 'paused' ? { ...prev, status: 'speaking' } : prev,
          ),
        onEnd: () => setSpeechState({ status: 'idle' }),
        onError: (message) => setSpeechState({ status: 'error', message }),
      },
      speechRate,
    );
  }

  function handleSelectionReadAloud(selection: PageSelection): void {
    if (selection.mathInfo?.isMath) {
      if (selection.mathInfo.hasAccessibleLabel && selection.mathInfo.accessibleSpeech) {
        handleReadAloud(selection.mathInfo.accessibleSpeech);
        return;
      }

      stopSpeech();
      setSpeechState({
        status: 'error',
        message:
          'This mathematical expression has no accessible spoken label on the page, so Read Aloud cannot reliably narrate it. Try Explain for a conceptual breakdown.',
      });
      return;
    }

    handleReadAloud(selection.text);
  }

  function handleToggleSyllables(): void {
    setFeaturePrefs((prev) => ({
      ...prev,
      syllableAssistanceEnabled: !prev.syllableAssistanceEnabled,
    }));
  }

  function handleToggleMath(): void {
    setFeaturePrefs((prev) => ({
      ...prev,
      mathAccessibilityEnabled: !prev.mathAccessibilityEnabled,
    }));
  }

  async function runAiAction(
    action: SelectionAiAction,
    selectedText: string,
    selectionId: string,
    rect: DOMRect | null,
  ): Promise<void> {
    const requestId = createRequestId(action);
    latestRequestIdRef.current = requestId;
    textActionSelectionIdRef.current = rect ? selectionId : null;
    setTextActionRect(rect);

    setTextActionState({
      status: 'loading',
      action,
      selectedText,
      requestId,
    });

    if (action === 'actionmap') {
      const res = await extractActionMap({
        selectedText,
        selectionId,
        requestId,
      });

      if (latestRequestIdRef.current !== requestId) return;

      if (!res.success) {
        setTextActionState({
          status: 'error',
          action,
          selectedText,
          requestId,
          message: res.error.message,
        });
        return;
      }

      setActionMapSession({
        sourceText: selectedText,
        extraction: res.data,
        saved: null,
        createdTasks: [],
      });

      setTextActionState({
        status: 'success',
        action,
        selectedText,
        requestId,
        payload: { action: 'actionmap', data: res.data },
      });
      return;
    }

    const res = await requestUnderstandAction({
      action,
      selectedText,
      selectionId,
      requestId,
    });

    if (latestRequestIdRef.current !== requestId) return;

    if (!res.success) {
      setTextActionState({
        status: 'error',
        action,
        selectedText,
        requestId,
        message: res.error.message,
      });
      return;
    }

    if (action === 'explain' && 'explanation' in res.data) {
      setTextActionState({
        status: 'success',
        action,
        selectedText,
        requestId,
        payload: { action: 'explain', data: res.data },
      });
      return;
    }

    if (action === 'vocabulary' && 'words' in res.data) {
      setTextActionState({
        status: 'success',
        action,
        selectedText,
        requestId,
        payload: { action: 'vocabulary', data: res.data },
      });
    }
  }

  function handleSelectionToolbarAction(
    action: SelectionAiAction,
    selection: PageSelection,
  ): void {
    const textToSubmit =
      action === 'explain' &&
      selection.mathInfo?.isMath &&
      selection.mathInfo.isPureMathSelection &&
      selection.mathInfo.rawNotation
        ? selection.mathInfo.rawNotation
        : selection.text;
    void runAiAction(action, textToSubmit, selection.id, selection.rect);
  }

  function handleCloseResultCard(): void {
    latestRequestIdRef.current = null;
    textActionSelectionIdRef.current = null;
    setTextActionState(null);
    setTextActionRect(null);
  }

  const handlePdfSelectionChange = useCallback((selection: PageSelection | null) => {
    const previousSelectionId = pdfSelectionIdRef.current;
    if (
      previousSelectionId &&
      selection?.id !== previousSelectionId &&
      textActionSelectionIdRef.current === previousSelectionId
    ) {
      latestRequestIdRef.current = null;
      textActionSelectionIdRef.current = null;
      setTextActionState(null);
      setTextActionRect(null);
    }

    pdfSelectionIdRef.current = selection?.id ?? null;
    setPdfSelection(selection);
  }, []);

  async function handleSaveToLibrary(input: {
    itemType: 'explanation' | 'vocabulary';
    title: string;
    originalContent: string;
    processedContent: string;
  }): Promise<{ ok: boolean; message: string }> {
    const res = await saveToLibrary(input);
    if (!res.success) {
      return { ok: false, message: res.error.message };
    }
    return { ok: true, message: 'Saved to your Learning Library.' };
  }

  function handleOpenActionMapDrawer(
    extraction: ActionMapExtractionResult,
    selectedText: string,
  ): void {
    setActionMapSession({
      sourceText: selectedText,
      extraction,
      saved: null,
      createdTasks: [],
    });
    setActiveTool('actionmap');
    handleCloseResultCard();
  }

  function handleToggleTool(tool: ToolId): void {
    setActiveTool((current) => (current === tool ? null : tool));
  }

  function handleTogglePin(): void {
    setPinned((prev) => {
      const next = !prev;
      void saveToolbarPinned(next);
      return next;
    });
  }

  function handleRailPointerEnter(event: React.PointerEvent<HTMLElement>): void {
    if (event.pointerType !== 'mouse') return;
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setRailHovered(true);
  }

  function handleRailPointerLeave(event: React.PointerEvent<HTMLElement>): void {
    if (event.pointerType !== 'mouse') return;
    if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
    hoverCloseTimerRef.current = setTimeout(() => {
      setRailHovered(false);
    }, 240);
  }

  function closeDrawer(restoreFocusTo?: ToolId | null): void {
    setActiveTool(null);
    if (restoreFocusTo) {
      requestAnimationFrame(() => {
        railButtonRefs.current[restoreFocusTo]?.focus();
      });
    }
  }

  const showLabels = railHovered || railFocused || pinned;
  const visibleSecondaryTools = standaloneReader
    ? SECONDARY_TOOLS
    : SECONDARY_TOOLS.filter(({ id }) => id !== 'pdf-reader');

  return (
    <>
      <style>{TOOLBOX_STYLES}</style>

      <div className={standaloneReader ? 'ne-root ne-root-standalone' : 'ne-root'}>
        {/* Docked Right-Edge Vertical Side Toolbar */}
        <aside
          className="ne-dock"
          aria-label="NeuroEase accessibility toolbar"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && activeTool) {
              event.stopPropagation();
              closeDrawer(activeTool);
            }
          }}
        >
          <nav
            className={`ne-rail ${showLabels ? 'is-labels-open' : ''}`}
            aria-label="NeuroEase tools"
            onPointerEnter={handleRailPointerEnter}
            onPointerLeave={handleRailPointerLeave}
            onFocus={() => setRailFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setRailFocused(false);
              }
            }}
          >
            <div>
              <div className="ne-rail-brand">
                <span className="ne-rail-brand-left">
                  <span className="ne-rail-brand-mark" aria-hidden="true">
                    <LogoIcon width={24} height={24} />
                  </span>
                  <span className="ne-rail-brand-text">NeuroEase</span>
                </span>
                <button
                  type="button"
                  className={`ne-icon-btn ne-rail-pin-btn ${pinned ? 'is-pinned' : ''}`}
                  onClick={handleTogglePin}
                  aria-pressed={pinned}
                  aria-label={pinned ? 'Unpin toolbar' : 'Pin toolbar open'}
                  title={pinned ? 'Pinned open (click to unpin)' : 'Pin toolbar open'}
                >
                  <PinIcon width={13} height={13} />
                </button>
              </div>

              <div className="ne-rail-group" role="group" aria-label="Primary tools">
                {PRIMARY_TOOLS.map(({ id, label, title, Icon }) => {
                  const isActive = activeTool === id;
                  const hasActiveFeature =
                    (id === 'read' &&
                      (readingEnabled || featurePrefs.mathAccessibilityEnabled)) ||
                    (id === 'ruler' && rulerState.active) ||
                    (id === 'speech' &&
                      (speechState.status === 'speaking' || speechState.status === 'paused'));

                  return (
                    <button
                      key={id}
                      ref={(el) => {
                        railButtonRefs.current[id] = el;
                      }}
                      type="button"
                      className={`ne-rail-btn ${isActive ? 'is-active' : ''}`}
                      aria-label={title}
                      aria-expanded={isActive}
                      title={title}
                      onClick={() => handleToggleTool(id)}
                    >
                      <Icon />
                      {hasActiveFeature && <span className="ne-active-dot" aria-hidden="true" />}
                      <span className="ne-rail-label">{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="ne-rail-divider" role="separator" />

              <div className="ne-rail-group" role="group" aria-label="Secondary tools">
                {visibleSecondaryTools.map(({ id, label, title, Icon }) => {
                  const isActive = activeTool === id;
                  return (
                    <button
                      key={id}
                      ref={(el) => {
                        railButtonRefs.current[id] = el;
                      }}
                      type="button"
                      className={`ne-rail-btn ${isActive ? 'is-active' : ''}`}
                      aria-label={title}
                      aria-expanded={isActive}
                      title={title}
                      onClick={() => handleToggleTool(id)}
                    >
                      <Icon />
                      <span className="ne-rail-label">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>

          {activeTool && (
            <section
              className="ne-drawer"
              role="region"
              aria-label={TOOL_TITLES[activeTool]}
            >
              <header className="ne-drawer-header">
                <span className="ne-drawer-header-title">{TOOL_TITLES[activeTool]}</span>
                <div className="ne-drawer-header-actions">
                  <button
                    type="button"
                    className={`ne-icon-btn ${pinned ? 'is-pinned' : ''}`}
                    onClick={handleTogglePin}
                    aria-pressed={pinned}
                    aria-label={pinned ? 'Unpin toolbar drawer' : 'Pin toolbar drawer open'}
                    title={pinned ? 'Pinned open (click to unpin)' : 'Pin open'}
                  >
                    <PinIcon />
                  </button>
                  <button
                    type="button"
                    className="ne-icon-btn"
                    onClick={() => closeDrawer(activeTool)}
                    aria-label="Collapse panel"
                    title="Collapse"
                  >
                    <ChevronRightIcon />
                  </button>
                </div>
              </header>

              <div className="ne-drawer-body">
                {activeTool === 'read' && (
                  <Read
                    enabled={readingEnabled}
                    preferences={readingPreferences}
                    mathEnabled={featurePrefs.mathAccessibilityEnabled}
                    pdfInfo={pdfInfo}
                    onChange={handleReadingPrefsChange}
                    onToggleEnabled={() => setReadingEnabled((prev) => !prev)}
                    onToggleMath={handleToggleMath}
                    onReset={handleResetReading}
                  />
                )}

                {activeTool === 'ruler' && (
                  <RulerPanel
                    state={rulerState}
                    onToggle={handleToggleRuler}
                    onMove={handleMoveRuler}
                    onChangeHeight={handleChangeRulerHeight}
                    onChangeOpacity={handleChangeRulerOpacity}
                  />
                )}

                {activeTool === 'speech' && (
                  <SpeechPanel
                    state={speechState}
                    rate={speechRate}
                    currentSelectionText={activeSelection?.text ?? null}
                    pdfInfo={pdfInfo}
                    onExtractVisiblePdfText={() => extractTextFromPdfLayers(document)}
                    onReadText={handleReadAloud}
                    onPause={pauseSpeech}
                    onResume={resumeSpeech}
                    onStop={() => {
                      stopSpeech();
                      setSpeechState({ status: 'idle' });
                    }}
                    onDismissError={() => setSpeechState({ status: 'idle' })}
                    onChangeRate={(rate) => {
                      setSpeechRate(rate);
                      setSpeechRateInEngine(rate);
                    }}
                  />
                )}

                {(activeTool === 'explain' || activeTool === 'vocabulary') && (
                  <UnderstandPanel
                    mode={activeTool}
                    currentSelectionText={activeSelection?.text ?? null}
                    lastResult={textActionState}
                    authenticated={authStatus.authenticated}
                    syllableEnabled={featurePrefs.syllableAssistanceEnabled}
                    pdfInfo={pdfInfo}
                    onToggleSyllables={handleToggleSyllables}
                    onExtractVisiblePdfText={() => extractTextFromPdfLayers(document)}
                    onRunAction={(mode, text) => {
                      void runAiAction(
                        mode,
                        text,
                        activeSelection?.id ?? createRequestId('manual'),
                        null,
                      );
                    }}
                    onReadAloud={handleReadAloud}
                    onSaveToLibrary={handleSaveToLibrary}
                  />
                )}

                {activeTool === 'actionmap' && (
                  <ActionMapPanel
                    authenticated={authStatus.authenticated}
                    currentSelectionText={activeSelection?.text ?? null}
                    session={actionMapSession}
                    onUpdateSession={setActionMapSession}
                    onOpenSettings={() => setActiveTool('settings')}
                  />
                )}

                {activeTool === 'library' && (
                  <LibraryPanel
                    authenticated={authStatus.authenticated}
                    onOpenSettings={() => setActiveTool('settings')}
                  />
                )}

                {activeTool === 'settings' && (
                  <SettingsPanel
                    authStatus={authStatus}
                    onAuthChange={setAuthStatus}
                    onSyncPreferencesFromAccount={handlePullAccountPreferences}
                  />
                )}

                {activeTool === 'pdf-reader' && (
                  <Suspense
                    fallback={
                      <div className="ne-hint-box" role="status">
                        Loading the local PDF reader...
                      </div>
                    }
                  >
                    <PdfReaderPanel onSelectionChange={handlePdfSelectionChange} />
                  </Suspense>
                )}
              </div>
            </section>
          )}
        </aside>

        {/* Contextual Selection Toolbar (hidden while floating result card is open to avoid overlap) */}
        {activeSelection && !(textActionState && textActionRect) && (
          <SelectionToolbar
            selection={activeSelection}
            onAction={handleSelectionToolbarAction}
            onReadAloud={handleSelectionReadAloud}
            onDismiss={() => {
              setPageSelection(null);
              setPdfSelection(null);
            }}
          />
        )}

        {/* Contextual AI Result Card */}
        {textActionState && textActionRect && (
          <TextActionResult
            state={textActionState}
            rect={textActionRect}
            authenticated={authStatus.authenticated}
            syllableEnabled={featurePrefs.syllableAssistanceEnabled}
            onToggleSyllables={handleToggleSyllables}
            onClose={handleCloseResultCard}
            onRetry={() => {
              if (!textActionState) return;
              void runAiAction(
                textActionState.action,
                textActionState.selectedText,
                activeSelection?.id ?? createRequestId('retry'),
                textActionRect,
              );
            }}
            onReadAloud={handleReadAloud}
            onSaveToLibrary={handleSaveToLibrary}
            onOpenActionMapDrawer={handleOpenActionMapDrawer}
          />
        )}

        {/* Compact Floating Speech Player */}
        <SpeechPlayer
          state={speechState}
          rate={speechRate}
          onPause={pauseSpeech}
          onResume={resumeSpeech}
          onStop={() => {
            stopSpeech();
            setSpeechState({ status: 'idle' });
          }}
          onDismissError={() => setSpeechState({ status: 'idle' })}
          onChangeRate={(rate) => {
            setSpeechRate(rate);
            setSpeechRateInEngine(rate);
          }}
        />
      </div>
    </>
  );
}
