import type { ReadingPreferences } from '../../reading/readingEngine';
import type { PdfDocumentInfo } from '../../services/pdfService';

type ReadProps = {
  enabled: boolean;
  preferences: ReadingPreferences;
  mathEnabled: boolean;
  pdfInfo: PdfDocumentInfo;
  onChange: (preferences: ReadingPreferences) => void;
  onToggleEnabled: () => void;
  onToggleMath: () => void;
  onReset: () => void;
};

const COLOR_PRESETS = [
  { id: 'default', label: 'Default', backgroundColor: '#FFFFFF', textColor: '#222222' },
  { id: 'warm', label: 'Warm', backgroundColor: '#F5EEDB', textColor: '#302A20' },
  { id: 'soft-blue', label: 'Soft Blue', backgroundColor: '#E5F1FA', textColor: '#19334A' },
  { id: 'dark', label: 'Dark', backgroundColor: '#17212B', textColor: '#FFFFFF' },
] as const;

export default function Read({
  enabled,
  preferences,
  mathEnabled,
  pdfInfo,
  onChange,
  onToggleEnabled,
  onToggleMath,
  onReset,
}: ReadProps) {
  return (
    <div className="ne-panel-stack">
      {pdfInfo.kind !== 'not-pdf' && (
        <div className="ne-pdf-banner" role="note">
          <strong>PDF Document Detected</strong>
          <span>{pdfInfo.message}</span>
        </div>
      )}

      <div className="ne-row-between">
        <div>
          <h2 className="ne-panel-title">Reading Preferences</h2>
          <p className="ne-panel-subtitle">
            Updates apply live to readable webpage content.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          className={`ne-switch ${enabled ? 'is-on' : ''}`}
          onClick={onToggleEnabled}
        >
          <span>{enabled ? 'On' : 'Off'}</span>
        </button>
      </div>

      <div className="ne-control">
        <div className="ne-control-head">
          <label htmlFor="ne-font-size">Font size</label>
          <span className="ne-value-pill">{preferences.fontSize}px</span>
        </div>
        <input
          id="ne-font-size"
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

      <div className="ne-control">
        <div className="ne-control-head">
          <label htmlFor="ne-line-height">Line height</label>
          <span className="ne-value-pill">{preferences.lineHeight.toFixed(1)}</span>
        </div>
        <input
          id="ne-line-height"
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

      <div className="ne-control">
        <div className="ne-control-head">
          <label htmlFor="ne-letter-spacing">Letter spacing</label>
          <span className="ne-value-pill">{preferences.letterSpacing.toFixed(1)}px</span>
        </div>
        <input
          id="ne-letter-spacing"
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

      <div className="ne-control">
        <label htmlFor="ne-font-family">Font family</label>
        <select
          id="ne-font-family"
          className="ne-select"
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
          <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
          <option value="system-ui, sans-serif">System UI</option>
        </select>
      </div>

      <div className="ne-control">
        <span className="ne-field-label">Colour presets</span>
        <div className="ne-preset-grid" role="group" aria-label="Colour presets">
          {COLOR_PRESETS.map((preset) => {
            const selected =
              preferences.backgroundColor.toUpperCase() === preset.backgroundColor &&
              preferences.textColor.toUpperCase() === preset.textColor;

            return (
              <button
                key={preset.id}
                type="button"
                className={`ne-preset-btn ${selected ? 'is-selected' : ''}`}
                aria-pressed={selected}
                onClick={() =>
                  onChange({
                    ...preferences,
                    backgroundColor: preset.backgroundColor,
                    textColor: preset.textColor,
                  })
                }
              >
                <span
                  className="ne-swatch"
                  style={{
                    backgroundColor: preset.backgroundColor,
                    color: preset.textColor,
                  }}
                  aria-hidden="true"
                >
                  Aa
                </span>
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="ne-color-pickers">
        <div className="ne-color-field">
          <label htmlFor="ne-bg-color">Background</label>
          <div className="ne-color-input-wrap">
            <input
              id="ne-bg-color"
              type="color"
              value={preferences.backgroundColor}
              onChange={(event) =>
                onChange({
                  ...preferences,
                  backgroundColor: event.currentTarget.value,
                })
              }
            />
            <code>{preferences.backgroundColor.toUpperCase()}</code>
          </div>
        </div>

        <div className="ne-color-field">
          <label htmlFor="ne-text-color">Text</label>
          <div className="ne-color-input-wrap">
            <input
              id="ne-text-color"
              type="color"
              value={preferences.textColor}
              onChange={(event) =>
                onChange({
                  ...preferences,
                  textColor: event.currentTarget.value,
                })
              }
            />
            <code>{preferences.textColor.toUpperCase()}</code>
          </div>
        </div>
      </div>

      <div
        className="ne-read-preview"
        style={{
          backgroundColor: preferences.backgroundColor,
          color: preferences.textColor,
          fontFamily: preferences.fontFamily,
          fontSize: `${Math.min(20, preferences.fontSize)}px`,
          lineHeight: preferences.lineHeight,
          letterSpacing: `${preferences.letterSpacing}px`,
        }}
      >
        <strong>Preview</strong>
        <p>Clear typography and balanced contrast help keep your place while reading.</p>
      </div>

      <div className="ne-toggle-row">
        <div className="ne-toggle-copy">
          <strong>Mathematical Accessibility</strong>
          <span>
            Improves operator spacing, fraction clarity, superscripts/subscripts, and digit distinction without changing values.
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={mathEnabled}
          aria-label="Mathematical Accessibility"
          className={`ne-switch ${mathEnabled ? 'is-on' : ''}`}
          onClick={onToggleMath}
        >
          <span>{mathEnabled ? 'On' : 'Off'}</span>
        </button>
      </div>

      <div className="ne-footer-actions">
        <button type="button" className="ne-btn ne-btn-secondary" onClick={onReset}>
          Reset page styles
        </button>
      </div>
    </div>
  );
}
