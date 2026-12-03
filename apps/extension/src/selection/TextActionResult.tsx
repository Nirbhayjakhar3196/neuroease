import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type {
  ActionMapExtractionResult,
  ExplainData,
  VocabularyData,
} from '@neuroease/contracts';
import type { SelectionAiAction } from './SelectionToolbar';
import { analyzeWordSyllables } from '../services/syllableService';
import SyllableBreakdown from '../toolbox/components/SyllableBreakdown';

export type TextActionData =
  | { action: 'explain'; data: ExplainData }
  | { action: 'vocabulary'; data: VocabularyData }
  | { action: 'actionmap'; data: ActionMapExtractionResult };

export type TextActionState =
  | {
      status: 'loading';
      action: SelectionAiAction;
      selectedText: string;
      requestId: string;
    }
  | {
      status: 'success';
      action: SelectionAiAction;
      selectedText: string;
      requestId: string;
      payload: TextActionData;
    }
  | {
      status: 'error';
      action: SelectionAiAction;
      selectedText: string;
      requestId: string;
      message: string;
    };

type TextActionResultProps = {
  state: TextActionState;
  rect: DOMRect;
  authenticated: boolean;
  syllableEnabled: boolean;
  onToggleSyllables: () => void;
  onClose: () => void;
  onRetry: () => void;
  onReadAloud: (text: string) => void;
  onSaveToLibrary: (input: {
    itemType: 'explanation' | 'vocabulary';
    title: string;
    originalContent: string;
    processedContent: string;
  }) => Promise<{ ok: boolean; message: string }>;
  onOpenActionMapDrawer: (extraction: ActionMapExtractionResult, selectedText: string) => void;
};

const ACTION_TITLES: Record<SelectionAiAction, string> = {
  explain: 'Explain',
  vocabulary: 'Vocabulary',
  actionmap: 'ActionMap',
};

