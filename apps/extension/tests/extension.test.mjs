import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const extensionRoot = path.resolve(__dirname, '..');

// Minimal in-memory browser & DOM mocks so real TypeScript extension modules execute cleanly.
const storageData = new Map();
let sentMessages = [];
let messageHandler = async () => ({
  success: false,
  requestId: 'none',
  error: { code: 'NETWORK_ERROR', message: 'No mock handler set' },
});

const mockBrowser = {
  runtime: {
    id: 'test-extension-id',
    async sendMessage(payload) {
      sentMessages.push(payload);
      return messageHandler(payload);
    },
    onMessage: { addListener() {} },
  },
  storage: {
    local: {
      async get(key) {
        if (typeof key === 'string') {
          return storageData.has(key) ? { [key]: storageData.get(key) } : {};
        }
        const out = {};
        for (const k of Array.isArray(key) ? key : Object.keys(key ?? {})) {
          if (storageData.has(k)) out[k] = storageData.get(k);
        }
        return out;
      },
      async set(obj) {
        for (const [k, v] of Object.entries(obj)) {
          storageData.set(k, v);
        }
      },
      async remove(key) {
        storageData.delete(key);
      },
    },
    onChanged: {
      addListener() {},
      removeListener() {},
    },
  },
};

function createDomMock() {
  const byId = new Map();
  const docListeners = new Map();
  const winListeners = new Map();

  class MockStyle {
    constructor() {
      this._props = new Map();
    }
    setProperty(k, v) {
      this._props.set(k, String(v));
    }
    getPropertyValue(k) {
      return this._props.get(k) ?? '';
    }
    removeProperty(k) {
      this._props.delete(k);
    }
  }

  class MockElement {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase();
      this.id = '';
      this.textContent = '';
      this.children = [];
      this.attributes = new Map();
      this.style = new MockStyle();
      this.parentNode = null;
      this.shadowRoot = null;
    }
    set id(val) {
      if (this._id) byId.delete(this._id);
      this._id = val;
      if (val) byId.set(val, this);
    }
    get id() {
      return this._id ?? '';
    }
    setAttribute(k, v) {
      this.attributes.set(k, String(v));
      if (k === 'id') this.id = String(v);
    }
    getAttribute(k) {
      return this.attributes.get(k) ?? null;
    }
    removeAttribute(k) {
      this.attributes.delete(k);
    }
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      if (child.id) byId.set(child.id, child);
      return child;
    }
    append(...nodes) {
      for (const n of nodes) this.appendChild(n);
    }
    attachShadow() {
      this.shadowRoot = new MockElement('#shadow-root');
      return this.shadowRoot;
    }
    remove() {
      if (this._id) byId.delete(this._id);
      if (this.parentNode) {
        this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
        this.parentNode = null;
      }
    }
  }

  const documentElement = new MockElement('html');
  const head = new MockElement('head');
  documentElement.appendChild(head);

  const mockDocument = {
    title: 'NeuroEase Test Article',
    documentElement,
    head,
    createElement: (tag) => new MockElement(tag),
    getElementById: (id) => byId.get(id) ?? null,
    addEventListener(type, fn) {
      const list = docListeners.get(type) ?? [];
      list.push(fn);
      docListeners.set(type, list);
    },
    removeEventListener(type, fn) {
      const list = docListeners.get(type) ?? [];
      docListeners.set(
        type,
        list.filter((f) => f !== fn),
      );
    },
    _listeners: docListeners,
  };

  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.rate = 1;
      this.onstart = null;
      this.onend = null;
      this.onerror = null;
    }
  }

  const speechState = {
    utterances: [],
    speaking: false,
    paused: false,
    cancelCount: 0,
    pauseCount: 0,
    resumeCount: 0,
  };

  const mockSpeechSynthesis = {
    get speaking() {
      return speechState.speaking;
    },
    get paused() {
      return speechState.paused;
    },
    speak(utterance) {
      speechState.speaking = true;
      speechState.paused = false;
      speechState.utterances.push(utterance);
      utterance.onstart?.();
    },
    cancel() {
      speechState.cancelCount += 1;
      speechState.speaking = false;
      speechState.paused = false;
    },
    pause() {
      speechState.pauseCount += 1;
      speechState.paused = true;
    },
    resume() {
      speechState.resumeCount += 1;
      speechState.paused = false;
    },
  };

  const mockWindow = {
    innerHeight: 800,
    innerWidth: 1280,
    location: { href: 'https://example.edu/biology/notes' },
    speechSynthesis: mockSpeechSynthesis,
    addEventListener(type, fn) {
      const list = winListeners.get(type) ?? [];
      list.push(fn);
      winListeners.set(type, list);
    },
    removeEventListener(type, fn) {
      const list = winListeners.get(type) ?? [];
      winListeners.set(
        type,
        list.filter((f) => f !== fn),
      );
    },
    _listeners: winListeners,
  };

  return { mockDocument, mockWindow, MockElement, MockUtterance, speechState };
}

