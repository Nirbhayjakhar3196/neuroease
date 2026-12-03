import { useState } from 'react';
import type { PdfDocumentInfo } from '../../services/pdfService';
import type { SpeechState } from '../components/SpeechPlayer';

type SpeechPanelProps = {
  state: SpeechState;
  rate: number;
  currentSelectionText: string | null;
  pdfInfo: PdfDocumentInfo;
  onExtractVisiblePdfText: () => string;
  onReadText: (text: string) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onDismissError: () => void;
  onChangeRate: (rate: number) => void;
};

export default function SpeechPanel({
  state,
  rate,
  currentSelectionText,
  pdfInfo,
  onExtractVisiblePdfText,
  onReadText,
  onPause,
  onResume,
  onStop,
  onDismissError,
  onChangeRate,
}: SpeechPanelProps) {
  const [customText, setCustomText] = useState('');

  const textToPlay = currentSelectionText?.trim() || customText.trim();

  return (
    <div className="ne-panel-stack">
      <div>
        <h2 className="ne-panel-title">Read Aloud</h2>
        <p className="ne-panel-subtitle">
          Select text on the page or enter text below to listen locally.
        </p>
      </div>

      {pdfInfo.kind !== 'not-pdf' && (
        <div className="ne-pdf-banner" role="note">
          <strong>PDF Reading Support</strong>
          <span>{pdfInfo.message}</span>
          {pdfInfo.kind === 'dom-text-layer' && (
            <button
              type="button"
              className="ne-btn ne-btn-secondary"
              onClick={() => {
                const extracted = onExtractVisiblePdfText();
                if (extracted) {
                  setCustomText(extracted);
                }
              }}
            >
              Load visible PDF text ({pdfInfo.extractedCharCount.toLocaleString()} chars)
            </button>
          )}
        </div>
      )}

      {state.status === 'error' && (
        <div role="alert" className="ne-error-box">
          <p className="ne-error-msg">{state.message}</p>
          <button type="button" className="ne-btn ne-btn-ghost" onClick={onDismissError}>
            Dismiss
          </button>
        </div>
      )}

      <div className="ne-control">
        <div className="ne-control-head">
          <label htmlFor="ne-panel-speech-rate">Reading speed</label>
          <span className="ne-value-pill">{rate}×</span>
        </div>
        <select
          id="ne-panel-speech-rate"
          className="ne-select"
          value={rate}
          onChange={(event) => onChangeRate(Number(event.currentTarget.value))}
        >
          <option value="0.75">0.75× (Slower)</option>
          <option value="1">1× (Normal)</option>
          <option value="1.25">1.25× (Faster)</option>
          <option value="1.5">1.5× (Fast)</option>
        </select>
      </div>

      {currentSelectionText ? (
        <div className="ne-hint-box">
          <strong>Selected on page:</strong>{' '}
          {currentSelectionText.length > 140
            ? `${currentSelectionText.slice(0, 140)}…`
            : currentSelectionText}
        </div>
      ) : (
        <div className="ne-control">
          <label htmlFor="ne-speech-input">Text to read</label>
          <textarea
            id="ne-speech-input"
            className="ne-textarea"
            rows={4}
            placeholder="Select text on the webpage, or paste text here..."
            value={customText}
            onChange={(event) => setCustomText(event.currentTarget.value)}
          />
        </div>
      )}

      <div className="ne-result-actions">
        {state.status === 'speaking' ? (
          <button type="button" className="ne-btn ne-btn-primary" onClick={onPause}>
            Pause
          </button>
        ) : state.status === 'paused' ? (
          <button type="button" className="ne-btn ne-btn-primary" onClick={onResume}>
            Resume
          </button>
        ) : (
          <button
            type="button"
            className="ne-btn ne-btn-primary"
            disabled={!textToPlay}
            onClick={() => onReadText(textToPlay)}
          >
            {currentSelectionText ? 'Read selection' : 'Play text'}
          </button>
        )}

        {(state.status === 'speaking' || state.status === 'paused') && (
          <button type="button" className="ne-btn ne-btn-secondary" onClick={onStop}>
            Stop
          </button>
        )}
      </div>
    </div>
  );
}
