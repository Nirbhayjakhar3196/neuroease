
import { useEffect, useRef, useState } from 'react';
import { browser } from 'wxt/browser';
import type { PointerEvent as ReactPointerEvent , KeyboardEvent as ReactKeyboardEvent} from 'react';
import Read from './features/Read';
import SelectionToolbar from '../selection/SelectionToolbar';

import {
  applyReadingPreferences,
  resetReadingPreferences,
  type ReadingPreferences,
} from '../reading/readingEngine';

import {
  startReadingRuler,
  stopReadingRuler,
} from '../reading/readingRuler';

import {
  startSelectionTracking,
  type PageSelection,
} from '../selection/selectionManager';

import TextActionResult, {
  type TextActionState,
  type TextAction,
} from '../selection/TextActionResult';

import {
  explainText,
  simplifyText,
} from '../services/explainService';

import {
  speakText,
  pauseSpeech,
  resumeSpeech,
  stopSpeech,
  setSpeechRate as setSpeechRateInEngine,
} from '../services/speechService';

const destinations = [
  'Home',
  'Read',
  'Understand',
  'ActionMap',
  'Library',
] as const;

type Destination = (typeof destinations)[number];

type Position = {
  left: number;
  top: number;
};

type AppProps = {
  host: HTMLElement;
};

type SpeechState =
  | { status: 'idle' }
  | { status: 'speaking'; text: string }
  | { status: 'paused'; text: string }
  | { status: 'error'; message: string };

const STORAGE_KEY = 'neuroeasePosition';
const DEFAULT_READING_PREFERENCES: ReadingPreferences = {
  fontSize: 18,
  lineHeight: 1.6,
  letterSpacing: 0.3,
  fontFamily: 'Arial, sans-serif',
  backgroundColor: '#FFFFFF',
  textColor: '#222222',
};

