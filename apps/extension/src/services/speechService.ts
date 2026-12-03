export type SpeechCallbacks = {
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
};

const MAX_CHUNK_CHARS = 200;

let activeSessionId = 0;
let activeChunks: string[] = [];
let activeChunkIndex = 0;
let activeRate = 1;
let activeCallbacks: SpeechCallbacks = {};
let isPausedState = false;
let isPlayingState = false;
let hasNotifiedStart = false;
let pendingPausedRateChange = false;

function splitIntoChunks(text: string): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  const sentences = normalized.match(/[^.!?]+[.!?]*\s*/g) ?? [normalized];
  const chunks: string[] = [];

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (trimmed.length <= MAX_CHUNK_CHARS) {
      chunks.push(trimmed);
      continue;
    }

    const words = trimmed.split(' ');
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= MAX_CHUNK_CHARS) {
        current += ` ${word}`;
      } else {
        chunks.push(current);
        current = word;
      }
    }
    if (current) chunks.push(current);
  }

  return chunks;
}

function speakCurrentChunk(sessionId: number): void {
  if (sessionId !== activeSessionId) return;

  if (activeChunkIndex >= activeChunks.length) {
    isPlayingState = false;
    isPausedState = false;
    activeChunks = [];
    activeCallbacks.onEnd?.();
    return;
  }

  const chunk = activeChunks[activeChunkIndex];
  if (!chunk) {
    activeChunkIndex += 1;
    speakCurrentChunk(sessionId);
    return;
  }

  const utterance = new SpeechSynthesisUtterance(chunk);
  utterance.rate = activeRate;

  utterance.onstart = () => {
    if (sessionId !== activeSessionId) return;
    isPlayingState = true;
    isPausedState = false;
    if (!hasNotifiedStart) {
      hasNotifiedStart = true;
      activeCallbacks.onStart?.();
    }
  };

  utterance.onend = () => {
    if (sessionId !== activeSessionId) return;
    activeChunkIndex += 1;
    speakCurrentChunk(sessionId);
  };

  utterance.onerror = (event) => {
    if (sessionId !== activeSessionId) return;
    if (event.error === 'canceled' || event.error === 'interrupted') {
      return;
    }
    isPlayingState = false;
    isPausedState = false;
    activeChunks = [];
    activeCallbacks.onError?.(`Speech playback failed: ${event.error}`);
  };

  window.speechSynthesis.speak(utterance);
}

export function speakText(
  text: string,
  callbacks: SpeechCallbacks = {},
  rate = 1,
): void {
  const cleanedText = text.trim();

  if (!cleanedText) {
    callbacks.onError?.('There is no text to read.');
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callbacks.onError?.('Text-to-speech is not supported by this browser.');
    return;
  }

  activeSessionId += 1;
  const sessionId = activeSessionId;

  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
  window.speechSynthesis.cancel();

  const chunks = splitIntoChunks(cleanedText);
  if (chunks.length === 0) {
    callbacks.onError?.('There is no text to read.');
    return;
  }

  activeChunks = chunks;
  activeChunkIndex = 0;
  activeRate = Math.min(2, Math.max(0.5, rate));
  activeCallbacks = callbacks;
  isPausedState = false;
  isPlayingState = true;
  hasNotifiedStart = true;
  pendingPausedRateChange = false;

  callbacks.onStart?.();
  speakCurrentChunk(sessionId);
}

export function setSpeechRate(rate: number): void {
  const clamped = Math.min(2, Math.max(0.5, rate));
  activeRate = clamped;

  if (!isPlayingState || activeChunks.length === 0) return;

  activeSessionId += 1;
  const sessionId = activeSessionId;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
  window.speechSynthesis.cancel();

  if (isPausedState) {
    pendingPausedRateChange = true;
    return;
  }

  pendingPausedRateChange = false;
  speakCurrentChunk(sessionId);
}

export function pauseSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if ((window.speechSynthesis.speaking || isPlayingState) && !isPausedState) {
    window.speechSynthesis.pause();
    isPausedState = true;
    activeCallbacks.onPause?.();
  }
}

export function resumeSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (pendingPausedRateChange && isPausedState && activeChunks.length > 0) {
    pendingPausedRateChange = false;
    isPausedState = false;
    activeCallbacks.onResume?.();
    speakCurrentChunk(activeSessionId);
    return;
  }
  if (window.speechSynthesis.paused || isPausedState) {
    window.speechSynthesis.resume();
    isPausedState = false;
    activeCallbacks.onResume?.();
  }
}

export function stopSpeech(): void {
  activeSessionId += 1;
  activeChunks = [];
  activeChunkIndex = 0;
  activeCallbacks = {};
  isPlayingState = false;
  isPausedState = false;
  hasNotifiedStart = false;
  pendingPausedRateChange = false;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
