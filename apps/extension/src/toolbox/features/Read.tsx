
import type { ReadingPreferences } from '../../reading/readingEngine';

type ReadProps = {
  preferences: ReadingPreferences;
  onChange: (preferences: ReadingPreferences) => void;
  onApply: () => void;
  onReset: () => void;
  rulerActive: boolean;
  onToggleRuler: () => void;
};

export default function Read({
  preferences,
  onChange,
  onApply,
  onReset,
  rulerActive,
  onToggleRuler,
}: ReadProps) {
  return (
    <div className="read-controls">
      <h2>Reading appearance</h2>

      <p className="read-description">
        Adjust how text appears on supported webpages.
      </p>

      <div className="read-control">
        <label htmlFor="read-font-size">
          Font size: {preferences.fontSize}px
        </label>

        <input
          id="read-font-size"
          type="range"
          min="12"
          max="32"
          step="1"
          value={preferences.fontSize}
          onChange={(event) =>
            onChange({
              ...preferences,
              fontSize: Number(event.currentTarget.value),
            })
          }
        />
      </div>

      <div className="read-control">
        <label htmlFor="read-line-height">
          Line spacing: {preferences.lineHeight.toFixed(1)}
        </label>

        <input
          id="read-line-height"
          type="range"
          min="1"
          max="2.5"
          step="0.1"
          value={preferences.lineHeight}
          onChange={(event) =>
            onChange({
              ...preferences,
              lineHeight: Number(event.currentTarget.value),
            })
          }
        />
      </div>

      <div className="read-control">
        <label htmlFor="read-letter-spacing">
          Letter spacing: {preferences.letterSpacing.toFixed(1)}px
        </label>

        <input
          id="read-letter-spacing"
          type="range"
          min="0"
          max="3"
          step="0.1"
          value={preferences.letterSpacing}
          onChange={(event) =>
            onChange({
              ...preferences,
              letterSpacing: Number(event.currentTarget.value),
            })
          }
        />
      </div>

      <div className="read-control">
        <label htmlFor="read-font-family">Font family</label>

        <select
          id="read-font-family"
          value={preferences.fontFamily}
          onChange={(event) =>
            onChange({
              ...preferences,
              fontFamily: event.currentTarget.value,
            })
          }
        >
          <option value="Arial, sans-serif">Arial</option>
          <option value="Georgia, serif">Georgia</option>
          <option value="Verdana, sans-serif">Verdana</option>
          <option value="Trebuchet MS, sans-serif">
            Trebuchet MS
          </option>
          <option value="system-ui, sans-serif">System default</option>
        </select>
      </div>

      <div className="read-ruler">
        <h2>Reading focus</h2>

        <p className="read-description">
          Highlight one line at a time to help maintain your place while reading.
        </p>

        <div className="read-actions">
          <button
            type="button"
            onClick={onToggleRuler}
            aria-pressed={rulerActive}
          >
            {rulerActive ? 'Disable ruler' : 'Enable ruler'}
          </button>
        </div>

        {rulerActive && (
          <p className="read-description" role="status">
            Ruler is active. Move your mouse or use Alt + Arrow Up/Down.
            Press Escape to disable it.
          </p>
        )}
      </div>

      <div className="read-actions">
        <button type="button" onClick={onApply}>
          Apply
        </button>

        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="read-actions">
        <button type="button" onClick={onApply}>
          Apply
        </button>

        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>
    </div>
  );
}
