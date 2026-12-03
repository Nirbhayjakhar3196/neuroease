import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';
import type { AuthStatusPayload } from '../../src/messaging/contracts';
import { LogoIcon } from '../../src/toolbox/components/Icons';
import { DEFAULT_API_BASE_URL } from '../../src/services/storageService';
import {
  getAuthStatus,
  loginWithPassword,
  logout,
  pingBackend,
} from '../../src/services/authService';
import './App.css';

function App() {
  const [auth, setAuth] = useState<AuthStatusPayload>({
    authenticated: false,
    user: null,
    apiBaseUrl: DEFAULT_API_BASE_URL,
  });
  const [health, setHealth] = useState<'checking' | 'online' | 'offline'>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [readerError, setReaderError] = useState<string | null>(null);

  async function handleOpenPdfReader(): Promise<void> {
    setReaderError(null);
    try {
      await browser.tabs.create({
        url: browser.runtime.getURL('/pdf-reader.html'),
      });
    } catch (openError) {
      setReaderError(
        openError instanceof Error
          ? openError.message
          : 'Unable to open the NeuroEase PDF Reader.',
      );
    }
  }

  useEffect(() => {
    let active = true;

    async function load(): Promise<void> {
      const [authRes, healthRes] = await Promise.all([getAuthStatus(), pingBackend()]);
      if (!active) return;

      if (authRes.success) {
        setAuth(authRes.data);
      }
      setHealth(healthRes.success ? 'online' : 'offline');
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  async function handleLogin(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const res = await loginWithPassword(email, password);
    setBusy(false);

    if (!res.success) {
      setError(res.error.message);
      return;
    }

    setPassword('');
    setAuth(res.data);
  }

  async function handleLogout(): Promise<void> {
    setBusy(true);
    const res = await logout();
    setBusy(false);
    if (res.success) {
      setAuth(res.data);
    }
  }

  return (
    <main className="popup-root">
      <header className="popup-header">
        <div className="popup-brand">
          <LogoIcon width={26} height={26} />
          <div>
            <h1>NeuroEase</h1>
            <p className="popup-sub">Accessible reading &amp; study companion</p>
          </div>
        </div>
        <span className={`status-pill ${health}`}>
          {health === 'checking'
            ? 'Checking...'
            : health === 'online'
              ? 'Backend online'
              : 'Backend offline'}
        </span>
      </header>

      <section className="popup-card">
        <p className="popup-tip">
          Use the <strong>right-edge vertical toolbar</strong> on any webpage to adjust typography, enable the reading ruler, or select text for Explain, Vocabulary, ActionMap, and Read Aloud.
        </p>
      </section>

      <section className="popup-card">
        <strong>Read a PDF locally</strong>
        <p className="popup-sub">
          Open the NeuroEase PDF Reader and choose a PDF from your device. Chrome's built-in PDF
          viewer must be downloaded first.
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => void handleOpenPdfReader()}
        >
          Open PDF Reader
        </button>
        {readerError && <p className="popup-error" role="alert">{readerError}</p>}
      </section>

      <section className="popup-card">
        {auth.authenticated && auth.user ? (
          <div className="popup-auth-row">
            <div>
              <strong>Signed in</strong>
              <p className="popup-email">{auth.user.email ?? auth.user.id}</p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              disabled={busy}
              onClick={() => void handleLogout()}
            >
              Sign out
            </button>
          </div>
        ) : (
          <form className="popup-form" onSubmit={(event) => void handleLogin(event)}>
            <strong>Sign in (optional)</strong>
            <p className="popup-sub">
              Explain, Vocabulary, and ActionMap preview work without login. Sign in to save ActionMaps and Library items.
            </p>
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(event) => setEmail(event.currentTarget.value)}
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
            />
            {error && <p className="popup-error">{error}</p>}
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        )}
      </section>

      <footer className="popup-footer">
        <span>API: {auth.apiBaseUrl}</span>
      </footer>
    </main>
  );
}

export default App;
