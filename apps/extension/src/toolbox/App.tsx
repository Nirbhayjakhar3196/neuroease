
import { useEffect, useRef, useState } from 'react';
import { browser } from 'wxt/browser';
import type { PointerEvent as ReactPointerEvent , KeyboardEvent as ReactKeyboardEvent} from 'react';
import Read from './features/Read';
import SelectionToolbar from '../selection/selectionToolbar';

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

const STORAGE_KEY = 'neuroeasePosition';
const DEFAULT_READING_PREFERENCES: ReadingPreferences = {
  fontSize: 18,
  lineHeight: 1.6,
  letterSpacing: 0.3,
  fontFamily: 'Arial, sans-serif',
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

  function handleSelectionAction(
    action: string,
    selectedText: string,
    ) {
    console.log('NeuroEase action:', action);
    console.log('Selected text:', selectedText);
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
        />
        )}
      </div>
    </>
  );
}
