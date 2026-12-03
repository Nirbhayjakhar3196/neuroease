import { useEffect, useState } from 'react';
import type { ExplainData, VocabularyData } from '@neuroease/contracts';
import type { TextActionState } from '../../selection/TextActionResult';
import type { PdfDocumentInfo } from '../../services/pdfService';
import { analyzeWordSyllables } from '../../services/syllableService';
import SyllableBreakdown from '../components/SyllableBreakdown';

const MAX_UNDERSTAND_CHARS = 8000;

type UnderstandPanelProps = {
  mode: 'explain' | 'vocabulary';
  currentSelectionText: string | null;
  lastResult: TextActionState | null;
  authenticated: boolean;
  syllableEnabled: boolean;
  pdfInfo: PdfDocumentInfo;
  onToggleSyllables: () => void;
  onExtractVisiblePdfText: () => string;
  onRunAction: (mode: 'explain' | 'vocabulary', text: string) => void;
  onReadAloud: (text: string) => void;
  onSaveToLibrary: (input: {
    itemType: 'explanation' | 'vocabulary';
    title: string;
    originalContent: string;
    processedContent: string;
  }) => Promise<{ ok: boolean; message: string }>;
};

export default function UnderstandPanel({
  mode,
  currentSelectionText,
  lastResult,
  authenticated,
  syllableEnabled,
  pdfInfo,
  onToggleSyllables,
  onExtractVisiblePdfText,
  onRunAction,
  onReadAloud,
  onSaveToLibrary,
}: UnderstandPanelProps) {
  const [manualInput, setManualInput] = useState('');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    setSaveMessage(null);
  }, [mode, lastResult?.requestId]);

  const isExplain = mode === 'explain';
  const title = isExplain ? 'Explain' : 'Vocabulary';
  const activeText = currentSelectionText?.trim() || manualInput.trim();
  const matchingResult =
    lastResult && lastResult.action === mode ? lastResult : null;

  async function saveResult(data: ExplainData | VocabularyData): Promise<void> {
    setSaveMessage('Saving...');
    if ('explanation' in data) {
      const processed = data.keyPoints.length
        ? `${data.explanation}\n\nKey points:\n${data.keyPoints.map((p) => `• ${p}`).join('\n')}`
        : data.explanation;
      const res = await onSaveToLibrary({
        itemType: 'explanation',
        title: data.originalText.slice(0, 80),
        originalContent: data.originalText,
        processedContent: processed,
      });
      setSaveMessage(res.message);
      return;
    }

    const processed = data.words
      .map(
        (w) =>
          `${w.word}: ${w.definition}\nIn this passage: ${w.contextMeaning}${
            w.example ? `\nExample: ${w.example}` : ''
          }`,
      )
      .join('\n\n');
    const res = await onSaveToLibrary({
      itemType: 'vocabulary',
      title: data.words[0]?.word ?? data.originalText.slice(0, 60),
      originalContent: data.originalText,
      processedContent: processed || 'No difficult terms identified.',
    });
    setSaveMessage(res.message);
  }

  return (
    <div className="ne-panel-stack">
      <div>
        <h2 className="ne-panel-title">{title}</h2>
        <p className="ne-panel-subtitle">
          {isExplain
            ? 'Highlight any passage on the page—or submit text below—for a clear, plain-language explanation.'
            : 'Highlight text on the page—or submit text below—to unpack unfamiliar terms in context.'}
        </p>
      </div>

      {pdfInfo.kind !== 'not-pdf' && (
        <div className="ne-pdf-banner" role="note">
          <strong>PDF Support</strong>
          <span>{pdfInfo.message}</span>
          {pdfInfo.kind === 'dom-text-layer' && !currentSelectionText && (
            <button
              type="button"
              className="ne-btn ne-btn-secondary"
              onClick={() => {
                const text = onExtractVisiblePdfText();
                if (text) {
                  setManualInput(text);
                }
              }}
            >
              Load visible PDF text
            </button>
          )}
        </div>
      )}

      {!isExplain && (
        <div className="ne-toggle-row">
          <div className="ne-toggle-copy">
            <strong>Syllable assistance</strong>
            <span>Show syllable groups and pronunciation for single words.</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={syllableEnabled}
            aria-label="Syllable assistance"
            className={`ne-switch ${syllableEnabled ? 'is-on' : ''}`}
            onClick={onToggleSyllables}
          >
            <span>{syllableEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>
      )}

      {currentSelectionText ? (
        <div className="ne-hint-box">
          <strong>Page selection ready:</strong>{' '}
          {currentSelectionText.length > 140
            ? `${currentSelectionText.slice(0, 140)}…`
            : currentSelectionText}
        </div>
      ) : (
        <div className="ne-control">
          <label htmlFor={`ne-${mode}-input`}>
            Text to analyse (up to {MAX_UNDERSTAND_CHARS.toLocaleString()} characters)
          </label>
          <textarea
            id={`ne-${mode}-input`}
            className="ne-textarea"
            rows={3}
            placeholder="Select text on the webpage or paste a passage here..."
            value={manualInput}
            onChange={(event) => setManualInput(event.currentTarget.value)}
          />
        </div>
      )}

      {activeText.length > MAX_UNDERSTAND_CHARS && (
        <div className="ne-error-box" role="alert">
          Explain and Vocabulary support up to {MAX_UNDERSTAND_CHARS.toLocaleString()}{' '}
          characters. Select a shorter passage before submitting.
        </div>
      )}

      <button
        type="button"
        className="ne-btn ne-btn-primary"
        disabled={
          !activeText ||
          activeText.length > MAX_UNDERSTAND_CHARS ||
          matchingResult?.status === 'loading'
        }
        onClick={() => onRunAction(mode, activeText)}
      >
        {matchingResult?.status === 'loading'
          ? 'Analysing...'
          : `${title} ${currentSelectionText ? 'selection' : 'text'}`}
      </button>

      {!isExplain &&
        activeText &&
        analyzeWordSyllables(activeText).status !== 'multi-word' && (
          <SyllableBreakdown
            word={activeText}
            enabled={syllableEnabled}
            onPronounce={onReadAloud}
          />
        )}

      {matchingResult?.status === 'error' && (
        <div role="alert" className="ne-error-box">
          <p className="ne-error-msg">{matchingResult.message}</p>
        </div>
      )}

      {matchingResult?.status === 'success' &&
        matchingResult.payload.action === 'explain' && (
          <div className="ne-drawer-result">
            {matchingResult.payload.data.insufficientContext && (
              <div className="ne-warn-box" role="note">
                <strong>Limited context:</strong> The passage contains unresolved references.
              </div>
            )}
            <p className="ne-explain-text">{matchingResult.payload.data.explanation}</p>
            {matchingResult.payload.data.keyPoints.length > 0 && (
              <div className="ne-keypoints">
                <p className="ne-section-label">KEY POINTS</p>
                <ul>
                  {matchingResult.payload.data.keyPoints.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="ne-result-actions">
              <button
                type="button"
                className="ne-btn ne-btn-secondary"
                onClick={() => {
                  if (matchingResult.payload.action === 'explain') {
                    onReadAloud(matchingResult.payload.data.explanation);
                  }
                }}
              >
                Read Aloud
              </button>
              <button
                type="button"
                className="ne-btn ne-btn-secondary"
                onClick={() => {
                  if (matchingResult.payload.action === 'explain') {
                    void saveResult(matchingResult.payload.data);
                  }
                }}
                title={authenticated ? 'Save to Library' : 'Sign in required'}
              >
                Save
              </button>
            </div>
            {saveMessage && <p className="ne-muted-text">{saveMessage}</p>}
          </div>
        )}

      {matchingResult?.status === 'success' &&
        matchingResult.payload.action === 'vocabulary' && (
          <div className="ne-drawer-result">
            {matchingResult.payload.data.insufficientContext && (
              <div className="ne-warn-box" role="note">
                <strong>Limited context:</strong> Some terms may depend on surrounding context.
              </div>
            )}
            {matchingResult.payload.data.words.length === 0 ? (
              <p className="ne-muted-text">
                No difficult or technical terms found in this passage.
              </p>
            ) : (
              <div className="ne-vocab-list">
                {matchingResult.payload.data.words.map((entry, idx) => {
                  const sameAsTopWord =
                    activeText &&
                    analyzeWordSyllables(activeText).status !== 'multi-word' &&
                    entry.word.trim().toLowerCase() ===
                      activeText.trim().replace(/^[^A-Za-z-]+|[^A-Za-z-]+$/g, '').toLowerCase();

                  return (
                    <article key={`${entry.word}-${idx}`} className="ne-vocab-card">
                      <div className="ne-vocab-head">
                        <strong>{entry.word}</strong>
                        <button
                          type="button"
                          className="ne-link-btn"
                          onClick={() => onReadAloud(`${entry.word}. ${entry.definition}`)}
                        >
                          Listen
                        </button>
                      </div>
                      {!sameAsTopWord && (
                        <SyllableBreakdown
                          word={entry.word}
                          enabled={syllableEnabled}
                          onPronounce={onReadAloud}
                        />
                      )}
                      <p className="ne-vocab-def">{entry.definition}</p>
                      <p className="ne-vocab-ctx">
                        <span>In context:</span> {entry.contextMeaning}
                      </p>
                      {entry.example && (
                        <p className="ne-vocab-ex">
                          <span>Example:</span> {entry.example}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
            {matchingResult.payload.data.words.length > 0 && (
              <div className="ne-result-actions">
                <button
                  type="button"
                  className="ne-btn ne-btn-secondary"
                  onClick={() => {
                    if (matchingResult.payload.action === 'vocabulary') {
                      void saveResult(matchingResult.payload.data);
                    }
                  }}
                >
                  Save to Library
                </button>
              </div>
            )}
            {saveMessage && <p className="ne-muted-text">{saveMessage}</p>}
          </div>
        )}
    </div>
  );
}
