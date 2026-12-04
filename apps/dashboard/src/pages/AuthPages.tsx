import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAppStore } from "../hooks/useAppStore";

function getSafeRedirect(searchParams: URLSearchParams): string {
  const raw = searchParams.get("redirect");
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return "/app/dashboard";
}

export function LoginPage() {
  const { signInWithBackend } = useAppStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams);
  const redirectQuery = searchParams.get("redirect")
    ? `?redirect=${encodeURIComponent(redirectTo)}`
    : "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await signInWithBackend(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign in failed.";
      setError(
        msg.toLowerCase().includes("invalid login")
          ? "Account not registered or wrong password. Please create an account first."
          : msg,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="paper-section">
      <div className="section-inner" style={{ maxWidth: 460 }}>
        <div className="panel">
          <div className="eyebrow">STUDENT SIGN IN</div>
          <h1>Welcome back</h1>
          <p style={{ color: "var(--muted)" }}>
            Sign in to return to your ActionMaps, saved library, and reading preferences.
          </p>

          {error && (
            <div className="state-box error" role="alert" style={{ padding: 12, marginBottom: 14 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                placeholder="you@university.edu"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                value={password}
                placeholder="Enter your password"
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn" disabled={submitting} style={{ width: "100%", marginTop: 8 }}>
              {submitting ? "Signing in..." : "Sign in to workspace ↗"}
            </button>
          </form>

          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 16 }}>
            New to NeuroEase?{" "}
            <Link
              to={`/signup${redirectQuery}`}
              style={{ textDecoration: "underline", fontWeight: 700 }}
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export function SignupPage() {
  const { signUpWithBackend } = useAppStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams);
  const redirectQuery = searchParams.get("redirect")
    ? `?redirect=${encodeURIComponent(redirectTo)}`
    : "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Please add your name, a valid email, and a password of at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await signUpWithBackend(name.trim(), email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="paper-section">
      <div className="section-inner" style={{ maxWidth: 460 }}>
        <div className="panel">
          <div className="eyebrow">GET STARTED</div>
          <h1>Create your workspace</h1>
          <p style={{ color: "var(--muted)" }}>
            Set up your personal academic workspace and reading preferences.
          </p>

          {error && (
            <div className="state-box error" role="alert" style={{ padding: 12, marginBottom: 14 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="signup-name">Your name</label>
              <input
                id="signup-name"
                type="text"
                value={name}
                placeholder="Your full name"
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="signup-email">Email</label>
              <input
                id="signup-email"
                type="email"
                value={email}
                placeholder="you@university.edu"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                value={password}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn" disabled={submitting} style={{ width: "100%", marginTop: 8 }}>
              {submitting ? "Creating workspace..." : "Create workspace ✿"}
            </button>
          </form>

          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 16 }}>
            Already have an account?{" "}
            <Link
              to={`/login${redirectQuery}`}
              style={{ textDecoration: "underline", fontWeight: 700 }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
