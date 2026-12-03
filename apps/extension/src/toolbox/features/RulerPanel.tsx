import type { RulerState } from '../../reading/readingRuler';
import { ArrowDownIcon, ArrowUpIcon } from '../components/Icons';

type RulerPanelProps = {
  state: RulerState;
  onToggle: () => void;
  onMove: (deltaPx: number) => void;
  onChangeHeight: (height: number) => void;
  onChangeOpacity: (opacity: number) => void;
};

export default function RulerPanel({
  state,
  onToggle,
  onMove,
  onChangeHeight,
  onChangeOpacity,
}: RulerPanelProps) {
  return (
    <div className="ne-panel-stack">
      <div className="ne-row-between">
        <div>
          <h2 className="ne-panel-title">Reading Ruler</h2>
          <p className="ne-panel-subtitle">
            Fixed horizontal window; webpage scrolls smoothly underneath.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={state.active}
          className={`ne-switch ${state.active ? 'is-on' : ''}`}
          onClick={onToggle}
        >
          <span>{state.active ? 'On' : 'Off'}</span>
        </button>
      </div>

      <div className="ne-control">
        <span className="ne-field-label">Window position</span>
        <div className="ne-two-col">
          <button
            type="button"
            className="ne-btn ne-btn-secondary"
            disabled={!state.active}
            onClick={() => onMove(-24)}
          >
            <ArrowUpIcon />
            <span>Move up</span>
          </button>

          <button
            type="button"
            className="ne-btn ne-btn-secondary"
            disabled={!state.active}
            onClick={() => onMove(24)}
          >
            <ArrowDownIcon />
            <span>Move down</span>
          </button>
        </div>
      </div>

      <div className="ne-control">
        <div className="ne-control-head">
          <label htmlFor="ne-ruler-height">Window height</label>
          <span className="ne-value-pill">{state.height}px</span>
        </div>
        <div className="ne-stepper-row">
          <button
            type="button"
            className="ne-step-btn"
            aria-label="Decrease reading window height"
            onClick={() => onChangeHeight(state.height - 8)}
          >
            −
          </button>
          <input
            id="ne-ruler-height"
            type="range"
            min="24"
            max="160"
            step="4"
            value={state.height}
            onChange={(event) => onChangeHeight(Number(event.currentTarget.value))}
          />
          <button
            type="button"
            className="ne-step-btn"
            aria-label="Increase reading window height"
            onClick={() => onChangeHeight(state.height + 8)}
          >
            +
          </button>
        </div>
      </div>

      <div className="ne-control">
        <div className="ne-control-head">
          <label htmlFor="ne-ruler-opacity">Overlay dimming</label>
          <span className="ne-value-pill">{Math.round(state.opacity * 100)}%</span>
        </div>
        <div className="ne-stepper-row">
          <button
            type="button"
            className="ne-step-btn"
            aria-label="Decrease overlay opacity"
            onClick={() => onChangeOpacity(state.opacity - 0.05)}
          >
            −
          </button>
          <input
            id="ne-ruler-opacity"
            type="range"
            min="0.1"
            max="0.8"
            step="0.05"
            value={state.opacity}
            onChange={(event) => onChangeOpacity(Number(event.currentTarget.value))}
          />
          <button
            type="button"
            className="ne-step-btn"
            aria-label="Increase overlay opacity"
            onClick={() => onChangeOpacity(state.opacity + 0.05)}
          >
            +
          </button>
        </div>
      </div>

      <div className="ne-hint-box" role="note">
        <strong>Keyboard control:</strong> Press <kbd>Alt</kbd> + <kbd>Shift</kbd> +{' '}
        <kbd>↑</kbd>/<kbd>↓</kbd> while reading to shift the window without moving your mouse.
      </div>
    </div>
  );
}
