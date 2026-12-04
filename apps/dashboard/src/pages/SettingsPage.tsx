import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../hooks/useAppStore";
import { getStoredAccessToken } from "../services/api/client";
import type { ThemeName } from "../services/mockData";

export function SettingsPage() {
  const { user, updateDisplayName, signOut, preferences, updatePreferences, showToast } = useAppStore();
  const navigate = useNavigate();
  const hasBackendToken = Boolean(getStoredAccessToken());

  function handleEditProfile() {
    const next = window.prompt("Update your display name:", user.name);
    if (next && next.trim()) {
      updateDisplayName(next.trim());
    }
  }

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">YOUR ACCOUNT</div>
          <h1>Settings ⚙</h1>
          <p>Manage your profile, preferences, and data transparency.</p>
        </div>
      </div>

      <section className="panel">
        <div className="settings-row">
          <div>
            <b>Profile</b>
            <p>
              {user.name} · {user.email}
            </p>
          </div>
          <button type="button" className="btn secondary small" onClick={handleEditProfile}>
            Edit name
          </button>
        </div>

        <div className="settings-row">
          <div>
            <b>Application theme</b>
            <p>Choose your preferred workspace appearance.</p>
          </div>
          <select
            aria-label="Application theme"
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
            <b>Reading preferences</b>
            <p>Adjust fonts, spacing, reading ruler, and speech speed.</p>
          </div>
          <Link className="btn secondary small" to="/app/accessibility">
            Open My Accessibility →
          </Link>
        </div>

        <div className="settings-row">
          <div>
            <b>Privacy &amp; AI data usage</b>
            <p>
              AI processing only runs when you select Analyse or Explain. Original text is
              always kept beside any generated summary, and demo changes stay in your
              browser&apos;s local storage.
            </p>
          </div>
          <button
            type="button"
            className="btn secondary small"
            onClick={() =>
              showToast(
                hasBackendToken
                  ? "Connected to your NeuroEase backend session."
                  : "Signed in locally without a backend session token.",
              )
            }
          >
            Check status
          </button>
        </div>

        <div className="settings-row">
          <div>
            <b>Sign out</b>
            <p>Return to the public NeuroEase landing page.</p>
          </div>
          <button
            type="button"
            className="btn small"
            onClick={() => {
              signOut();
              navigate("/");
            }}
          >
            Sign out
          </button>
        </div>
      </section>
    </div>
  );
}

