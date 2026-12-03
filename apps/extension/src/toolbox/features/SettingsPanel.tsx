import { useEffect, useState } from 'react';
import type { AuthStatusPayload } from '../../messaging/contracts';
import {
  loginWithPassword,
  logout,
  pingBackend,
  signupWithPassword,
  updateApiBaseUrl,
} from '../../services/authService';

type SettingsPanelProps = {
  authStatus: AuthStatusPayload;
  onAuthChange: (next: AuthStatusPayload) => void;
  onSyncPreferencesFromAccount?: () => Promise<{ ok: boolean; message: string }>;
};

export default function SettingsPanel({
  authStatus,
  onAuthChange,
  onSyncPreferencesFromAccount,
}: SettingsPanelProps) {
  const [apiUrl, setApiUrl] = useState(authStatus.apiBaseUrl);
  const [healthText, setHealthText] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setApiUrl(authStatus.apiBaseUrl);
  }, [authStatus.apiBaseUrl]);

  async function handleSaveUrl(): Promise<void> {
    setBusy(true);
    setMessage(null);
    const res = await updateApiBaseUrl(apiUrl);
    setBusy(false);

    if (!res.success) {
      setMessage({ kind: 'err', text: res.error.message });
      return;
    }

    onAuthChange({ ...authStatus, apiBaseUrl: res.data.apiBaseUrl });
    setMessage({ kind: 'ok', text: `Backend URL saved: ${res.data.apiBaseUrl}` });
  }

  async function handlePing(): Promise<void> {
    setHealthText('Checking...');
    const res = await pingBackend();
    if (!res.success) {
      setHealthText(`Offline: ${res.error.message}`);
      return;
    }
    setHealthText(
      `Connected (${res.data.service}${
        res.data.supabaseConfigured ? ', Supabase ready' : ', Supabase unconfigured'
      })`,
    );
  }

  async function handleAuthSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setBusy(true);
    setMessage(null);

    const res =
      authMode === 'login'
        ? await loginWithPassword(email, password)
        : await signupWithPassword(email, password, displayName);

    setBusy(false);

    if (!res.success) {
      setMessage({ kind: 'err', text: res.error.message });
      return;
    }

    setPassword('');
    onAuthChange(res.data);
    if (onSyncPreferencesFromAccount) {
      const syncRes = await onSyncPreferencesFromAccount();
      setMessage({
        kind: 'ok',
        text: syncRes.ok
          ? 'Signed in and synced reading preferences from your account.'
          : 'Signed in successfully.',
      });
      return;
    }
    setMessage({ kind: 'ok', text: 'Signed in successfully.' });
  }

  async function handleManualPreferenceSync(): Promise<void> {
    if (!onSyncPreferencesFromAccount) return;
    setBusy(true);
    setMessage(null);
    const res = await onSyncPreferencesFromAccount();
    setBusy(false);
    setMessage({ kind: res.ok ? 'ok' : 'err', text: res.message });
  }

  async function handleLogout(): Promise<void> {
    setBusy(true);
    const res = await logout();
    setBusy(false);
    if (res.success) {
      onAuthChange(res.data);
      setMessage({ kind: 'ok', text: 'Signed out.' });
    }
  }

  return (
    <div className="ne-panel-stack">
      <div>
        <h2 className="ne-panel-title">Settings & Account</h2>
        <p className="ne-panel-subtitle">
          Explain, Vocabulary, and ActionMap extraction work without signing in. Sign in to save ActionMaps and Library notes.
        </p>
      </div>

      <div className="ne-control">
        <label htmlFor="ne-backend-url">Backend server URL</label>
        <div className="ne-inline-form">
          <input
            id="ne-backend-url"
            type="url"
            className="ne-input"
            value={apiUrl}
            onChange={(event) => setApiUrl(event.currentTarget.value)}
          />
          <button
            type="button"
            className="ne-btn ne-btn-secondary"
            disabled={busy}
            onClick={() => void handleSaveUrl()}
          >
            Save
          </button>
        </div>

        <div className="ne-row-between">
          <button type="button" className="ne-link-btn" onClick={() => void handlePing()}>
            Test backend connection
          </button>
          {healthText && <span className="ne-muted-text">{healthText}</span>}
        </div>
      </div>

      {authStatus.authenticated && authStatus.user ? (
        <div className="ne-hint-box">
          <p>
            <strong>Signed in:</strong> {authStatus.user.email ?? authStatus.user.id}
          </p>
          <div className="ne-result-actions">
            {onSyncPreferencesFromAccount && (
              <button
                type="button"
                className="ne-btn ne-btn-secondary"
                disabled={busy}
                onClick={() => void handleManualPreferenceSync()}
              >
                Sync preferences
              </button>
            )}
            <button
              type="button"
              className="ne-btn ne-btn-secondary"
              disabled={busy}
              onClick={() => void handleLogout()}
            >
              Sign out
            </button>
          </div>
        </div>
      ) : (
        <form className="ne-panel-stack" onSubmit={(event) => void handleAuthSubmit(event)}>
          <div className="ne-segmented" role="tablist" aria-label="Account mode">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              className={authMode === 'login' ? 'is-active' : ''}
              onClick={() => setAuthMode('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'signup'}
              className={authMode === 'signup' ? 'is-active' : ''}
              onClick={() => setAuthMode('signup')}
            >
              Create account
            </button>
          </div>

          {authMode === 'signup' && (
            <div className="ne-control">
              <label htmlFor="ne-auth-name">Display name (optional)</label>
              <input
                id="ne-auth-name"
                type="text"
                className="ne-input"
                value={displayName}
                onChange={(event) => setDisplayName(event.currentTarget.value)}
              />
            </div>
          )}

          <div className="ne-control">
            <label htmlFor="ne-auth-email">Email</label>
            <input
              id="ne-auth-email"
              type="email"
              required
              className="ne-input"
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
            />
          </div>

          <div className="ne-control">
            <label htmlFor="ne-auth-password">Password</label>
            <input
              id="ne-auth-password"
              type="password"
              required
              minLength={authMode === 'signup' ? 6 : 1}
              className="ne-input"
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
            />
          </div>

          <button type="submit" className="ne-btn ne-btn-primary" disabled={busy}>
            {busy
              ? 'Please wait...'
              : authMode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>
      )}

      {message && (
        <p className={message.kind === 'err' ? 'ne-inline-err' : 'ne-inline-ok'} role="status">
          {message.text}
        </p>
      )}
    </div>
  );
}
