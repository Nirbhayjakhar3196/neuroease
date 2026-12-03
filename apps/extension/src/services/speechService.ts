
export type SpeechCallbacks = {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
};

let currentUtterance: SpeechSynthesisUtterance | null = null;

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

  if (!('speechSynthesis' in window)) {
    callbacks.onError?.(
      'Text-to-speech is not supported by this browser.',
    );
    return;
  }

  // Stop any previous speech before starting another.
  window.speechSynthesis.cancel();
  currentUtterance = null;

  const utterance = new SpeechSynthesisUtterance(cleanedText);
  utterance.rate = Math.min(2, Math.max(0.5, rate));

  utterance.onstart = () => {
    callbacks.onStart?.();
  };

  utterance.onend = () => {
    if (currentUtterance !== utterance) return;

    currentUtterance = null;
    callbacks.onEnd?.();
  };

  utterance.onerror = (event) => {
    if (currentUtterance !== utterance) return;

    currentUtterance = null;

    // Cancellation is an intentional action, not a playback failure.
    if (event.error === 'canceled' || event.error === 'interrupted') {
      return;
    }

    callbacks.onError?.(
      `Speech playback failed: ${event.error}`,
    );
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function setSpeechRate(rate: number): void {
  if (!currentUtterance) return;

  currentUtterance.rate = Math.min(2, Math.max(0.5, rate));
}

export function pauseSpeech(): void {
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeech(): void {
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

export function stopSpeech(): void {
  window.speechSynthesis.cancel();
  currentUtterance = null;
}
