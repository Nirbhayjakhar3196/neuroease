
export type ReadingPreferences = {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontFamily: string;
  backgroundColor: string;
  textColor: string;
};

type OriginalProperty = {
  value: string;
  priority: string;
};

type OriginalStyles = {
  fontSize: OriginalProperty;
  lineHeight: OriginalProperty;
  letterSpacing: OriginalProperty;
  fontFamily: OriginalProperty;
  color: OriginalProperty;
  backgroundColor: OriginalProperty;
};

const TEXT_SELECTORS = [
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'li',
  'blockquote',
  'figcaption',
].join(',');

const EXCLUDED_ANCESTORS = [
  'nav',
  'header',
  'footer',
  'button',
  'input',
  'textarea',
  'select',
  'code',
  'pre',
  'script',
  'style',
  'noscript',
  'svg',
  'math',
  '[contenteditable]',
  '[aria-hidden="true"]',
  '[role="button"]',
  '[role="navigation"]',
  '#neuroease-host',
].join(',');

const DEFAULT_PREFERENCES: ReadingPreferences = {
  fontSize: 18,
  lineHeight: 1.6,
  letterSpacing: 0.3,
  fontFamily: 'Arial, sans-serif',
  backgroundColor: '#FFFFFF',
  textColor: '#222222',
};

// Original styles are stored only once per element.
const originalStyles = new WeakMap<HTMLElement, OriginalStyles>();

// Tracks elements that currently have NeuroEase styles applied.
const modifiedElements = new Set<HTMLElement>();

let activePreferences: ReadingPreferences | null = null;
let observer: MutationObserver | null = null;

function readOriginalProperty(
  element: HTMLElement,
  property: string,
): OriginalProperty {
  return {
    value: element.style.getPropertyValue(property),
    priority: element.style.getPropertyPriority(property),
  };
}

function getOriginalStyles(element: HTMLElement): OriginalStyles {
  return {
    fontSize: readOriginalProperty(element, 'font-size'),
    lineHeight: readOriginalProperty(element, 'line-height'),
    letterSpacing: readOriginalProperty(element, 'letter-spacing'),
    fontFamily: readOriginalProperty(element, 'font-family'),
    color: readOriginalProperty(element, 'color'),
    backgroundColor: readOriginalProperty(element, 'background-color'),
  };
}

function restoreProperty(
  element: HTMLElement,
  property: string,
  original: OriginalProperty,
): void {
  if (original.value) {
    element.style.setProperty(
      property,
      original.value,
      original.priority,
    );
  } else {
    element.style.removeProperty(property);
  }
}

function restoreElement(element: HTMLElement): void {
  const original = originalStyles.get(element);

  if (!original) return;

  restoreProperty(element, 'font-size', original.fontSize);
  restoreProperty(element, 'line-height', original.lineHeight);
  restoreProperty(element, 'letter-spacing', original.letterSpacing);
  restoreProperty(element, 'font-family', original.fontFamily);
  restoreProperty(element, 'color', original.color);
  restoreProperty(element, 'background-color', original.backgroundColor);
}

function normalizePreferences(
  preferences: ReadingPreferences,
): ReadingPreferences {
  const finiteOr = (value: number, fallback: number) =>
    Number.isFinite(value) ? value : fallback;

  return {
    fontSize: Math.min(
      32,
      Math.max(12, finiteOr(preferences.fontSize, 18)),
    ),
    lineHeight: Math.min(
      2.5,
      Math.max(1, finiteOr(preferences.lineHeight, 1.6)),
    ),
    letterSpacing: Math.min(
      3,
      Math.max(0, finiteOr(preferences.letterSpacing, 0.3)),
    ),
    fontFamily:
      preferences.fontFamily.trim() || DEFAULT_PREFERENCES.fontFamily,
    backgroundColor: preferences.backgroundColor || '#FFFFFF',
  textColor: preferences.textColor || '#222222',
  };
}

function isEligible(element: HTMLElement): boolean {
  if (element.closest(EXCLUDED_ANCESTORS)) {
    return false;
  }

  return Boolean(element.textContent?.trim());
}

function applyToElement(
  element: HTMLElement,
  preferences: ReadingPreferences,
): void {
  if (!originalStyles.has(element)) {
    originalStyles.set(element, getOriginalStyles(element));
  }

  modifiedElements.add(element);

  element.style.setProperty(
    'font-size',
    `${preferences.fontSize}px`,
    'important',
  );

  element.style.setProperty(
    'line-height',
    String(preferences.lineHeight),
    'important',
  );

  element.style.setProperty(
    'letter-spacing',
    `${preferences.letterSpacing}px`,
    'important',
  );

  element.style.setProperty(
    'font-family',
    preferences.fontFamily,
    'important',
  );

  element.style.setProperty(
    'color',
    preferences.textColor,
    'important'
  );

  element.style.setProperty(
    'background-color',
    preferences.backgroundColor,
    'important'
  );
}

function processElement(element: HTMLElement): void {
  if (!activePreferences) return;

  if (element.matches(TEXT_SELECTORS) && isEligible(element)) {
    applyToElement(element, activePreferences);
  }

  element.querySelectorAll<HTMLElement>(TEXT_SELECTORS).forEach((child) => {
    if (isEligible(child)) {
      applyToElement(child, activePreferences!);
    }
  });
}

function removeDetachedElements(): void {
  for (const element of modifiedElements) {
    if (!element.isConnected) {
      restoreElement(element);
      originalStyles.delete(element);
      modifiedElements.delete(element);
    }
  }
}

function startObserver(): void {
  if (observer || !document.documentElement) return;

  observer = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) {
          processElement(node);
        }
      });
    }

    removeDetachedElements();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

export function applyReadingPreferences(
  preferences: ReadingPreferences = DEFAULT_PREFERENCES,
): void {
  activePreferences = normalizePreferences(preferences);

  document.querySelectorAll<HTMLElement>(TEXT_SELECTORS).forEach(
    (element) => {
      if (isEligible(element)) {
        applyToElement(element, activePreferences!);
      }
    },
  );

  startObserver();
}

export function resetReadingPreferences(): void {
  observer?.disconnect();
  observer = null;

  for (const element of modifiedElements) {
    restoreElement(element);
    originalStyles.delete(element);
  }

  modifiedElements.clear();
  activePreferences = null;
}