let viteServer;
let contractsMod;
let apiClientMod;
let storageMod;
let prefsSyncMod;
let explainServiceMod;
let actionMapServiceMod;
let extensionClientMod;
let readingEngineMod;
let mathMod;
let selectionManagerMod;
let pdfMod;
let pdfReaderMod;
let syllableMod;
let readingRulerMod;
let speechServiceMod;
let domEnv;

before(async () => {
  globalThis.browser = mockBrowser;
  domEnv = createDomMock();
  globalThis.document = domEnv.mockDocument;
  globalThis.window = domEnv.mockWindow;
  globalThis.Element = domEnv.MockElement;
  globalThis.HTMLElement = domEnv.MockElement;
  globalThis.HTMLStyleElement = domEnv.MockElement;
  globalThis.SpeechSynthesisUtterance = domEnv.MockUtterance;
  globalThis.requestAnimationFrame = (cb) => {
    cb(0);
    return 1;
  };
  globalThis.cancelAnimationFrame = () => {};

  viteServer = await createServer({
    root: extensionRoot,
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'silent',
  });

  contractsMod = await viteServer.ssrLoadModule('/src/messaging/contracts.ts');
  apiClientMod = await viteServer.ssrLoadModule('/src/services/apiClient.ts');
  storageMod = await viteServer.ssrLoadModule('/src/services/storageService.ts');
  prefsSyncMod = await viteServer.ssrLoadModule('/src/services/preferencesSyncService.ts');
  explainServiceMod = await viteServer.ssrLoadModule('/src/services/explainService.ts');
  actionMapServiceMod = await viteServer.ssrLoadModule('/src/services/actionMapService.ts');
  extensionClientMod = await viteServer.ssrLoadModule('/src/messaging/extensionClient.ts');
  readingEngineMod = await viteServer.ssrLoadModule('/src/reading/readingEngine.ts');
  mathMod = await viteServer.ssrLoadModule('/src/reading/mathAccessibility.ts');
  selectionManagerMod = await viteServer.ssrLoadModule('/src/selection/selectionManager.ts');
  pdfMod = await viteServer.ssrLoadModule('/src/services/pdfService.ts');
  pdfReaderMod = await viteServer.ssrLoadModule('/src/services/pdfReaderService.ts');
  syllableMod = await viteServer.ssrLoadModule('/src/services/syllableService.ts');
  readingRulerMod = await viteServer.ssrLoadModule('/src/reading/readingRuler.ts');
  speechServiceMod = await viteServer.ssrLoadModule('/src/services/speechService.ts');
});

after(async () => {
  await viteServer?.close();
});

beforeEach(() => {
  storageData.clear();
  sentMessages = [];
  domEnv.mockWindow.location.href = 'https://example.edu/biology/notes';
  domEnv.mockWindow.innerHeight = 800;
  domEnv.speechState.utterances = [];
  domEnv.speechState.speaking = false;
  domEnv.speechState.paused = false;
  domEnv.speechState.cancelCount = 0;
  domEnv.speechState.pauseCount = 0;
  domEnv.speechState.resumeCount = 0;
  readingEngineMod.resetReadingPreferences();
  mathMod.resetMathAccessibility();
  readingRulerMod.stopReadingRuler();
  speechServiceMod.stopSpeech();
});

