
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

      <div className="read-color-section">
        <h2>Color & contrast</h2>

        <p className="read-description">
          Personalise the background and text colors for your reading comfort.
        </p>

        <div className="read-color-presets">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...preferences,
                backgroundColor: '#FFFFFF',
                textColor: '#222222',
              })
            }
          >
            Default
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...preferences,
                backgroundColor: '#F5EEDB',
                textColor: '#302A20',
              })
            }
          >
            Warm
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...preferences,
                backgroundColor: '#E5F1FA',
                textColor: '#19334A',
              })
            }
          >
            Soft blue
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...preferences,
                backgroundColor: '#17212B',
                textColor: '#FFFFFF',
              })
            }
          >
            Dark
          </button>
        </div>

        <div className="read-control">
          <label htmlFor="read-background-color">
            Background color
          </label>
          <input
            id="read-background-color"
            type="color"
            value={preferences.backgroundColor}
            onChange={(event) =>
              onChange({
                ...preferences,
                backgroundColor: event.currentTarget.value,
              })
            }
          />
        </div>

        <div className="read-control">
          <label htmlFor="read-text-color">
            Text color
          </label>
          <input
            id="read-text-color"
            type="color"
            value={preferences.textColor}
            onChange={(event) =>
              onChange({
                ...preferences,
                textColor: event.currentTarget.value,
              })
            }
          />
        </div>

        <div
          className="read-color-preview"
          style={{
            backgroundColor: preferences.backgroundColor,
            color: preferences.textColor,
          }}
        >
          <strong>Reading preview</strong>
          <p>
            NeuroEase helps make digital reading more comfortable
            through personalised reading preferences.
          </p>
        </div>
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
