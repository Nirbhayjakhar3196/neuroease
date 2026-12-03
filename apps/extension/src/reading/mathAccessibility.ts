const MATH_STYLE_ID = 'neuroease-math-style';
const MATH_ACTIVE_ATTR = 'data-neuroease-math';

const MATH_STYLESHEET = `
html[${MATH_ACTIVE_ATTR}="true"] math,
html[${MATH_ACTIVE_ATTR}="true"] mjx-container,
html[${MATH_ACTIVE_ATTR}="true"] .MathJax,
html[${MATH_ACTIVE_ATTR}="true"] .katex,
html[${MATH_ACTIVE_ATTR}="true"] [role="math"],
html[${MATH_ACTIVE_ATTR}="true"] .mwe-math-element {
  padding-inline: 0.16em;
  letter-spacing: 0.02em;
  line-height: 1.5;
  font-variant-numeric: tabular-nums lining-nums slashed-zero;
}

/* Standalone / block equations */
html[${MATH_ACTIVE_ATTR}="true"] math[display="block"],
html[${MATH_ACTIVE_ATTR}="true"] mjx-container[display="true"],
html[${MATH_ACTIVE_ATTR}="true"] .katex-display,
html[${MATH_ACTIVE_ATTR}="true"] .MathJax_Display {
  margin-block: 0.7em !important;
  padding: 0.5em 0.75em !important;
  border-radius: 8px;
  border: 1px solid rgba(128, 128, 128, 0.25);
  background-color: rgba(128, 128, 128, 0.06);
  overflow-x: auto;
}

/* Native MathML spacing & fraction separation */
html[${MATH_ACTIVE_ATTR}="true"] math mo {
  padding-inline: 0.14em;
}
html[${MATH_ACTIVE_ATTR}="true"] math mfrac {
  margin-inline: 0.16em;
}
html[${MATH_ACTIVE_ATTR}="true"] math mfrac > *:first-child {
  padding-bottom: 0.12em;
}
html[${MATH_ACTIVE_ATTR}="true"] math mfrac > *:last-child {
  padding-top: 0.12em;
}
html[${MATH_ACTIVE_ATTR}="true"] math msup,
html[${MATH_ACTIVE_ATTR}="true"] math msub,
html[${MATH_ACTIVE_ATTR}="true"] math msubsup {
  padding-inline-start: 0.06em;
}
html[${MATH_ACTIVE_ATTR}="true"] math mn {
  font-variant-numeric: tabular-nums lining-nums slashed-zero;
}

/* KaTeX spacing & fraction separation */
html[${MATH_ACTIVE_ATTR}="true"] .katex .mbin,
html[${MATH_ACTIVE_ATTR}="true"] .katex .mrel {
  margin-inline: 0.2em !important;
}
html[${MATH_ACTIVE_ATTR}="true"] .katex .mfrac {
  margin-inline: 0.14em !important;
}
html[${MATH_ACTIVE_ATTR}="true"] .katex .msupsub {
  padding-inline-start: 0.07em;
}

/* MathJax v3 spacing */
html[${MATH_ACTIVE_ATTR}="true"] mjx-container mjx-mo {
  padding-inline: 0.12em;
}
html[${MATH_ACTIVE_ATTR}="true"] mjx-container mjx-mfrac {
  margin-inline: 0.14em;
}
html[${MATH_ACTIVE_ATTR}="true"] mjx-container mjx-msup,
html[${MATH_ACTIVE_ATTR}="true"] mjx-container mjx-msub {
  padding-inline-start: 0.06em;
}

/* HTML superscripts & subscripts outside navigation/buttons */
html[${MATH_ACTIVE_ATTR}="true"] p sup,
html[${MATH_ACTIVE_ATTR}="true"] li sup,
html[${MATH_ACTIVE_ATTR}="true"] p sub,
html[${MATH_ACTIVE_ATTR}="true"] li sub {
  font-size: 0.78em;
  padding-inline: 0.08em;
  line-height: 0;
}

/* High-legibility digit alignment in readable prose (6 vs 9, 0 vs O) without changing digits */
html[${MATH_ACTIVE_ATTR}="true"] p,
html[${MATH_ACTIVE_ATTR}="true"] li,
html[${MATH_ACTIVE_ATTR}="true"] td,
html[${MATH_ACTIVE_ATTR}="true"] th {
  font-variant-numeric: tabular-nums lining-nums slashed-zero;
}
`;

