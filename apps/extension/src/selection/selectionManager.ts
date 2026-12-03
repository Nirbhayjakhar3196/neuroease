import {
  inspectMathSelection,
  type MathSelectionInfo,
} from '../reading/mathAccessibility';

export type PageSelection = {
  id: string;
  text: string;
  rect: DOMRect;
  mathInfo?: MathSelectionInfo;
};

const EDITABLE_SELECTOR = [
  'input',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
].join(',');

function isShadowRoot(root: Node): root is ShadowRoot {
  return root.nodeType === 11 && 'host' in root;
}

let selectionCounter = 0;
let lastText = '';
let lastId = '';

function isNeuroEaseSelection(host: HTMLElement, selection: Selection): boolean {
  const anchor = selection.anchorNode;
  const focus = selection.focusNode;

  return (
    (anchor !== null && isInsideHost(host, anchor)) ||
    (focus !== null && isInsideHost(host, focus))
  );
}

function isInsideHost(host: HTMLElement, node: Node): boolean {
  let current: Node | null = node;

  while (current) {
    if (current === host) return true;
    if (current.parentNode) {
      current = current.parentNode;
      continue;
    }

    const root = current.getRootNode();
    current = isShadowRoot(root) ? root.host : null;
  }

  return false;
}

function isEditableSelection(selection: Selection): boolean {
  return [selection.anchorNode, selection.focusNode].some((node) => {
    const element = node instanceof Element ? node : node?.parentElement;
    return Boolean(element?.closest(EDITABLE_SELECTOR));
  });
}

function isRectVisibleInViewport(rect: DOMRect): boolean {
  if (rect.width === 0 && rect.height === 0) return false;
  return (
    rect.bottom > 0 &&
    rect.top < window.innerHeight &&
    rect.right > 0 &&
    rect.left < window.innerWidth
  );
}

export function getPageSelection(host: HTMLElement): PageSelection | null {
  const selection = window.getSelection();

  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return null;
  }

  const text = selection.toString().trim();
  if (!text) return null;

  if (isNeuroEaseSelection(host, selection) || isEditableSelection(selection)) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  if (!isRectVisibleInViewport(rect)) {
    return null;
  }

  if (text !== lastText) {
    selectionCounter += 1;
    lastText = text;
    lastId = `sel_${selectionCounter}`;
  }

  const mathInfo = inspectMathSelection(selection);

  return {
    id: lastId,
    text,
    rect,
    ...(mathInfo.isMath ? { mathInfo } : {}),
  };
}

export function startSelectionTracking(
  host: HTMLElement,
  onSelection: (selection: PageSelection | null) => void,
): () => void {
  let pointerDown = false;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let scrollFrame: number | null = null;

  function emitSelection(): void {
    const next = getPageSelection(host);
    if (!next) {
      lastText = '';
    }
    onSelection(next);
  }

  function scheduleSelectionUpdate(delayMs: number): void {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      if (!pointerDown) {
        emitSelection();
      }
    }, delayMs);
  }

  function handlePointerDown(event: PointerEvent): void {
    // Ignore pointer down inside NeuroEase Shadow DOM so toolbar buttons don't clear state prematurely.
    if (event.composedPath().includes(host)) return;
    pointerDown = true;
  }

  function handlePointerUp(event: PointerEvent): void {
    if (event.composedPath().includes(host)) return;
    pointerDown = false;
    scheduleSelectionUpdate(20);
  }

  function handleSelectionChange(): void {
    if (pointerDown) return;
    scheduleSelectionUpdate(140);
  }

  function handleKeyUp(): void {
    if (pointerDown) return;
    scheduleSelectionUpdate(80);
  }

  function handleScroll(): void {
    if (scrollFrame !== null) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = null;
      if (!pointerDown) {
        emitSelection();
      }
    });
  }

  document.addEventListener('pointerdown', handlePointerDown, true);
  document.addEventListener('pointerup', handlePointerUp, true);
  document.addEventListener('selectionchange', handleSelectionChange);
  document.addEventListener('keyup', handleKeyUp);
  window.addEventListener('scroll', handleScroll, true);

  return () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
    document.removeEventListener('pointerdown', handlePointerDown, true);
    document.removeEventListener('pointerup', handlePointerUp, true);
    document.removeEventListener('selectionchange', handleSelectionChange);
    document.removeEventListener('keyup', handleKeyUp);
    window.removeEventListener('scroll', handleScroll, true);
  };
}
