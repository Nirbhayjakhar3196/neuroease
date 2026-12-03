export type SpeechState =
  | { status: 'idle' }
  | { status: 'speaking'; text: string }
  | { status: 'paused'; text: string }
  | { status: 'error'; message: string };

type SpeechPlayerProps = {
  state: SpeechState;
  rate: number;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onDismissError: () => void;
  onChangeRate: (rate: number) => void;
};

export default function SpeechPlayer({
  state,
  rate,
  onPause,
  onResume,
  onStop,
  onDismissError,
  onChangeRate,
}: SpeechPlayerProps) {
  if (state.status === 'idle') return null;

  return (
    <section
      className="ne-speech-player"
      aria-label="Read aloud player"
      aria-live="polite"
    >
      <div className="ne-speech-top">
        <div className="ne-speech-status-row">
          <strong className="ne-speech-title">Read Aloud</strong>
          <span
            role="status"
            className={`ne-badge ${
              state.status === 'error'
                ? 'ne-badge-red'
                : state.status === 'paused'
                  ? 'ne-badge-amber'
                  : 'ne-badge-indigo'
            }`}
          >
            {state.status === 'speaking'
              ? 'Speaking'
              : state.status === 'paused'
                ? 'Paused'
                : 'Error'}
          </span>
        </div>

        <button
          type="button"
          className="ne-icon-btn"
          onClick={state.status === 'error' ? onDismissError : onStop}
          aria-label={state.status === 'error' ? 'Dismiss speech error' : 'Stop and close player'}
          title={state.status === 'error' ? 'Dismiss' : 'Close'}
        >
          ×
        </button>
      </div>

      {state.status === 'error' ? (
        <div role="alert" className="ne-speech-error">
          <p>{state.message}</p>
          <button type="button" className="ne-btn ne-btn-ghost" onClick={onDismissError}>
            Dismiss
          </button>
        </div>
      ) : (
        <>
          <p className="ne-speech-snippet">
            {state.text.length > 90 ? `${state.text.slice(0, 90)}…` : state.text}
          </p>

          <div className="ne-speech-controls">
            {state.status === 'speaking' ? (
              <button type="button" className="ne-btn ne-btn-primary" onClick={onPause}>
                Pause
              </button>
            ) : (
              <button type="button" className="ne-btn ne-btn-primary" onClick={onResume}>
                Resume
              </button>
            )}

            <button type="button" className="ne-btn ne-btn-secondary" onClick={onStop}>
              Stop
            </button>

            <label className="ne-sr-only" htmlFor="ne-mini-speech-rate">
              Reading speed
            </label>
            <select
              id="ne-mini-speech-rate"
              className="ne-select-compact"
              value={rate}
              onChange={(event) => onChangeRate(Number(event.currentTarget.value))}
            >
              <option value="0.75">0.75×</option>
              <option value="1">1×</option>
              <option value="1.25">1.25×</option>
              <option value="1.5">1.5×</option>
            </select>
          </div>
        </>
      )}
    </section>
  );
}