export function applyMathAccessibility(): void {
  if (typeof document === 'undefined' || !document.documentElement) return;

  let styleEl = document.getElementById(MATH_STYLE_ID);
  if (!(styleEl instanceof HTMLStyleElement)) {
    styleEl = document.createElement('style');
    styleEl.id = MATH_STYLE_ID;
    styleEl.textContent = MATH_STYLESHEET;
    (document.head ?? document.documentElement).appendChild(styleEl);
  }

  document.documentElement.setAttribute(MATH_ACTIVE_ATTR, 'true');
}

export function resetMathAccessibility(): void {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.getElementById(MATH_STYLE_ID)?.remove();
  document.documentElement.removeAttribute(MATH_ACTIVE_ATTR);
}

export type MathSelectionInfo = {
  isMath: boolean;
  isPureMathSelection: boolean;
  hasAccessibleLabel: boolean;
  accessibleSpeech: string | null;
  rawNotation: string | null;
};

const MATH_CONTAINER_SELECTOR = [
  'math',
  'mjx-container',
  '.MathJax',
  '.katex',
  '[role="math"]',
  '.mwe-math-element',
].join(', ');

const MATH_SYMBOL_REGEX = /[∑∫√±×÷≤≥≠≈∞∂∇∆∏∈∉⊂⊆∪∩∀∃]/;

function findMathContainer(node: Node | null): Element | null {
  if (!node) return null;
  const el = node instanceof Element ? node : node.parentElement;
  return el?.closest?.(MATH_CONTAINER_SELECTOR) ?? null;
}

function findMathInsideRange(range: Range): Element | null {
  const container = range.commonAncestorContainer;
  const direct = findMathContainer(container);
  if (direct) return direct;

  if (container instanceof Element && typeof container.querySelector === 'function') {
    const first = container.querySelector(MATH_CONTAINER_SELECTOR);
    if (first && typeof range.intersectsNode === 'function' && range.intersectsNode(first)) {
      return first;
    }
  }
  return null;
}

/**
 * Inspects the current browser selection for mathematical markup and returns
 * only genuine page-supplied accessible labels (aria-label / alttext) rather
 * than fabricating spoken math from raw visual DOM fragments.
 */
export function inspectMathSelection(selection: Selection | null): MathSelectionInfo {
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return {
      isMath: false,
      isPureMathSelection: false,
      hasAccessibleLabel: false,
      accessibleSpeech: null,
      rawNotation: null,
    };
  }

  const range = selection.getRangeAt(0);
  const text = selection.toString().trim();
  const anchorMath = findMathContainer(selection.anchorNode);
  const focusMath = findMathContainer(selection.focusNode);
  const mathEl = anchorMath ?? focusMath ?? findMathInsideRange(range);

  if (!mathEl) {
    const looksLikeSymbolicMath = MATH_SYMBOL_REGEX.test(text);
    return {
      isMath: looksLikeSymbolicMath,
      isPureMathSelection: looksLikeSymbolicMath && text.length <= 120,
      hasAccessibleLabel: false,
      accessibleSpeech: null,
      rawNotation: null,
    };
  }

  const isPureMathSelection = Boolean(
    anchorMath && focusMath && anchorMath === focusMath,
  );

  const labelEl =
    mathEl.getAttribute('aria-label')?.trim() ||
    mathEl.querySelector?.('[aria-label]')?.getAttribute('aria-label')?.trim() ||
    mathEl.getAttribute('alttext')?.trim() ||
    mathEl.querySelector?.('math[alttext]')?.getAttribute('alttext')?.trim() ||
    null;

  const texEl = mathEl.querySelector?.('annotation[encoding="application/x-tex"]');
  const rawNotation = texEl?.textContent?.trim() || labelEl || null;

  return {
    isMath: true,
    isPureMathSelection,
    hasAccessibleLabel: Boolean(labelEl),
    accessibleSpeech: labelEl,
    rawNotation,
  };
}
