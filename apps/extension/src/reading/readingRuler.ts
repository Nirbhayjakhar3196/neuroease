export type RulerState = {
  active: boolean;
  topRatio: number;
  height: number;
  opacity: number;
};

const RULER_HOST_ID = 'neuroease-reading-ruler';
const KEYBOARD_STEP_PX = 20;

let rulerHost: HTMLDivElement | null = null;
let topShade: HTMLDivElement | null = null;
let bottomShade: HTMLDivElement | null = null;
let focusBand: HTMLDivElement | null = null;

let state: RulerState = {
  active: false,
  topRatio: 0.45,
  height: 48,
  opacity: 0.35,
};

let onStateChange: ((next: RulerState) => void) | null = null;

function clampHeight(height: number): number {
  return Math.min(160, Math.max(24, Math.round(height)));
}

function clampOpacity(opacity: number): number {
  return Math.min(0.8, Math.max(0.1, Number(opacity.toFixed(2))));
}

function getViewportHeight(): number {
  return typeof window !== 'undefined' ? Math.max(100, window.innerHeight) : 800;
}

function computeClampedTopPx(): number {
  const vh = getViewportHeight();
  const maxTop = Math.max(0, vh - state.height);
  const rawTop = state.topRatio * maxTop;
  return Math.max(0, Math.min(rawTop, maxTop));
}

function syncDOM(): void {
  if (!rulerHost || !topShade || !bottomShade || !focusBand) return;

  const vh = getViewportHeight();
  const bandTop = computeClampedTopPx();
  const bandBottom = Math.min(vh, bandTop + state.height);

  topShade.style.height = `${bandTop}px`;
  topShade.style.background = `rgba(15, 23, 42, ${state.opacity})`;

  bottomShade.style.height = `${Math.max(0, vh - bandBottom)}px`;
  bottomShade.style.background = `rgba(15, 23, 42, ${state.opacity})`;

  focusBand.style.top = `${bandTop}px`;
  focusBand.style.height = `${state.height}px`;
}

function createRulerHost(): void {
  if (rulerHost || !document.documentElement) return;
  document.getElementById(RULER_HOST_ID)?.remove();

  const host = document.createElement('div');
  host.id = RULER_HOST_ID;
  Object.assign(host.style, {
    all: 'initial',
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '2147483645',
  });

  const shadow = host.attachShadow({ mode: 'open' });
  const container = document.createElement('div');
  Object.assign(container.style, {
    position: 'relative',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    overflow: 'hidden',
  });

  const top = document.createElement('div');
  Object.assign(top.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    pointerEvents: 'none',
  });

  const bottom = document.createElement('div');
  Object.assign(bottom.style, {
    position: 'absolute',
    bottom: '0',
    left: '0',
    width: '100%',
    pointerEvents: 'none',
  });

  const band = document.createElement('div');
  Object.assign(band.style, {
    position: 'absolute',
    left: '0',
    width: '100%',
    background: 'transparent',
    borderTop: '1.5px solid rgba(99, 102, 241, 0.68)',
    borderBottom: '1.5px solid rgba(99, 102, 241, 0.68)',
    boxSizing: 'border-box',
    pointerEvents: 'none',
  });

  container.append(top, bottom, band);
  shadow.appendChild(container);
  document.documentElement.appendChild(host);

  rulerHost = host;
  topShade = top;
  bottomShade = bottom;
  focusBand = band;
}

function notifyChange(): void {
  onStateChange?.({ ...state });
}

function handleResize(): void {
  if (!state.active) return;
  syncDOM();
}

function isEditingTarget(event: KeyboardEvent): boolean {
  return event.composedPath().some((node) => {
    if (!(node instanceof HTMLElement)) return false;
    return (
      node.isContentEditable ||
      node.tagName === 'INPUT' ||
      node.tagName === 'TEXTAREA' ||
      node.tagName === 'SELECT'
    );
  });
}

function handleKeyDown(event: KeyboardEvent): void {
  if (!state.active || isEditingTarget(event)) return;

  // Use Alt+Shift+ArrowUp/Down to avoid colliding with native browser/OS shortcuts or page Escape handlers.
  if (!event.altKey || !event.shiftKey) return;

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    moveReadingRuler(-KEYBOARD_STEP_PX);
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveReadingRuler(KEYBOARD_STEP_PX);
  }
}

export function startReadingRuler(
  initial?: Partial<Omit<RulerState, 'active'>>,
  listener?: (next: RulerState) => void,
): RulerState {
  if (listener) {
    onStateChange = listener;
  }

  state = {
    active: true,
    topRatio:
      typeof initial?.topRatio === 'number' && Number.isFinite(initial.topRatio)
        ? Math.min(1, Math.max(0, initial.topRatio))
        : state.topRatio,
    height:
      typeof initial?.height === 'number' && Number.isFinite(initial.height)
        ? clampHeight(initial.height)
        : state.height,
    opacity:
      typeof initial?.opacity === 'number' && Number.isFinite(initial.opacity)
        ? clampOpacity(initial.opacity)
        : state.opacity,
  };

  if (!rulerHost) {
    createRulerHost();
    window.addEventListener('resize', handleResize);
    document.addEventListener('keydown', handleKeyDown);
  }

  syncDOM();
  notifyChange();
  return { ...state };
}

export function stopReadingRuler(): RulerState {
  window.removeEventListener('resize', handleResize);
  document.removeEventListener('keydown', handleKeyDown);
  rulerHost?.remove();

  rulerHost = null;
  topShade = null;
  bottomShade = null;
  focusBand = null;

  state = { ...state, active: false };
  notifyChange();
  onStateChange = null;
  return { ...state };
}

export function moveReadingRuler(deltaPx: number): RulerState {
  if (!state.active) return { ...state };

  const vh = getViewportHeight();
  const maxTop = Math.max(0, vh - state.height);
  const currentTop = computeClampedTopPx();
  const nextTop = Math.max(0, Math.min(maxTop, currentTop + deltaPx));

  state = {
    ...state,
    topRatio: maxTop > 0 ? nextTop / maxTop : 0,
  };

  syncDOM();
  notifyChange();
  return { ...state };
}

export function setRulerHeight(height: number): RulerState {
  state = { ...state, height: clampHeight(height) };
  if (state.active) {
    syncDOM();
  }
  notifyChange();
  return { ...state };
}

export function setRulerOpacity(opacity: number): RulerState {
  state = { ...state, opacity: clampOpacity(opacity) };
  if (state.active) {
    syncDOM();
  }
  notifyChange();
  return { ...state };
}

export function getRulerState(): RulerState {
  return { ...state };
}
