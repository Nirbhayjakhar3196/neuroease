import {
  DEFAULT_READING_PREFERENCES,
  type ReadingPreferences,
} from '../services/storageService';

export type { ReadingPreferences };
export { DEFAULT_READING_PREFERENCES };

const STYLE_ELEMENT_ID = 'neuroease-reading-style';
const ACTIVE_ATTR = 'data-neuroease-reading';

const EXCLUDED_SELECTOR = [
  'nav',
  'header',
  'footer',
  'button',
  'input',
  'textarea',
  'select',
  'option',
  'code',
  'pre',
  'kbd',
  'samp',
  'script',
  'style',
  'noscript',
  'svg',
  'math',
  'mjx-container',
  '.katex',
  '.katex-display',
  '.katex-html',
  '.katex-mathml',
  '.MathJax',
  '.MathJax_Display',
  '.MathJax_SVG',
  '.MathJax_CHTML',
  '[role="math"]',
  '.mwe-math-element',
  '[data-mathml]',
  'sup',
  'sub',
  '.textLayer',
  'video',
  'audio',
  'canvas',
  'img',
  'picture',
  'iframe',
  '[role="img"]',
  '[contenteditable]',
  '[aria-hidden="true"]',
  '[role="button"]',
  '[role="navigation"]',
  '[role="menu"]',
  '[role="menubar"]',
  '[role="toolbar"]',
  '[role="tablist"]',
  '[role="tab"]',
  '#neuroease-host',
  '#neuroease-reading-ruler',
].join(', ');

const TEXT_TARGET_TAGS = [
  'p',
  'li',
  'blockquote',
  'figcaption',
  'dd',
  'dt',
  'td',
  'th',
  'article',
  'main',
];

const SURFACE_TARGET_TAGS = [
  'body',
  'main',
  'article',
  '[role="main"]',
  '.mw-parser-output',
];

let pendingFrame: number | null = null;
let latestPreferences: ReadingPreferences | null = null;

function buildNotExcludedChain(): string {
  // Exclude both direct matches and descendants of excluded UI/interactive/code/math containers.
  return `:not(${EXCLUDED_SELECTOR}):not(:is(${EXCLUDED_SELECTOR}) *)`;
}

function buildReadingStylesheet(): string {
  const guard = buildNotExcludedChain();
  const rootSelector = `html[${ACTIVE_ATTR}="true"]`;

  const textSelectors = TEXT_TARGET_TAGS.map((tag) => `${rootSelector} ${tag}${guard}`).join(',\n');
  const surfaceSelectors = SURFACE_TARGET_TAGS.map(
    (tag) => `${rootSelector} ${tag}${guard}`,
  ).join(',\n');

  return `
${rootSelector} {
  background-color: var(--ne-bg-color) !important;
  color: var(--ne-text-color) !important;
}

${surfaceSelectors} {
  background-color: var(--ne-bg-color) !important;
  color: var(--ne-text-color) !important;
  font-family: var(--ne-font-family) !important;
}

${textSelectors} {
  font-size: var(--ne-font-size) !important;
  line-height: var(--ne-line-height) !important;
  letter-spacing: var(--ne-letter-spacing) !important;
  font-family: var(--ne-font-family) !important;
  color: var(--ne-text-color) !important;
}

${rootSelector} h1${guard},
${rootSelector} h2${guard},
${rootSelector} h3${guard},
${rootSelector} h4${guard},
${rootSelector} h5${guard},
${rootSelector} h6${guard} {
  font-family: var(--ne-font-family) !important;
  line-height: var(--ne-line-height) !important;
  letter-spacing: var(--ne-letter-spacing) !important;
  color: var(--ne-text-color) !important;
}

${rootSelector} h1${guard} {
  font-size: calc(var(--ne-font-size) * 1.65) !important;
}
${rootSelector} h2${guard} {
  font-size: calc(var(--ne-font-size) * 1.4) !important;
}
${rootSelector} h3${guard} {
  font-size: calc(var(--ne-font-size) * 1.2) !important;
}
${rootSelector} h4${guard} {
  font-size: calc(var(--ne-font-size) * 1.08) !important;
}
${rootSelector} h5${guard},
${rootSelector} h6${guard} {
  font-size: var(--ne-font-size) !important;
}

${rootSelector} p${guard} a${guard},
${rootSelector} li${guard} a${guard},
${rootSelector} blockquote${guard} a${guard},
${rootSelector} article${guard} a${guard},
${rootSelector} main${guard} a${guard} {
  color: var(--ne-link-color) !important;
  text-decoration: underline;
}
`;
}

