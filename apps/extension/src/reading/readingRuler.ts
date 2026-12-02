
const RULER_ID = 'neuroease-reading-ruler';

const DEFAULT_RULER_HEIGHT = 48;
const DEFAULT_OVERLAY_OPACITY = 0.35;

let rulerElement: HTMLDivElement | null = null;
let active = false;
let onRulerDeactivate: (() => void) | null = null;

function createRuler(): HTMLDivElement {
  const ruler = document.createElement('div');

  ruler.id = RULER_ID;

  Object.assign(ruler.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '2147483646',
    background: 'transparent',
    overflow: 'hidden',
  });

  const topShade = document.createElement('div');
  const bottomShade = document.createElement('div');

  Object.assign(topShade.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    height: '50%',
    background: `rgba(15, 23, 42, ${DEFAULT_OVERLAY_OPACITY})`,
  });

  Object.assign(bottomShade.style, {
    position: 'absolute',
    bottom: '0',
    left: '0',
    width: '100%',
    height: '50%',
    background: `rgba(15, 23, 42, ${DEFAULT_OVERLAY_OPACITY})`,
  });

  const focusBand = document.createElement('div');

  Object.assign(focusBand.style, {
    position: 'absolute',
    left: '0',
    width: '100%',
    height: `${DEFAULT_RULER_HEIGHT}px`,
    background: 'rgba(255, 221, 87, 0.12)',
    borderTop: '1px solid rgba(255, 221, 87, 0.8)',
    borderBottom: '1px solid rgba(255, 221, 87, 0.8)',
    boxSizing: 'border-box',
  });

  ruler.append(topShade, bottomShade, focusBand);

  return ruler;
}

function updateRulerPosition(clientY: number): void {
  if (!rulerElement) return;

  const topShade = rulerElement.children[0] as HTMLDivElement;
  const bottomShade = rulerElement.children[1] as HTMLDivElement;
  const focusBand = rulerElement.children[2] as HTMLDivElement;

  const height = window.innerHeight;
  const halfBand = DEFAULT_RULER_HEIGHT / 2;

  const bandTop = Math.max(
    0,
    Math.min(clientY - halfBand, height - DEFAULT_RULER_HEIGHT),
  );

  const bandBottom = bandTop + DEFAULT_RULER_HEIGHT;

  topShade.style.height = `${bandTop}px`;
  bottomShade.style.height = `${height - bandBottom}px`;
  focusBand.style.top = `${bandTop}px`;
}

function handlePointerMove(event: PointerEvent): void {
  updateRulerPosition(event.clientY);
}

function handleResize(): void {
  if (!rulerElement) return;

  const focusBand = rulerElement.children[2] as HTMLDivElement;
  const currentTop = Number.parseFloat(focusBand.style.top) || 0;

  updateRulerPosition(
    currentTop + DEFAULT_RULER_HEIGHT / 2,
  );
}

export function startReadingRuler(
  onDeactivate?: () => void,
): void {
  if (active || !document.documentElement) return;

  onRulerDeactivate = onDeactivate ?? null;

  rulerElement = createRuler();

  document.documentElement.appendChild(rulerElement);

  active = true;

  updateRulerPosition(window.innerHeight / 2);
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('resize', handleResize);
}

export function stopReadingRuler(): void {
  if (!active) return;

  document.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('resize', handleResize);
  document.removeEventListener('keydown', handleKeyDown);
  rulerElement?.remove();

  rulerElement = null;
  active = false;
  onRulerDeactivate = null;
}


function handleKeyDown(event: KeyboardEvent): void {
  if (!rulerElement) return;

 const isEditing = event.composedPath().some((node) => {
    if (!(node instanceof HTMLElement)) return false;

    return (
        node.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(node.tagName)
    );
    });

    if (isEditing) return;

  // Escape disables the ruler.
  if (event.key === 'Escape') {
    const notify = onRulerDeactivate;

    stopReadingRuler();
    notify?.();

    return;
  }

  // Alt + Arrow Up/Down moves the ruler.
  if (!event.altKey) return;

  const movement = event.shiftKey ? 30 : 10;

  const focusBand = rulerElement.children[2] as HTMLDivElement;
  const currentTop = Number.parseFloat(focusBand.style.top) || 0;

  let nextTop = currentTop;

  if (event.key === 'ArrowUp') {
    nextTop -= movement;
  } else if (event.key === 'ArrowDown') {
    nextTop += movement;
  } else {
    return;
  }

  event.preventDefault();

  updateRulerPosition(
    nextTop + DEFAULT_RULER_HEIGHT / 2,
  );
}