describe('Extension message contracts', () => {
  it('validates UNDERSTAND_TEXT with safe HTTP/HTTPS context and rejects unsafe URLs', () => {
    const valid = contractsMod.RuntimeRequestSchema.safeParse({
      type: 'UNDERSTAND_TEXT',
      action: 'explain',
      request: {
        selectedText: 'Mitochondria generate ATP.',
        context: {
          sourceTitle: 'Cell Biology',
          sourceUrl: 'https://example.edu/cell-bio',
        },
      },
      requestId: 'req_1',
      selectionId: 'sel_1',
    });
    assert.equal(valid.success, true);

    const badUrl = contractsMod.RuntimeRequestSchema.safeParse({
      type: 'UNDERSTAND_TEXT',
      action: 'explain',
      request: {
        selectedText: 'Mitochondria generate ATP.',
        context: { sourceUrl: 'javascript:alert(1)' },
      },
      requestId: 'req_2',
      selectionId: 'sel_1',
    });
    assert.equal(badUrl.success, false);
  });

  it('validates EXTRACT_ACTIONMAP and GET_ACTIONMAP messages', () => {
    const extract = contractsMod.RuntimeRequestSchema.safeParse({
      type: 'EXTRACT_ACTIONMAP',
      request: {
        selectedText: 'Submit a 1500-word report by 15 December.',
        source: { title: 'Syllabus', url: 'https://lms.edu/assign' },
      },
      requestId: 'am_1',
      selectionId: 'sel_2',
    });
    assert.equal(extract.success, true);

    const getMsg = contractsMod.RuntimeRequestSchema.safeParse({
      type: 'GET_ACTIONMAP',
      actionmapId: '11111111-1111-4111-8111-111111111111',
      requestId: 'am_2',
    });
    assert.equal(getMsg.success, true);
  });
});

