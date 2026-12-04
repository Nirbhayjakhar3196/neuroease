import { useState } from "react";
import { useAppStore } from "../hooks/useAppStore";
import type { ThemeName } from "../services/mockData";

const READING_BACKGROUNDS = [
  { label: "Warm cream", bg: "#fffaf0", ink: "#303a34" },
  { label: "Soft sage", bg: "#e8eee4", ink: "#253128" },
  { label: "Pale blue", bg: "#e5eef3", ink: "#21323b" },
  { label: "Clean white", bg: "#ffffff", ink: "#1b1f1d" },
];

export function AccessibilityPage() {
  const {
    preferences,
    updatePreferences,
    syncPreferencesToBackend,
    resetPreferences,
    showToast,
  } = useAppStore();
  const [openGroup, setOpenGroup] = useState<"interface" | "reading" | "speech" | "sync">(
    "reading"
  );
  const [syncMessage, setSyncMessage] = useState("Preferences saved locally in this browser.");
  const [syncing, setSyncing] = useState(false);

  function readPreviewAloud() {
    if (!("speechSynthesis" in window)) {
      showToast("Read aloud is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const text =
      "A thought, made clearer. Renewable energy comes from natural sources that are replenished over time, such as sunlight, wind and flowing water. You can change the appearance above and find a reading setup that feels right for you.";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = preferences.speechRate;
    window.speechSynthesis.speak(utterance);
    showToast("Reading preview aloud.");
  }

  function stopPreviewAloud() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    showToast("Read aloud stopped.");
  }

  async function handleSyncWithExtension() {
    setSyncing(true);
    try {
      const synced = await syncPreferencesToBackend();
      if (synced) {
        setSyncMessage("Preferences saved to your NeuroEase account and ready for signed-in extension sync.");
        showToast("Preferences synced to your account.");
      } else {
        setSyncMessage("Preferences saved locally in this browser. Sign in to sync with your NeuroEase account.");
        showToast("Saved locally (sign in to sync to account).");
      }
    } catch {
      setSyncMessage("Could not reach the backend server; preferences remain saved locally.");
      showToast("Backend sync failed; saved locally.");
    } finally {
      setSyncing(false);
    }
  }

  const widthMax =
    preferences.readingWidth === "narrow"
      ? "48ch"
      : preferences.readingWidth === "medium"
        ? "64ch"
        : "100%";

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">MAKE THIS SPACE YOURS</div>
          <h1>My Accessibility ☼</h1>
          <p>
            Open only the section you need and test changes in the live reading preview
            below.
          </p>
        </div>
        <button type="button" className="btn secondary" onClick={resetPreferences}>
          Restore defaults
        </button>
      </div>

      {/* Category Switcher (Progressive disclosure — Principle 2) */}
      <div
        style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}
        role="tablist"
        aria-label="Accessibility categories"
      >
        <button
          type="button"
          role="tab"
          aria-selected={openGroup === "reading"}
          className={`btn small ${openGroup === "reading" ? "" : "secondary"}`}
          onClick={() => setOpenGroup("reading")}
        >
          1. Reading appearance
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={openGroup === "interface"}
          className={`btn small ${openGroup === "interface" ? "" : "secondary"}`}
          onClick={() => setOpenGroup("interface")}
        >
          2. Interface appearance
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={openGroup === "speech"}
          className={`btn small ${openGroup === "speech" ? "" : "secondary"}`}
          onClick={() => setOpenGroup("speech")}
        >
          3. Speech &amp; assistance
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={openGroup === "sync"}
          className={`btn small ${openGroup === "sync" ? "" : "secondary"}`}
          onClick={() => setOpenGroup("sync")}
        >
          4. Save &amp; sync
        </button>
      </div>

      {/* Group 1: Reading appearance */}
      {openGroup === "reading" && (
        <section className="panel" aria-label="Reading appearance controls">
          <div className="eyebrow">B · READING APPEARANCE</div>

          <div className="settings-row">
            <div>
              <b>Reading font</b>
              <p>Test typefaces and choose whichever feels clearest to you.</p>
            </div>
            <select
              aria-label="Reading font"
              value={preferences.fontFamily}
              onChange={(e) => updatePreferences({ fontFamily: e.target.value })}
            >
              <option value="DM Sans">DM Sans</option>
              <option value="Atkinson Hyperlegible">Atkinson Hyperlegible</option>
              <option value="Lexend">Lexend</option>
              <option value="Georgia">Georgia</option>
              <option value="Arial">Arial</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Text size ({preferences.fontSize}px)</b>
              <p>Adjust reading preview text size.</p>
            </div>
            <input
              type="range"
              aria-label="Reading text size"
              min={14}
              max={24}
              value={preferences.fontSize}
              onChange={(e) => updatePreferences({ fontSize: Number(e.target.value) })}
            />
          </div>

          <div className="settings-row">
            <div>
              <b>Line spacing</b>
              <p>Give lines more room to breathe.</p>
            </div>
            <select
              aria-label="Line spacing"
              value={String(preferences.lineHeight)}
              onChange={(e) => updatePreferences({ lineHeight: Number(e.target.value) })}
            >
              <option value="1.5">Comfortable (1.5)</option>
              <option value="1.8">Relaxed (1.8)</option>
              <option value="2">Extra space (2.0)</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Letter spacing</b>
              <p>Add extra space between letters.</p>
            </div>
            <select
              aria-label="Letter spacing"
              value={String(preferences.letterSpacing)}
              onChange={(e) => updatePreferences({ letterSpacing: Number(e.target.value) })}
            >
              <option value="0">Default</option>
              <option value="0.04">Relaxed (0.04em)</option>
              <option value="0.08">Extra spacing (0.08em)</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Word spacing</b>
              <p>Add extra space between words.</p>
            </div>
            <select
              aria-label="Word spacing"
              value={String(preferences.wordSpacing)}
              onChange={(e) => updatePreferences({ wordSpacing: Number(e.target.value) })}
            >
              <option value="0">Default</option>
              <option value="0.12">Relaxed</option>
              <option value="0.24">Extra spacing</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Text alignment</b>
              <p>Left-aligned by default, with options if needed.</p>
            </div>
            <select
              aria-label="Text alignment"
              value={preferences.textAlignment}
              onChange={(e) =>
                updatePreferences({
                  textAlignment: e.target.value as "left" | "center" | "justify",
                })
              }
            >
              <option value="left">Left aligned (recommended)</option>
              <option value="center">Centred</option>
              <option value="justify">Justified</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Reading width</b>
              <p>Keep lines comfortable to track across the screen.</p>
            </div>
            <select
              aria-label="Reading width"
              value={preferences.readingWidth}
              onChange={(e) =>
                updatePreferences({
                  readingWidth: e.target.value as "narrow" | "medium" | "wide",
                })
              }
            >
              <option value="narrow">Narrow</option>
              <option value="medium">Medium</option>
              <option value="wide">Wide</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Paper &amp; ink preset</b>
              <p>Tested readable colour combinations.</p>
            </div>
            <select
              aria-label="Paper and ink preset"
              value={preferences.readingBg}
              onChange={(e) => {
                const chosen =
                  READING_BACKGROUNDS.find((p) => p.bg === e.target.value) ??
                  READING_BACKGROUNDS[0];
                updatePreferences({
                  readingBg: chosen.bg,
                  readingTextColor: chosen.ink,
                });
              }}
            >
              {READING_BACKGROUNDS.map((preset) => (
                <option key={preset.bg} value={preset.bg}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Reading ruler</b>
              <p>Keep your place one line at a time.</p>
            </div>
            <button
              type="button"
              className={`btn small ${preferences.rulerEnabled ? "" : "secondary"}`}
              aria-pressed={preferences.rulerEnabled}
              onClick={() => updatePreferences({ rulerEnabled: !preferences.rulerEnabled })}
            >
              {preferences.rulerEnabled ? "Ruler is on" : "Turn ruler on"}
            </button>
          </div>
        </section>
      )}

      {/* Group 2: Interface appearance */}
      {openGroup === "interface" && (
        <section className="panel" aria-label="Interface appearance controls">
          <div className="eyebrow">A · INTERFACE APPEARANCE</div>

          <div className="settings-row">
            <div>
              <b>Dashboard theme</b>
              <p>Choose Focus, Clean light, Dark low-glare, system, or high-contrast appearance.</p>
            </div>
            <select
              aria-label="Dashboard theme"
              value={preferences.theme}
              onChange={(e) =>
                updatePreferences({
                  theme: e.target.value as ThemeName,
                })
              }
            >
              <option value="focus">Focus / Dyslexia-friendly (Cream)</option>
              <option value="clean">Normal / Clean light</option>
              <option value="dark">Dark / Low-glare</option>
              <option value="system">Follow system</option>
              <option value="high_contrast">High contrast</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Interface text size</b>
              <p>Scale dashboard buttons, labels, and headings.</p>
            </div>
            <select
              aria-label="Interface text size"
              value={preferences.interfaceTextSize}
              onChange={(e) =>
                updatePreferences({
                  interfaceTextSize: e.target.value as "standard" | "large" | "extra_large",
                })
              }
            >
              <option value="standard">Standard</option>
              <option value="large">Large</option>
              <option value="extra_large">Extra large</option>
            </select>
          </div>

          <div className="settings-row">
            <div>
              <b>Focus mode</b>
              <p>Dim sidebar navigation so your main content stands out.</p>
            </div>
            <button
              type="button"
              className={`btn small ${preferences.focusModeEnabled ? "" : "secondary"}`}
              aria-pressed={preferences.focusModeEnabled}
              onClick={() =>
                updatePreferences({ focusModeEnabled: !preferences.focusModeEnabled })
              }
            >
              {preferences.focusModeEnabled ? "Focus mode on" : "Enable focus mode"}
            </button>
          </div>

          <div className="settings-row">
            <div>
              <b>Reduce motion</b>
              <p>Limit non-essential movement and transitions.</p>
            </div>
            <input
              type="checkbox"
              aria-label="Reduce motion"
              checked={preferences.reduceMotion}
              onChange={(e) => updatePreferences({ reduceMotion: e.target.checked })}
            />
          </div>
        </section>
      )}

      {/* Group 3: Speech & assistance */}
      {openGroup === "speech" && (
        <section className="panel" aria-label="Speech and AI assistance controls">
          <div className="eyebrow">C · READING &amp; ASSISTANCE PREFERENCES</div>

          <div className="settings-row">
            <div>
              <b>Read aloud</b>
              <p>Listen to the preview using your browser&apos;s speech support (no AI needed).</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn small" onClick={readPreviewAloud}>
                ▶ Read aloud
              </button>
              <button type="button" className="btn secondary small" onClick={stopPreviewAloud}>
                ■ Stop
              </button>
            </div>
          </div>

          <div className="settings-row">
            <div>
              <b>Speaking speed ({preferences.speechRate.toFixed(2)}x)</b>
              <p>Adjust read-aloud pacing.</p>
            </div>
            <input
              type="range"
              aria-label="Speaking speed"
              min={0.7}
              max={1.4}
              step={0.05}
              value={preferences.speechRate}
              onChange={(e) => updatePreferences({ speechRate: Number(e.target.value) })}
            />
          </div>

          <div className="settings-row">
            <div>
              <b>AI simplification</b>
              <p>Allow optional simplified wording when you ask for it.</p>
            </div>
            <input
              type="checkbox"
              aria-label="Enable AI simplification"
              checked={preferences.aiSimplificationEnabled}
              onChange={(e) =>
                updatePreferences({ aiSimplificationEnabled: e.target.checked })
              }
            />
          </div>

          <div className="settings-row">
            <div>
              <b>AI explanations</b>
              <p>Allow optional explanations beside original passages.</p>
            </div>
            <input
              type="checkbox"
              aria-label="Enable AI explanations"
              checked={preferences.aiExplanationsEnabled}
              onChange={(e) =>
                updatePreferences({ aiExplanationsEnabled: e.target.checked })
              }
            />
          </div>
        </section>
      )}

      {/* Group 4: Save & Sync */}
      {openGroup === "sync" && (
        <section className="panel" aria-label="Save and sync preferences">
          <div className="eyebrow">D · PERSONALISATION CONTROLS</div>
          <p style={{ color: "var(--muted)" }}>{syncMessage}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn small"
              disabled={syncing}
              onClick={() => void handleSyncWithExtension()}
            >
              {syncing ? "Syncing..." : "Save & sync with account"}
            </button>
            <button type="button" className="btn secondary small" onClick={resetPreferences}>
              Restore all defaults
            </button>
          </div>
        </section>
      )}

      {/* Live reading preview — always visible */}
      <section className="panel" aria-label="Live reading preview">
        <div className="eyebrow">LIVE READING PREVIEW</div>
        <div
          style={{
            marginTop: 10,
            padding: 22,
            borderRadius: 6,
            border: "1px solid var(--line)",
            background: preferences.readingBg,
            color: preferences.readingTextColor,
            fontFamily: preferences.fontFamily,
            fontSize: `${preferences.fontSize}px`,
            lineHeight: preferences.lineHeight,
            letterSpacing: `${preferences.letterSpacing}em`,
            wordSpacing: `${preferences.wordSpacing}em`,
            textAlign: preferences.textAlignment,
            maxWidth: widthMax,
          }}
        >
          <h3 style={{ marginTop: 0, color: preferences.readingTextColor }}>
            A thought, made clearer.
          </h3>
          <p>
            Renewable energy comes from natural sources that are replenished over time,
            such as sunlight, wind and flowing water.
          </p>
          <p style={{ marginBottom: 0 }}>
            You can change the appearance above and find a reading setup that feels right
            for you.
          </p>
        </div>
      </section>
    </div>
  );
}

