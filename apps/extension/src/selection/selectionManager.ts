
export type PageSelection = {
  text: string;
  rect: DOMRect;
};

function isNeuroEaseSelection(
  host: HTMLElement,
  selection: Selection,
): boolean {
  const anchor = selection.anchorNode;
  const focus = selection.focusNode;

  return (
    (anchor !== null && host.contains(anchor)) ||
    (focus !== null && host.contains(focus))
  );
}

function isEditableSelection(selection: Selection): boolean {
  const editableSelector = [
    'input',
    'textarea',
    'select',
    '[contenteditable]:not([contenteditable="false"])',
    '[role="textbox"]',
  ].join(',');

  const nodes = [selection.anchorNode, selection.focusNode];

  return nodes.some((node) => {
    const element =
      node instanceof Element ? node : node?.parentElement;

    return element?.closest(editableSelector) !== null &&
      element?.closest(editableSelector) !== undefined;
  });
}

export function getPageSelection(
  host: HTMLElement,
): PageSelection | null {
  const selection = window.getSelection();

  if (
    !selection ||
    selection.isCollapsed ||
    !selection.toString().trim()
  ) {
    return null;
  }

  if (
    isNeuroEaseSelection(host, selection) ||
    isEditableSelection(selection)
  ) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  if (rect.width === 0 && rect.height === 0) {
    return null;
  }

  return {
    text: selection.toString().trim(),
    rect,
  };
}

export function startSelectionTracking(
  host: HTMLElement,
  onSelection: (selection: PageSelection | null) => void,
): () => void {
  function updateSelection() {
    onSelection(getPageSelection(host));
  }

  document.addEventListener('selectionchange', updateSelection);
  document.addEventListener('pointerup', updateSelection);
  document.addEventListener('keyup', updateSelection);
  window.addEventListener('scroll', updateSelection, true);

  return () => {
    document.removeEventListener('selectionchange', updateSelection);
    document.removeEventListener('pointerup', updateSelection);
    document.removeEventListener('keyup', updateSelection);
    window.removeEventListener('scroll', updateSelection, true);
  };
}