export default function TextActionResult({
  state,
  rect,
  authenticated,
  syllableEnabled,
  onToggleSyllables,
  onClose,
  onRetry,
  onReadAloud,
  onSaveToLibrary,
  onOpenActionMapDrawer,
}: TextActionResultProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [coords, setCoords] = useState({ left: 16, top: 16 });
  const [copied, setCopied] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    status: 'idle' | 'saving' | 'saved' | 'error';
    message?: string;
  }>({ status: 'idle' });

  useEffect(() => {
    setCopied(false);
    setSaveFeedback({ status: 'idle' });
  }, [state.requestId, state.status]);

  useLayoutEffect(() => {
    const el = cardRef.current;
    const width = el?.offsetWidth ?? 380;
    const height = el?.offsetHeight ?? 360;
    const margin = 12;

    const maxLeft = Math.max(margin, window.innerWidth - width - 64);
    const left = Math.max(margin, Math.min(rect.left, maxLeft));

    const fitsBelow = rect.bottom + height + margin <= window.innerHeight;
    const rawTop = fitsBelow
      ? rect.bottom + 10
      : Math.max(margin, rect.top - height - 10);
    const top = Math.max(
      margin,
      Math.min(rawTop, window.innerHeight - height - margin),
    );

    setCoords({ left, top });
  }, [rect, state.status, showSource]);

  function getCopyableSummary(): string {
    if (state.status !== 'success') return '';
    if (state.payload.action === 'explain') {
      const { explanation, keyPoints } = state.payload.data;
      return keyPoints.length
        ? `${explanation}\n\nKey points:\n${keyPoints.map((p) => `- ${p}`).join('\n')}`
        : explanation;
    }
    if (state.payload.action === 'vocabulary') {
      return state.payload.data.words
        .map((w) => `${w.word}: ${w.definition} (In context: ${w.contextMeaning})`)
        .join('\n\n');
    }
    return state.payload.data.requirements
      .map((r) => `- [${r.mandatory ? 'Required' : 'Optional'}] ${r.description}`)
      .join('\n');
  }

  async function handleCopy(): Promise<void> {
    const text = getCopyableSummary();
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard API may be blocked in restricted contexts.
    }
  }

  async function handleSave(): Promise<void> {
    if (state.status !== 'success' || state.payload.action === 'actionmap') return;
    setSaveFeedback({ status: 'saving' });

    if (state.payload.action === 'explain') {
      const { explanation, keyPoints, originalText } = state.payload.data;
      const processed = keyPoints.length
        ? `${explanation}\n\nKey points:\n${keyPoints.map((p) => `• ${p}`).join('\n')}`
        : explanation;

      const res = await onSaveToLibrary({
        itemType: 'explanation',
        title: originalText.slice(0, 80),
        originalContent: originalText,
        processedContent: processed,
      });

      setSaveFeedback({
        status: res.ok ? 'saved' : 'error',
        message: res.message,
      });
      return;
    }

    const { words, originalText } = state.payload.data;
    const processed = words
      .map(
        (w) =>
          `${w.word}: ${w.definition}\nIn this passage: ${w.contextMeaning}${
            w.example ? `\nExample: ${w.example}` : ''
          }`,
      )
      .join('\n\n');

    const res = await onSaveToLibrary({
      itemType: 'vocabulary',
      title: words[0]?.word ?? originalText.slice(0, 60),
      originalContent: originalText,
      processedContent: processed || 'No difficult terms identified.',
    });

    setSaveFeedback({
      status: res.ok ? 'saved' : 'error',
      message: res.message,
    });
  }

  const title = ACTION_TITLES[state.action];

  return (
    <section
      ref={cardRef}
      role="dialog"
      aria-label={`NeuroEase ${title} result`}
      aria-live="polite"
      className="ne-result-card"
      style={{ left: coords.left, top: coords.top }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <header className="ne-result-header">
        <div className="ne-result-title-group">
          <span className="ne-badge ne-badge-indigo">{title}</span>
          {state.status === 'success' && state.payload.action === 'actionmap' && (
            <span className="ne-badge ne-badge-amber">Preview · Not saved</span>
          )}
        </div>

        <button
          type="button"
          className="ne-icon-btn"
          onClick={onClose}
          aria-label={`Close ${title} result`}
          title="Close"
        >
          ×
        </button>
      </header>

      <div className="ne-result-source">
        <div className="ne-row-between">
          <button
            type="button"
            className="ne-link-btn"
            onClick={() => setShowSource((prev) => !prev)}
            aria-expanded={showSource}
          >
            {showSource ? 'Hide selected text' : 'Show selected text'} ({state.selectedText.length} chars)
          </button>

          {state.action === 'vocabulary' && (
            <button
              type="button"
              role="switch"
              aria-checked={syllableEnabled}
              aria-label="Syllable assistance"
              className={`ne-mini-btn ${syllableEnabled ? 'is-active' : ''}`}
              onClick={onToggleSyllables}
            >
              Syllables: {syllableEnabled ? 'On' : 'Off'}
            </button>
          )}
        </div>
        {showSource && <div className="ne-source-box">{state.selectedText}</div>}
      </div>

      {state.action === 'vocabulary' &&
        analyzeWordSyllables(state.selectedText).status !== 'multi-word' && (
          <div style={{ marginBottom: 10 }}>
            <SyllableBreakdown
              word={state.selectedText}
              enabled={syllableEnabled}
              onPronounce={onReadAloud}
            />
          </div>
        )}

      {state.status === 'loading' && (
        <div role="status" className="ne-status-block">
          <div className="ne-spinner" aria-hidden="true" />
          <p>
            {state.action === 'explain' && 'Generating clear explanation...'}
            {state.action === 'vocabulary' && 'Analysing key vocabulary in context...'}
            {state.action === 'actionmap' && 'Extracting requirements and source quotes...'}
          </p>
        </div>
      )}

      {state.status === 'error' && (
        <div role="alert" className="ne-error-box">
          <p className="ne-error-title">Could not complete {title}</p>
          <p className="ne-error-msg">{state.message}</p>
          <div className="ne-result-actions">
            <button type="button" className="ne-btn ne-btn-primary" onClick={onRetry}>
              Retry
            </button>
            <button type="button" className="ne-btn ne-btn-ghost" onClick={onClose}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      {state.status === 'success' && state.payload.action === 'explain' && (
        <div className="ne-result-body">
          {state.payload.data.insufficientContext && (
            <div className="ne-warn-box" role="note">
              <strong>Limited context:</strong> The selected passage has unresolved references or missing context. Review carefully.
            </div>
          )}

          <p className="ne-explain-text">{state.payload.data.explanation}</p>

          {state.payload.data.keyPoints.length > 0 && (
            <div className="ne-keypoints">
              <p className="ne-section-label">KEY POINTS</p>
              <ul>
                {state.payload.data.keyPoints.map((point, idx) => (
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
                if (state.payload.action === 'explain') {
                  onReadAloud(state.payload.data.explanation);
                }
              }}
            >
              Read Aloud
            </button>
            <button type="button" className="ne-btn ne-btn-secondary" onClick={() => void handleCopy()}>
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              className="ne-btn ne-btn-primary"
              disabled={saveFeedback.status === 'saving' || saveFeedback.status === 'saved'}
              onClick={() => void handleSave()}
              title={authenticated ? 'Save to Learning Library' : 'Sign in required to save'}
            >
              {saveFeedback.status === 'saving'
                ? 'Saving...'
                : saveFeedback.status === 'saved'
                  ? 'Saved'
                  : 'Save'}
            </button>
          </div>

          {saveFeedback.message && (
            <p className={saveFeedback.status === 'error' ? 'ne-inline-err' : 'ne-inline-ok'}>
              {saveFeedback.message}
            </p>
          )}
        </div>
      )}

      {state.status === 'success' && state.payload.action === 'vocabulary' && (
        <div className="ne-result-body">
          {state.payload.data.insufficientContext && (
            <div className="ne-warn-box" role="note">
              <strong>Limited context:</strong> Some terms may need surrounding context to disambiguate.
            </div>
          )}

          {state.payload.data.words.length === 0 ? (
            <p className="ne-muted-text">
              No difficult or technical terms were flagged in this selection.
            </p>
          ) : (
            <div className="ne-vocab-list">
              {state.payload.data.words.map((entry, idx) => {
                const sameAsTopWord =
                  analyzeWordSyllables(state.selectedText).status !== 'multi-word' &&
                  entry.word.trim().toLowerCase() ===
                    state.selectedText.trim().replace(/^[^A-Za-z-]+|[^A-Za-z-]+$/g, '').toLowerCase();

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
                      <span>In this passage:</span> {entry.contextMeaning}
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

          {state.payload.data.words.length > 0 && (
            <div className="ne-result-actions">
              <button type="button" className="ne-btn ne-btn-secondary" onClick={() => void handleCopy()}>
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                className="ne-btn ne-btn-primary"
                disabled={saveFeedback.status === 'saving' || saveFeedback.status === 'saved'}
                onClick={() => void handleSave()}
              >
                {saveFeedback.status === 'saving'
                  ? 'Saving...'
                  : saveFeedback.status === 'saved'
                    ? 'Saved'
                    : 'Save to Library'}
              </button>
            </div>
          )}

          {saveFeedback.message && (
            <p className={saveFeedback.status === 'error' ? 'ne-inline-err' : 'ne-inline-ok'}>
              {saveFeedback.message}
            </p>
          )}
        </div>
      )}

      {state.status === 'success' && state.payload.action === 'actionmap' && (
        <div className="ne-result-body">
          <h3 className="ne-am-title">{state.payload.data.suggestedTitle}</h3>
          <p className="ne-explain-text">{state.payload.data.summary}</p>

          {state.payload.data.ambiguities.length > 0 && (
            <div className="ne-warn-box" role="note">
              <strong>Ambiguities detected ({state.payload.data.ambiguities.length}):</strong>
              <ul className="ne-compact-list">
                {state.payload.data.ambiguities.slice(0, 3).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="ne-am-list">
            {state.payload.data.requirements.slice(0, 4).map((req, idx) => (
              <div key={req.id ?? idx} className="ne-am-item">
                <div className="ne-am-tags">
                  <span className="ne-tag">{req.type}</span>
                  <span className={req.mandatory ? 'ne-tag ne-tag-req' : 'ne-tag'}>
                    {req.mandatory ? 'Mandatory' : 'Optional'}
                  </span>
                  {req.deadline?.raw && (
                    <span className="ne-tag ne-tag-date">Due: {req.deadline.raw}</span>
                  )}
                  {req.quantity !== null && (
                    <span className="ne-tag">
                      {req.quantity}
                      {req.unit ? ` ${req.unit}` : ''}
                    </span>
                  )}
                </div>
                <p className="ne-am-desc">{req.description}</p>
                <blockquote className="ne-am-quote">“{req.sourceQuote}”</blockquote>
                {req.ambiguity?.isAmbiguous && (
                  <p className="ne-am-flag">Verify: {req.ambiguity.reason}</p>
                )}
              </div>
            ))}
          </div>

          {state.payload.data.requirements.length > 4 && (
            <p className="ne-muted-text">
              +{state.payload.data.requirements.length - 4} more requirements extracted.
            </p>
          )}

          <p className="ne-muted-text">
            AI extraction may miss nuances—review requirements against the source quotes.
          </p>

          <div className="ne-result-actions">
            <button
              type="button"
              className="ne-btn ne-btn-primary"
              onClick={() => {
                if (state.payload.action === 'actionmap') {
                  onOpenActionMapDrawer(state.payload.data, state.selectedText);
                }
              }}
            >
              Review in ActionMap ({state.payload.data.requirements.length})
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
