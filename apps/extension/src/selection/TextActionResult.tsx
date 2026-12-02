
import { useEffect, useState } from 'react';

export type TextAction = 'Explain' | 'Simplify';

export type TextActionState =
  | {
      status: 'loading';
      action: TextAction;
      selectedText: string;
    }
  | {
      status: 'success';
      action: TextAction;
      selectedText: string;
      resultText: string;
    }
  | {
      status: 'error';
      action: TextAction;
      selectedText: string;
      message: string;
    };

type TextActionResultProps = {
  state: TextActionState;
  rect: DOMRect;
  onClose: () => void;
  onRetry: () => void;
};

export default function TextActionResult({
  state,
  rect,
  onClose,
  onRetry,
}: TextActionResultProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [state.action, state.selectedText, state.status]);

  const cardWidth = 340;
  const cardHeight = 260;
  const margin = 12;

  const left = Math.max(
    margin,
    Math.min(rect.left, window.innerWidth - cardWidth - margin),
  );

  const top =
    rect.bottom + cardHeight + margin <= window.innerHeight
      ? rect.bottom + margin
      : Math.max(margin, rect.top - cardHeight - margin);

  async function handleCopy() {
    if (state.status !== 'success') return;

    try {
      await navigator.clipboard.writeText(state.resultText);
      setCopied(true);
    } catch (error) {
      console.error('NeuroEase: Could not copy result', error);
    }
  }

  const isExplain = state.action === 'Explain';
  const actionLabel = state.action;

  return (
    <section
      role="dialog"
      aria-label={`${actionLabel} result`}
      aria-live="polite"
      style={{
        position: 'fixed',
        left,
        top,
        width: `min(${cardWidth}px, calc(100vw - 24px))`,
        maxHeight: 'min(360px, calc(100vh - 24px))',
        overflowY: 'auto',
        boxSizing: 'border-box',
        padding: 16,
        background: '#ffffff',
        color: '#172033',
        border: '1px solid #dedcfb',
        borderRadius: 14,
        boxShadow: '0 8px 32px #0003',
        zIndex: 2147483647,
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
      >
        <strong style={{ fontSize: 15 }}>
          NeuroEase · {actionLabel}
        </strong>

        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${actionLabel.toLowerCase()} result`}
          style={{
            border: 0,
            background: 'transparent',
            fontSize: 21,
            cursor: 'pointer',
            color: '#62677a',
          }}
        >
          ×
        </button>
      </header>

      <div style={{ marginBottom: 14 }}>
        <p style={labelStyle}>SELECTED TEXT</p>
        <div style={sourceStyle}>{state.selectedText}</div>
      </div>

      {state.status === 'loading' && (
        <div role="status">
          <p style={labelStyle}>
            {isExplain ? 'EXPLANATION' : 'SIMPLIFIED TEXT'}
          </p>
          <p style={bodyStyle}>
            {isExplain
              ? 'Generating an explanation...'
              : 'Simplifying the selected text...'}
          </p>
        </div>
      )}

      {state.status === 'success' && (
        <div>
          <p style={labelStyle}>
            {isExplain ? 'SIMPLE EXPLANATION' : 'SIMPLIFIED VERSION'}
          </p>

          <p style={bodyStyle}>{state.resultText}</p>

          <button
            type="button"
            onClick={handleCopy}
            style={actionStyle}
          >
            {copied ? 'Copied!' : `Copy ${actionLabel.toLowerCase()} result`}
          </button>
        </div>
      )}

      {state.status === 'error' && (
        <div role="alert">
          <p style={labelStyle}>SOMETHING WENT WRONG</p>
          <p style={bodyStyle}>{state.message}</p>

          <button
            type="button"
            onClick={onRetry}
            style={actionStyle}
          >
            Try again
          </button>
        </div>
      )}
    </section>
  );
}

const labelStyle: React.CSSProperties = {
  margin: '0 0 7px',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.7px',
  color: '#77758e',
};

const sourceStyle: React.CSSProperties = {
  padding: 10,
  borderRadius: 8,
  background: '#f3f2fa',
  fontSize: 12,
  lineHeight: 1.5,
  color: '#45445a',
  maxHeight: 90,
  overflowY: 'auto',
};

const bodyStyle: React.CSSProperties = {
  margin: '0 0 12px',
  fontSize: 13,
  lineHeight: 1.6,
  color: '#33384a',
};

const actionStyle: React.CSSProperties = {
  padding: '8px 12px',
  border: 0,
  borderRadius: 8,
  background: '#5145cd',
  color: '#ffffff',
  cursor: 'pointer',
  fontSize: 12,
  fontWeight: 600,
};