describe('Backend API client envelope & error handling', () => {
  it('parses valid ApiSuccessResponse and validates dataSchema', async () => {
    const { ExplainDataSchema } = await viteServer.ssrLoadModule('@neuroease/contracts');
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
      assert.equal(url, 'https://neuroease-2.onrender.com/api/v1/understand/explain');
      assert.equal(init.method, 'POST');
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            explanation: 'Simple explanation.',
            keyPoints: ['Point 1'],
            originalText: 'Original passage',
            insufficientContext: false,
          },
          error: null,
          requestId: 'req_srv_1',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    };

    try {
      const res = await apiClientMod.callBackendApi({
        path: '/api/v1/understand/explain',
        method: 'POST',
        body: { selectedText: 'Original passage' },
        dataSchema: ExplainDataSchema,
        requestId: 'req_test_1',
      });
      assert.equal(res.success, true);
      assert.equal(res.data.explanation, 'Simple explanation.');
      assert.deepEqual(res.data.keyPoints, ['Point 1']);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('clears stored auth session on UNAUTHORIZED backend error and rejects unauthenticated requiresAuth calls', async () => {
    const { LibraryItemSchema } = await viteServer.ssrLoadModule('@neuroease/contracts');

    const unauth = await apiClientMod.callBackendApi({
      path: '/api/v1/library/items',
      method: 'GET',
      dataSchema: LibraryItemSchema,
      requestId: 'req_unauth',
      requiresAuth: true,
    });
    assert.equal(unauth.success, false);
    assert.equal(unauth.error.code, 'UNAUTHORIZED');

    await storageMod.setAuthSession({
      accessToken: 'expired-token',
      user: { id: 'u1', email: 'student@example.edu' },
    });

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (_url, init) => {
      assert.equal(init.headers.Authorization, 'Bearer expired-token');
      return new Response(
        JSON.stringify({
          success: false,
          data: null,
          error: { code: 'UNAUTHORIZED', message: 'Invalid or expired access token' },
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      );
    };

    try {
      const res = await apiClientMod.callBackendApi({
        path: '/api/v1/library/items',
        method: 'GET',
        dataSchema: LibraryItemSchema,
        requestId: 'req_expired',
        requiresAuth: true,
      });
      assert.equal(res.success, false);
      assert.equal(res.error.code, 'UNAUTHORIZED');
      assert.equal(await storageMod.getAuthSession(), null);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('returns INVALID_RESPONSE on malformed JSON and NETWORK_ERROR on fetch rejection', async () => {
    const { ExplainDataSchema } = await viteServer.ssrLoadModule('@neuroease/contracts');
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async () => new Response('<html>502</html>', { status: 502 });
    try {
      const badJson = await apiClientMod.callBackendApi({
        path: '/api/v1/understand/explain',
        method: 'POST',
        body: { selectedText: 'test' },
        dataSchema: ExplainDataSchema,
        requestId: 'req_html',
      });
      assert.equal(badJson.success, false);
      assert.equal(badJson.error.code, 'INVALID_RESPONSE');
    } finally {
      globalThis.fetch = originalFetch;
    }

    globalThis.fetch = async () => {
      throw new Error('ECONNREFUSED');
    };
    try {
      const netErr = await apiClientMod.callBackendApi({
        path: '/api/v1/understand/explain',
        method: 'POST',
        body: { selectedText: 'test' },
        dataSchema: ExplainDataSchema,
        requestId: 'req_net',
      });
      assert.equal(netErr.success, false);
      assert.equal(netErr.error.code, 'NETWORK_ERROR');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe('Understand & ActionMap client services', () => {
  it('omits non-http(s) URLs from page context and enforces ActionMap char limits', async () => {
    domEnv.mockWindow.location.href = 'chrome://settings';
    messageHandler = async (msg) => ({
      success: true,
      requestId: msg.requestId,
      data: {
        action: 'explain',
        data: {
          explanation: 'Clear explanation.',
          keyPoints: ['Key'],
          originalText: msg.request.selectedText,
        },
      },
    });

    const ok = await explainServiceMod.requestUnderstandAction({
      action: 'explain',
      selectedText: '  Photosynthesis converts light.  ',
      selectionId: 'sel_10',
    });
    assert.equal(ok.success, true);
    assert.equal(sentMessages[0].request.selectedText, 'Photosynthesis converts light.');
    assert.equal(sentMessages[0].request.context.sourceUrl, undefined);

    const tooShort = await actionMapServiceMod.extractActionMap({
      selectedText: 'short',
      selectionId: 'sel_11',
    });
    assert.equal(tooShort.success, false);
    assert.equal(tooShort.error.code, 'VALIDATION_ERROR');
  });

  it('retries once on transient service worker wake-up error in sendExtensionMessage', async () => {
    let calls = 0;
    const origSend = mockBrowser.runtime.sendMessage;
    mockBrowser.runtime.sendMessage = async (payload) => {
      calls += 1;
      if (calls === 1) {
        throw new Error('Could not establish connection. Receiving end does not exist.');
      }
      return {
        success: true,
        requestId: payload.requestId,
        data: { status: 'ok', service: 'neuroease-backend', supabaseConfigured: true, timestamp: 'now' },
      };
    };

    try {
      const res = await extensionClientMod.sendExtensionMessage({
        type: 'PING_BACKEND',
        requestId: 'ping_retry',
      });
      assert.equal(calls, 2);
      assert.equal(res.success, true);
    } finally {
      mockBrowser.runtime.sendMessage = origSend;
    }
  });
});

describe('Reading Preferences engine', () => {
  it('applies scoped CSS variables, protects excluded elements, and cleans up completely on reset', () => {
    const normalized = readingEngineMod.normalizePreferences({
      fontSize: 99,
      lineHeight: 0.2,
      letterSpacing: -5,
      fontFamily: '',
      backgroundColor: '#17212B',
      textColor: '#FFFFFF',
    });
    assert.equal(normalized.fontSize, 32);
    assert.equal(normalized.lineHeight, 1);
    assert.equal(normalized.letterSpacing, 0);

    readingEngineMod.applyReadingPreferences({
      fontSize: 20,
      lineHeight: 1.8,
      letterSpacing: 0.5,
      fontFamily: 'Georgia, serif',
      backgroundColor: '#17212B',
      textColor: '#FFFFFF',
    });

    const styleEl = domEnv.mockDocument.getElementById('neuroease-reading-style');
    assert.ok(styleEl, 'reading stylesheet should be injected');
    assert.equal(
      domEnv.mockDocument.documentElement.getAttribute('data-neuroease-reading'),
      'true',
    );
    assert.equal(
      domEnv.mockDocument.documentElement.style.getPropertyValue('--ne-font-size'),
      '20px',
    );
    assert.equal(
      domEnv.mockDocument.documentElement.style.getPropertyValue('--ne-link-color'),
      '#93c5fd',
    );
    assert.match(styleEl.textContent, /nav/);
    assert.match(styleEl.textContent, /code/);
    assert.match(styleEl.textContent, /#neuroease-host/);

    readingEngineMod.resetReadingPreferences();
    assert.equal(domEnv.mockDocument.getElementById('neuroease-reading-style'), null);
    assert.equal(
      domEnv.mockDocument.documentElement.getAttribute('data-neuroease-reading'),
      null,
    );
    assert.equal(
      domEnv.mockDocument.documentElement.style.getPropertyValue('--ne-font-size'),
      '',
    );
  });
});

describe('Fixed Horizontal Reading Ruler', () => {
  it('registers no pointer-following listeners, clamps bounds, and cleans up on stop', () => {
    const initial = readingRulerMod.startReadingRuler({
      topRatio: 0.5,
      height: 48,
      opacity: 0.35,
    });
    assert.equal(initial.active, true);

    const rulerHost = domEnv.mockDocument.getElementById('neuroease-reading-ruler');
    assert.ok(rulerHost, 'ruler host should exist');
    assert.equal(rulerHost.style.pointerEvents, 'none');
    assert.equal(rulerHost.style.zIndex, '2147483645');

    // Verify no mousemove or pointermove listeners were registered anywhere.
    assert.equal(domEnv.mockDocument._listeners.get('mousemove') ?? [].length, 0);
    assert.equal(domEnv.mockDocument._listeners.get('pointermove') ?? [].length, 0);
    assert.equal(domEnv.mockWindow._listeners.get('mousemove') ?? [].length, 0);
    assert.equal(domEnv.mockWindow._listeners.get('pointermove') ?? [].length, 0);

    // Move upward past top edge -> clamps to 0.
    const topClamped = readingRulerMod.moveReadingRuler(-5000);
    assert.equal(topClamped.topRatio, 0);

    // Move downward past bottom edge -> clamps to 1.
    const bottomClamped = readingRulerMod.moveReadingRuler(5000);
    assert.equal(bottomClamped.topRatio, 1);

    const h = readingRulerMod.setRulerHeight(500);
    assert.equal(h.height, 160);
    const o = readingRulerMod.setRulerOpacity(0.01);
    assert.equal(o.opacity, 0.1);

    // Repeated start/stop must never leave duplicate DOM elements or listeners.
    readingRulerMod.startReadingRuler();
    readingRulerMod.stopReadingRuler();
    assert.equal(domEnv.mockDocument.getElementById('neuroease-reading-ruler'), null);
    assert.equal((domEnv.mockWindow._listeners.get('resize') ?? []).length, 0);
    assert.equal((domEnv.mockDocument._listeners.get('keydown') ?? []).length, 0);
  });
});

describe('Read Aloud speech service', () => {
  it('chunks long selections, prevents overlapping sessions, and handles pause/rate/stop cleanly', () => {
    const longText =
      'First sentence is clear and concise. '.repeat(12) + 'Final ending sentence.';
    let starts = 0;
    let pauses = 0;
    let resumes = 0;
    let ends = 0;

    speechServiceMod.speakText(
      longText,
      {
        onStart: () => {
          starts += 1;
        },
        onPause: () => {
          pauses += 1;
        },
        onResume: () => {
          resumes += 1;
        },
        onEnd: () => {
          ends += 1;
        },
      },
      1,
    );

    assert.equal(starts, 1);
    assert.equal(domEnv.speechState.utterances.length, 1);
    const firstUtterance = domEnv.speechState.utterances[0];

    // Starting a new speech session cancels the previous one and ignores stale onend events.
    speechServiceMod.speakText('New short selection.', {
      onStart: () => {
        starts += 1;
      },
      onEnd: () => {
        ends += 1;
      },
    });
    assert.equal(starts, 2);
    firstUtterance.onend?.();
    assert.equal(ends, 0, 'stale utterance onend must not end new session');

    speechServiceMod.pauseSpeech();
    assert.equal(pauses, 0, 'second session did not pass onPause');

    // Rate change while paused defers speaking until resumeSpeech().
    const countBeforeRate = domEnv.speechState.utterances.length;
    speechServiceMod.setSpeechRate(1.5);
    assert.equal(domEnv.speechState.utterances.length, countBeforeRate);
    speechServiceMod.resumeSpeech();
    assert.equal(domEnv.speechState.utterances.length, countBeforeRate + 1);
    assert.equal(
      domEnv.speechState.utterances[domEnv.speechState.utterances.length - 1].rate,
      1.5,
    );

    // Finish the remaining utterance cleanly.
    domEnv.speechState.utterances[domEnv.speechState.utterances.length - 1].onend?.();
    assert.equal(ends, 1);
    assert.equal(resumes, 0);
  });
});

describe('Enhanced Vocabulary syllabification service', () => {
  it('breaks core academic test words into accurate syllables and preserves casing', () => {
    const cases = [
      ['comprehension', 'com · pre · hen · sion'],
      ['Comprehension', 'Com · pre · hen · sion'],
      ['accessibility', 'ac · ces · si · bil · i · ty'],
      ['difficult', 'dif · fi · cult'],
      ['information', 'in · for · ma · tion'],
      ['education', 'ed · u · ca · tion'],
      ['different', 'dif · fer · ent'],
    ];

    for (const [input, expected] of cases) {
      const res = syllableMod.analyzeWordSyllables(input);
      assert.equal(res.status, 'available');
      assert.equal(res.display, expected);
    }
  });

  it('handles silent letters, vowel combinations, consonant clusters, and hyphens', () => {
    assert.equal(syllableMod.analyzeWordSyllables('knowledge').display, 'knowl · edge');
    assert.equal(syllableMod.analyzeWordSyllables('psychology').display, 'psy · chol · o · gy');
    assert.equal(syllableMod.analyzeWordSyllables('beautiful').display, 'beau · ti · ful');
    assert.equal(syllableMod.analyzeWordSyllables('structure').display, 'struc · ture');
    assert.equal(syllableMod.analyzeWordSyllables('decision-making').display, 'de · ci · sion - mak · ing');
    assert.equal(syllableMod.analyzeWordSyllables('well-known').display, 'well - known');
  });

  it('fails gracefully for multi-word selections, unsupported inputs, and uncertain vowel hiatus', () => {
    assert.equal(syllableMod.analyzeWordSyllables('reading comprehension').status, 'multi-word');
    assert.equal(syllableMod.analyzeWordSyllables('').status, 'unavailable');
    assert.equal(syllableMod.analyzeWordSyllables('12345').status, 'unavailable');
    assert.equal(syllableMod.analyzeWordSyllables('NASA').status, 'unavailable');
    assert.equal(syllableMod.analyzeWordSyllables('xenoia').status, 'uncertain');
  });
});

describe('Mathematical accessibility & notation protection', () => {
  it('protects math containers in readingEngine and cleanly toggles math accessibility CSS', () => {
    readingEngineMod.applyReadingPreferences({
      fontSize: 22,
      lineHeight: 2,
      letterSpacing: 1,
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#FFFFFF',
      textColor: '#222222',
    });

    const readingStyle = domEnv.mockDocument.getElementById('neuroease-reading-style');
    assert.ok(readingStyle);
    assert.match(readingStyle.textContent, /mjx-container/);
    assert.match(readingStyle.textContent, /\.katex/);
    assert.match(readingStyle.textContent, /\[role="math"\]/);
    assert.match(readingStyle.textContent, /sup/);
    assert.match(readingStyle.textContent, /sub/);

    mathMod.applyMathAccessibility();
    const mathStyle = domEnv.mockDocument.getElementById('neuroease-math-style');
    assert.ok(mathStyle);
    assert.equal(domEnv.mockDocument.documentElement.getAttribute('data-neuroease-math'), 'true');
    assert.match(mathStyle.textContent, /tabular-nums lining-nums slashed-zero/);
    assert.match(mathStyle.textContent, /mfrac/);

    mathMod.resetMathAccessibility();
    assert.equal(domEnv.mockDocument.getElementById('neuroease-math-style'), null);
    assert.equal(domEnv.mockDocument.documentElement.getAttribute('data-neuroease-math'), null);
  });

  it('extracts genuine aria-label math speech and flags unlabeled equations honestly', () => {
    const labeledMath = Object.assign(domEnv.mockDocument.createElement('math'), {
      closest: () => labeledMath,
      getAttribute: (name) => (name === 'aria-label' ? 'x squared plus 1' : null),
      querySelector: () => null,
    });
    const selWithLabel = {
      isCollapsed: false,
      rangeCount: 1,
      anchorNode: labeledMath,
      focusNode: labeledMath,
      toString: () => 'x2+1',
      getRangeAt: () => ({ commonAncestorContainer: labeledMath }),
    };
    const labeledRes = mathMod.inspectMathSelection(selWithLabel);
    assert.equal(labeledRes.isMath, true);
    assert.equal(labeledRes.hasAccessibleLabel, true);
    assert.equal(labeledRes.accessibleSpeech, 'x squared plus 1');

    const unlabeledMath = Object.assign(domEnv.mockDocument.createElement('span'), {
      closest: () => unlabeledMath,
      getAttribute: () => null,
      querySelector: (sel) =>
        sel.includes('annotation') ? { textContent: '\\frac{a}{b}' } : null,
    });
    const selNoLabel = {
      isCollapsed: false,
      rangeCount: 1,
      anchorNode: unlabeledMath,
      focusNode: unlabeledMath,
      toString: () => 'ab',
      getRangeAt: () => ({ commonAncestorContainer: unlabeledMath }),
    };
    const unlabeledRes = mathMod.inspectMathSelection(selNoLabel);
    assert.equal(unlabeledRes.isMath, true);
    assert.equal(unlabeledRes.hasAccessibleLabel, false);
    assert.equal(unlabeledRes.rawNotation, '\\frac{a}{b}');
  });
});

describe('PDF accessibility detection and feature preferences', () => {
  it('does not treat selections inside the extension shadow root as webpage selections', () => {
    const host = new domEnv.MockElement('div');
    const shadowRoot = { nodeType: 11, host };
    const anchorNode = {
      parentNode: null,
      parentElement: new domEnv.MockElement('span'),
      getRootNode: () => shadowRoot,
    };
    domEnv.mockWindow.getSelection = () => ({
      anchorNode,
      focusNode: anchorNode,
      isCollapsed: false,
      rangeCount: 1,
      toString: () => 'Selected PDF passage',
      getRangeAt: () => ({
        getBoundingClientRect: () => ({
          width: 120,
          height: 18,
          top: 100,
          bottom: 118,
          left: 100,
          right: 220,
        }),
      }),
    });

    assert.equal(selectionManagerMod.getPageSelection(host), null);
    delete domEnv.mockWindow.getSelection;
  });

  it('distinguishes web PDF text layers, scanned PDFs, Chrome native PDFs, and normal pages', () => {
    const domLayerDoc = {
      contentType: 'text/html',
      querySelectorAll: (sel) =>
        sel.includes('.textLayer') ? [{ textContent: 'Chapter 1  Introduction to Biology' }] : [],
      querySelector: () => null,
    };
    const layerInfo = pdfMod.detectPdfDocument(domLayerDoc);
    assert.equal(layerInfo.kind, 'dom-text-layer');
    assert.equal(layerInfo.hasSelectableText, true);
    assert.equal(pdfMod.extractTextFromPdfLayers(domLayerDoc), 'Chapter 1 Introduction to Biology');

    const scannedDoc = {
      contentType: 'text/html',
      querySelectorAll: () => [],
      querySelector: (sel) => (sel.includes('.pdfViewer') ? {} : null),
    };
    assert.equal(pdfMod.detectPdfDocument(scannedDoc).kind, 'viewer-no-text');

    const nativePdfDoc = {
      contentType: 'application/pdf',
      querySelectorAll: () => [],
      querySelector: () => null,
    };
    assert.equal(pdfMod.detectPdfDocument(nativePdfDoc).kind, 'chrome-native-pdf');

    const embeddedPdfDoc = {
      contentType: 'text/html',
      querySelectorAll: (sel) =>
        sel === 'iframe[src]'
          ? [{ getAttribute: () => 'https://ncert.nic.in/textbook/pdf/jeff106.pdf' }]
          : [],
      querySelector: () => null,
    };
    assert.equal(pdfMod.detectPdfDocument(embeddedPdfDoc).kind, 'embedded-pdf');

    const normalDoc = {
      contentType: 'text/html',
      querySelectorAll: () => [],
      querySelector: () => null,
    };
    assert.equal(pdfMod.detectPdfDocument(normalDoc).kind, 'not-pdf');
    assert.equal(
      pdfMod.detectPdfDocument(normalDoc, {
        pathname: '/article',
        href: 'https://example.test/article?next=book.pdf',
      }).kind,
      'not-pdf',
    );
    assert.equal(
      pdfMod.detectPdfDocument(normalDoc, {
        pathname: '/download.pdf',
        href: 'https://example.test/download.pdf',
      }).kind,
      'not-pdf',
    );
  });

  it('accepts likely local PDF files by MIME type or extension only', () => {
    assert.equal(
      pdfReaderMod.isPdfFileCandidate({
        name: 'textbook',
        type: 'application/pdf',
      }),
      true,
    );
    assert.equal(
      pdfReaderMod.isPdfFileCandidate({
        name: 'textbook.PDF',
        type: '',
      }),
      true,
    );
    assert.equal(
      pdfReaderMod.isPdfFileCandidate({
        name: 'notes.txt',
        type: 'text/plain',
      }),
      false,
    );
  });

  it('persists and restores syllable and math accessibility feature preferences', async () => {
    const defaults = await storageMod.getFeaturePreferences();
    assert.deepEqual(defaults, {
      syllableAssistanceEnabled: true,
      mathAccessibilityEnabled: false,
    });

    await storageMod.saveFeaturePreferences({
      syllableAssistanceEnabled: false,
      mathAccessibilityEnabled: true,
    });
    const restored = await storageMod.getFeaturePreferences();
    assert.deepEqual(restored, {
      syllableAssistanceEnabled: false,
      mathAccessibilityEnabled: true,
    });
  });

  it('maps reading preferences cleanly to/from backend /api/preferences contract and validates sync messages', () => {
    const payload = prefsSyncMod.toBackendPreferencesUpdate(
      {
        fontSize: 20,
        lineHeight: 1.8,
        letterSpacing: 1.6,
        fontFamily: 'Georgia, serif',
        backgroundColor: '#F5EEDB',
        textColor: '#302A20',
      },
      true,
    );
    assert.equal(payload.fontSize, 20);
    assert.equal(payload.lineHeight, 1.8);
    assert.equal(payload.letterSpacing, 0.1);
    assert.equal(payload.contrastPreset, 'cream');
    assert.equal(payload.rulerEnabled, true);

    const syncMsg = contractsMod.RuntimeRequestSchema.safeParse({
      type: 'SYNC_PREFERENCES',
      requestId: 'sync_1',
      preferences: payload,
    });
    assert.equal(syncMsg.success, true);

    const fetchMsg = contractsMod.RuntimeRequestSchema.safeParse({
      type: 'FETCH_PREFERENCES',
      requestId: 'fetch_1',
    });
    assert.equal(fetchMsg.success, true);

    const restored = prefsSyncMod.fromBackendPreferences({
      fontFamily: 'Verdana, sans-serif',
      fontSize: 22,
      letterSpacing: 0.05,
      wordSpacing: 0.16,
      lineHeight: 1.7,
      textAlignment: 'left',
      textColour: '#19334A',
      backgroundColour: '#E5F1FA',
      contrastPreset: 'pastel_blue',
      readingWidth: 80,
      rulerEnabled: false,
      focusModeEnabled: false,
    });
    assert.equal(restored.preferences.fontFamily, 'Verdana, sans-serif');
    assert.equal(restored.preferences.fontSize, 22);
    assert.equal(restored.preferences.letterSpacing, 0.8);
    assert.equal(restored.preferences.backgroundColor, '#E5F1FA');
    assert.equal(restored.rulerEnabled, false);
  });
});
