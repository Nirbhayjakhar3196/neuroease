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
  const { signIn } = useAppStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams);
  const redirectQuery = searchParams.get("redirect")
    ? `?redirect=${encodeURIComponent(redirectTo)}`
    : "";

  const [email, setEmail] = useState("payal@university.edu");
  const [password, setPassword] = useState("demo-password");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter both your email and password.");
      return;
    }
    const displayName = email.split("@")[0] || "Payal";
    const formatted = displayName.charAt(0).toUpperCase() + displayName.slice(1);
    signIn(formatted, email.trim());
    navigate(redirectTo, { replace: true });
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
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn" style={{ width: "100%", marginTop: 8 }}>
              Sign in to workspace ↗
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
  const { signIn } = useAppStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams);
  const redirectQuery = searchParams.get("redirect")
    ? `?redirect=${encodeURIComponent(redirectTo)}`
    : "";

  const [name, setName] = useState("Payal");
  const [email, setEmail] = useState("payal@university.edu");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.trim().length < 6) {
      setError("Please add your name, a valid email, and a password of at least 6 characters.");
      return;
    }
    signIn(name.trim(), email.trim());
    navigate(redirectTo, { replace: true });
  }

  return (
    <section className="paper-section">
      <div className="section-inner" style={{ maxWidth: 460 }}>
        <div className="panel">
          <div className="eyebrow">GET STARTED</div>
          <h1>Create your workspace</h1>
          <p style={{ color: "var(--muted)" }}>
            Set up your personal academic workspace. No backend account is needed in this MVP
            demo.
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
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn" style={{ width: "100%", marginTop: 8 }}>
              Create workspace ✿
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