export default function App({ host }: AppProps) {
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState<Destination>('Home');
  const [rulerActive, setRulerActive] = useState(false);
  const dragging = useRef(false);
  const [readingPreferences, setReadingPreferences] =
  useState<ReadingPreferences>(DEFAULT_READING_PREFERENCES);
  const [pageSelection, setPageSelection] =
  useState<PageSelection | null>(null);
  const [textActionState, setTextActionState] =
    useState<TextActionState | null>(null);
  const [textActionRect, setTextActionRect] =
    useState<DOMRect | null>(null);
  const [speechState, setSpeechState] =
  useState<SpeechState>({ status: 'idle' });
  const [speechRate, setSpeechRate] = useState(1);

  
async function handleSelectionAction(
  action: TextAction,
  selectedText: string,
) {
  const currentSelection = window.getSelection();

  if (!currentSelection || currentSelection.isCollapsed) {
    return;
  }

  const rect = currentSelection.getRangeAt(0).getBoundingClientRect();

  setTextActionRect(rect);

  setTextActionState({
    status: 'loading',
    action,
    selectedText,
  });

  try {
    let resultText: string;

    if (action === 'Explain') {
      const result = await explainText(selectedText);
      resultText = result.explanation;
    } else {
      const result = await simplifyText(selectedText);
      resultText = result.simplifiedText;
    }

    setTextActionState({
      status: 'success',
      action,
      selectedText,
      resultText,
    });
  } catch (error) {
    setTextActionState({
      status: 'error',
      action,
      selectedText,
      message:
        error instanceof Error
          ? error.message
          : `Unable to ${action.toLowerCase()} this text.`,
    });
  }
}

function handleReadAloud(selectedText: string) {
  setSpeechState({ status: 'idle' });

  speakText(
    selectedText,
    {
      onStart: () => {
        setSpeechState({
          status: 'speaking',
          text: selectedText,
        });
      },

      onEnd: () => {
        setSpeechState({ status: 'idle' });
      },

      onError: (message) => {
        setSpeechState({
          status: 'error',
          message,
        });
      },
    },
    speechRate,
  );
}

function handlePauseSpeech() {
  pauseSpeech();
  setSpeechState((previous) =>
    previous.status === 'speaking'
      ? { ...previous, status: 'paused' }
      : previous,
  );
}

function handleResumeSpeech() {
  resumeSpeech();
  setSpeechState((previous) =>
    previous.status === 'paused'
      ? { ...previous, status: 'speaking' }
      : previous,
  );
}

function handleStopSpeech() {
  stopSpeech();
  setSpeechState({ status: 'idle' });
}

function handleCloseTextAction() {
  setTextActionState(null);
  setTextActionRect(null);
}

function handleRetryTextAction() {
  if (!textActionState) return;

  void handleSelectionAction(
    textActionState.action,
    textActionState.selectedText,
  );
}
  function handleApplyReadingPreferences() {
    applyReadingPreferences(readingPreferences);
  }

  function handleResetReadingPreferences() {
    resetReadingPreferences();
    setReadingPreferences(DEFAULT_READING_PREFERENCES);
  }

  function handleToggleReadingRuler() {
    if (rulerActive) {
        stopReadingRuler();
        setRulerActive(false);
        return;
    }

    startReadingRuler(() => {
        setRulerActive(false);
    });

    setRulerActive(true);
    }

  // Keep the toolbox inside the visible browser viewport.
  function clampPosition() {
    const rect = host.getBoundingClientRect();

    const left = Math.max(
      0,
      Math.min(rect.left, window.innerWidth - rect.width),
    );  

    const top = Math.max(
      0,
      Math.min(rect.top, window.innerHeight - rect.height),
    );

    host.style.left = `${left}px`;
    host.style.top = `${top}px`;

    return { left, top };
  }


async function savePosition(position: Position) {
  try {
    await browser.storage.local.set({
      [STORAGE_KEY]: position,
    });
  } catch (error) {
    console.error('NeuroEase: Could not save position', error);
  }
}

async function resetPosition() {
  const rect = host.getBoundingClientRect();

  const left = Math.max(0, window.innerWidth - rect.width - 24);
  const top = Math.max(0, window.innerHeight - rect.height - 24);

  host.style.left = `${left}px`;
  host.style.top = `${top}px`;

  await savePosition({ left, top });
}

function moveWithKeyboard(event: ReactKeyboardEvent<HTMLDivElement>) {
  if (event.target !== event.currentTarget) return;
  const movement = event.shiftKey ? 30 : 10;

  let left = host.offsetLeft;
  let top = host.offsetTop;

  switch (event.key) {
    case 'ArrowLeft':
      left -= movement;
      break;
    case 'ArrowRight':
      left += movement;
      break;
    case 'ArrowUp':
      top -= movement;
      break;
    case 'ArrowDown':
      top += movement;
      break;
    default:
      return;
  }

  event.preventDefault();

  const maxLeft = Math.max(0, window.innerWidth - host.offsetWidth);
  const maxTop = Math.max(0, window.innerHeight - host.offsetHeight);

  left = Math.max(0, Math.min(left, maxLeft));
  top = Math.max(0, Math.min(top, maxTop));

  host.style.left = `${left}px`;
  host.style.top = `${top}px`;

  void savePosition({ left, top });
}


  // Restore the previously saved position.
  useEffect(() => {
    let active = true;

    async function restorePosition() {
      try {
        const saved = await browser.storage.local.get(STORAGE_KEY);

        if (!active) return;

        const position = saved[STORAGE_KEY] as Position | undefined;

        if (
          position &&
          Number.isFinite(position.left) &&
          Number.isFinite(position.top)
        ) {
          host.style.left = `${position.left}px`;
          host.style.top = `${position.top}px`;
        }

        clampPosition();
      } catch (error) {
        console.error('NeuroEase: Could not restore position', error);
      }
    }

    void restorePosition();

    return () => {
      active = false;
    };
  }, [host]);

  // Keep the toolbox visible when it expands or the viewport changes.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      clampPosition();
    });

    const handleResize = () => {
      clampPosition();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
    };
  }, [expanded, host]);

  useEffect(() => {
    return () => {
        stopReadingRuler();
    };
   }, []);


   useEffect(() => {
    return startSelectionTracking(host, (selection) => {
        setPageSelection(selection);
    });
    }, [host]);

    useEffect(() => {
      return () => {
        stopReadingRuler();
        stopSpeech();
      };
    }, []);
  // Drag the toolbox using its dedicated header.
  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;

    event.preventDefault();

    const rect = host.getBoundingClientRect();

    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;

    dragging.current = true;

    function move(pointerEvent: PointerEvent) {
      if (!dragging.current) return;

      const maxLeft = Math.max(0, window.innerWidth - host.offsetWidth);
      const maxTop = Math.max(0, window.innerHeight - host.offsetHeight);

      const left = Math.max(
        0,
        Math.min(pointerEvent.clientX - offsetX, maxLeft),
      );

      const top = Math.max(
        0,
        Math.min(pointerEvent.clientY - offsetY, maxTop),
      );

      host.style.left = `${left}px`;
      host.style.top = `${top}px`;
    }

    async function stopDrag() {
        if (!dragging.current) return;

        dragging.current = false;

        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', stopDrag);
        window.removeEventListener('pointercancel', stopDrag);

        const position = clampPosition();
        await savePosition(position);
        }

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
  }

  return (
    <>
      <style>{`
        .neuroease-root {
          font-family: Arial, sans-serif;
          color: #172033;
        }

        .neuroease-launcher {
          width: 54px;
          height: 54px;
          border: 0;
          border-radius: 50%;
          background: #5145cd;
          color: white;
          font-size: 20px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 5px 20px #0003;
        }

        .neuroease-panel {
          width: 280px;
          margin-bottom: 12px;
          overflow: hidden;
          border: 1px solid #dedcfb;
          border-radius: 18px;
          background: white;
          box-shadow: 0 8px 32px #0003;
        }

        .neuroease-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          background: #302b72;
          color: white;
          font-size: 17px;
          font-weight: 700;
          cursor: grab;
          touch-action: none;
          user-select: none;
        }

        .neuroease-header:active {
          cursor: grabbing;
        }

        .neuroease-header button {
          border: 0;
          background: transparent;
          color: white;
          font-size: 22px;
          cursor: pointer;
        }

        .neuroease-nav {
          display: grid;
          gap: 8px;
          padding: 14px;
        }

        .neuroease-nav button {
          padding: 12px;
          border: 1px solid #e5e5f2;
          border-radius: 10px;
          background: white;
          color: #25234d;
          text-align: left;
          font-size: 14px;
          cursor: pointer;
        }

        .neuroease-nav button[aria-current="page"] {
          border-color: #5145cd;
          background: #eeecff;
          color: #4035b4;
          font-weight: 700;
        }

        .neuroease-content {
          min-height: 75px;
          padding: 0 16px 16px;
        }

        .neuroease-content h2 {
          margin: 0 0 6px;
          font-size: 16px;
        }

        .neuroease-content p {
          margin: 0;
          color: #62677a;
          font-size: 13px;
          line-height: 1.5;
        }

        .neuroease-header:focus-visible {
            outline: 3px solid #a99fff;
            outline-offset: 3px;
        }

        .neuroease-header > div {
            display: flex;
            gap: 8px;
        }

        .neuroease-header button {
            min-width: 28px;
            min-height: 28px;
        }

        .read-controls {
        display: grid;
        gap: 14px;
        }

        .read-controls h2 {
        margin: 0;
        }

        .read-description {
        margin: 0;
        color: #62677a;
        font-size: 12px;
        line-height: 1.5;
        }

        .read-control {
        display: grid;
        gap: 7px;
        }

        .read-control label {
        font-size: 13px;
        font-weight: 600;
        }

        .read-control input[type="range"] {
        width: 100%;
        cursor: pointer;
        }

        .read-control select {
        width: 100%;
        padding: 9px;
        border: 1px solid #dedcfb;
        border-radius: 8px;
        background: white;
        color: #25234d;
        }

        .read-actions {
        display: flex;
        gap: 8px;
        }

        .read-actions button {
        flex: 1;
        padding: 10px;
        border: 1px solid #5145cd;
        border-radius: 9px;
        background: #5145cd;
        color: white;
        cursor: pointer;
        font-weight: 600;
        }

        .read-actions button:last-child {
        background: white;
        color: #5145cd;
        }

        .neuroease-speech-player {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          width: 280px;
          padding: 14px;
          border: 1px solid #dedcfb;
          border-radius: 12px;
          background: white;
          color: #25234d;
          box-shadow: 0 5px 24px #0003;
          z-index: 2147483647;
        }

        .speech-player-header,
        .speech-player-controls,
        .speech-player-speed {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
        }

        .speech-player-header span {
          font-size: 11px;
          color: #5145cd;
        }

        .speech-player-controls button {
          flex: 1;
          padding: 8px;
          border: 0;
          border-radius: 7px;
          background: #5145cd;
          color: white;
          cursor: pointer;
        }

        .speech-player-speed label {
          font-size: 12px;
          font-weight: 600;
        }

        .speech-player-speed select {
          padding: 6px;
          border: 1px solid #dedcfb;
          border-radius: 6px;
        }
      `}</style>

      <div className="neuroease-root">
        {expanded && (
          <section
            className="neuroease-panel"
            aria-label="NeuroEase toolbox"
          >
            <header
                className="neuroease-header"
                onPointerDown={startDrag}
                onKeyDown={moveWithKeyboard}
                tabIndex={0}
                aria-label="Toolbox movement controls. Use arrow keys to move."
            >
              <span>NeuroEase · Drag here</span>

                <div>
                <button
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => void resetPosition()}
                    aria-label="Reset toolbox position"
                    title="Reset position"
                >
                    ↺
                </button>

                <button
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => setExpanded(false)}
                    aria-label="Collapse toolbox"
                >
                    −
                </button>
                </div>
            </header>

            <nav className="neuroease-nav" aria-label="Toolbox navigation">
              {destinations.map((destination) => (
                <button
                  key={destination}
                  aria-current={
                    active === destination ? 'page' : undefined
                  }
                  onClick={() => setActive(destination)}
                >
                  {destination}
                </button>
              ))}
            </nav>

            <main className="neuroease-content">
            {active === 'Read' ? (
                <Read
                    preferences={readingPreferences}
                    onChange={setReadingPreferences}
                    onApply={handleApplyReadingPreferences}
                    onReset={handleResetReadingPreferences}
                    rulerActive={rulerActive}
                    onToggleRuler={handleToggleReadingRuler}
                />
            ) : (
                <>
                <h2>{active}</h2>

                <p>
                    {active === 'Home'
                    ? 'Welcome to NeuroEase. Your reading companion.'
                    : `${active} tools will be available here.`}
                </p>
                </>
            )}
            </main>
          </section>
        )}

        <button
          className="neuroease-launcher"
          onClick={() => setExpanded((previous) => !previous)}
          aria-label={expanded ? 'Collapse toolbox' : 'Open NeuroEase'}
          aria-expanded={expanded}
        >
          N
        </button>
        {pageSelection && (
          <SelectionToolbar
            selection={pageSelection}
            onAction={handleSelectionAction}
            onReadAloud={handleReadAloud}
          />
        )}
        {textActionState && textActionRect && (
          <TextActionResult
            state={textActionState}
            rect={textActionRect}
            onClose={handleCloseTextAction}
            onRetry={handleRetryTextAction}
          />
        )}
        {speechState.status !== 'idle' && (
          <section
            className="neuroease-speech-player"
            aria-label="Text-to-speech controls"
          >
            <div className="speech-player-header">
              <strong>NeuroEase · Read aloud</strong>
              <span role="status">
                {speechState.status === 'speaking'
                  ? 'Speaking'
                  : speechState.status === 'paused'
                    ? 'Paused'
                    : 'Playback error'}
              </span>
            </div>

            {speechState.status === 'error' ? (
              <p role="alert">{speechState.message}</p>
            ) : (
              <>
                <div className="speech-player-controls">
                  {speechState.status === 'speaking' ? (
                    <button type="button" onClick={handlePauseSpeech}>
                      Pause
                    </button>
                  ) : (
                    <button type="button" onClick={handleResumeSpeech}>
                      Resume
                    </button>
                  )}

                  <button type="button" onClick={handleStopSpeech}>
                    Stop
                  </button>
                </div>

                <div className="speech-player-speed">
                  <label htmlFor="speech-rate">Reading speed</label>

                  <select
                    id="speech-rate"
                    value={speechRate}
                    onChange={(event) => {
                      const rate = Number(event.currentTarget.value);
                      setSpeechRate(rate);
                      setSpeechRateInEngine(rate);
                    }}
                  >
                    <option value="0.75">0.75×</option>
                    <option value="1">1×</option>
                    <option value="1.25">1.25×</option>
                    <option value="1.5">1.5×</option>
                  </select>
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </>
  );
}