export function normalizePreferences(preferences: ReadingPreferences): ReadingPreferences {
  const finiteOr = (value: number, fallback: number) =>
    Number.isFinite(value) ? value : fallback;

  return {
    fontSize: Math.min(32, Math.max(12, finiteOr(preferences.fontSize, 18))),
    lineHeight: Math.min(2.5, Math.max(1, finiteOr(preferences.lineHeight, 1.6))),
    letterSpacing: Math.min(3, Math.max(0, finiteOr(preferences.letterSpacing, 0.3))),
    fontFamily: preferences.fontFamily.trim() || DEFAULT_READING_PREFERENCES.fontFamily,
    backgroundColor: preferences.backgroundColor || '#FFFFFF',
    textColor: preferences.textColor || '#222222',
  };
}

function ensureStyleElement(): HTMLStyleElement | null {
  if (typeof document === 'undefined' || !document.documentElement) return null;

  const existing = document.getElementById(STYLE_ELEMENT_ID);
  if (existing instanceof HTMLStyleElement) {
    return existing;
  }

  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ELEMENT_ID;
  styleEl.textContent = buildReadingStylesheet();
  (document.head ?? document.documentElement).appendChild(styleEl);
  return styleEl;
}

function isDarkHexColor(hex: string): boolean {
  const cleaned = hex.trim().replace(/^#/, '');
  if (cleaned.length !== 6) return false;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

function writeCssVariables(prefs: ReadingPreferences): void {
  const root = document.documentElement;
  if (!root) return;

  ensureStyleElement();
  root.setAttribute(ACTIVE_ATTR, 'true');
  root.style.setProperty('--ne-font-size', `${prefs.fontSize}px`);
  root.style.setProperty('--ne-line-height', String(prefs.lineHeight));
  root.style.setProperty('--ne-letter-spacing', `${prefs.letterSpacing}px`);
  root.style.setProperty('--ne-font-family', prefs.fontFamily);
  root.style.setProperty('--ne-bg-color', prefs.backgroundColor);
  root.style.setProperty('--ne-text-color', prefs.textColor);
  root.style.setProperty(
    '--ne-link-color',
    isDarkHexColor(prefs.backgroundColor) ? '#93c5fd' : '#1d4ed8',
  );
}

export function applyReadingPreferences(
  preferences: ReadingPreferences = DEFAULT_READING_PREFERENCES,
): void {
  latestPreferences = normalizePreferences(preferences);

  if (typeof window === 'undefined') return;

  if (pendingFrame !== null) {
    cancelAnimationFrame(pendingFrame);
  }

  pendingFrame = requestAnimationFrame(() => {
    pendingFrame = null;
    if (latestPreferences) {
      writeCssVariables(latestPreferences);
    }
  });
}

export function resetReadingPreferences(): void {
  if (pendingFrame !== null) {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = null;
  }
  latestPreferences = null;

  if (typeof document === 'undefined' || !document.documentElement) return;

  document.getElementById(STYLE_ELEMENT_ID)?.remove();
  const root = document.documentElement;
  root.removeAttribute(ACTIVE_ATTR);
  root.style.removeProperty('--ne-font-size');
  root.style.removeProperty('--ne-line-height');
  root.style.removeProperty('--ne-letter-spacing');
  root.style.removeProperty('--ne-font-family');
  root.style.removeProperty('--ne-bg-color');
  root.style.removeProperty('--ne-text-color');
  root.style.removeProperty('--ne-link-color');
}
