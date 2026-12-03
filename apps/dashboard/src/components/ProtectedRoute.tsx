import { Navigate, useLocation } from "react-router-dom";
import { useAppStore } from "../hooks/useAppStore";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, authReady } = useAppStore();
  const location = useLocation();

  // Wait until auth state is checked so the workspace never flashes
  if (!authReady) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{ padding: 48, textAlign: "center", color: "var(--muted)" }}
      >
        Checking your session...
      </div>
    );
  }

  if (!user.signedIn) {
    const intended = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(intended)}`} replace />;
  }

  return <>{children}</>;
}
