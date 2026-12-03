import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAppStore } from "../hooks/useAppStore";

export function PublicLayout() {
  const { user } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);
  const getStartedTarget = user.signedIn
    ? "/app/dashboard"
    : "/signup?redirect=%2Fapp%2Fdashboard";

  return (
    <div>
      <header className="public-top">
        <Link className="public-logo" to="/" onClick={closeMenu}>
          <i className="public-logo-mark" aria-hidden="true">
            ✿
          </i>
          <span>neuroease</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="publicNav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav id="publicNav" className={`public-nav ${menuOpen ? "open" : ""}`} aria-label="Public navigation">
          <NavLink
            to="/how-it-works"
            className={({ isActive }) => (isActive ? "active-link" : "")}
            onClick={closeMenu}
          >
            HOW IT WORKS
          </NavLink>
          <NavLink
            to="/features"
            className={({ isActive }) => (isActive ? "active-link" : "")}
            onClick={closeMenu}
          >
            FEATURES
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? "active-link" : "")}
            onClick={closeMenu}
          >
            ABOUT
          </NavLink>
          <NavLink
            to="/accessibility-info"
            className={({ isActive }) => (isActive ? "active-link" : "")}
            onClick={closeMenu}
          >
            ACCESSIBILITY
          </NavLink>
          <Link to="/login" onClick={closeMenu}>
            SIGN IN
          </Link>
          <Link className="btn small" to={getStartedTarget} onClick={closeMenu}>
            Get started ↗
          </Link>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="public-footer torn-top">
        ✿ NEUROEASE &nbsp; · &nbsp; READ IN YOUR WAY. UNDERSTAND THE TASK. PLAN YOUR NEXT STEP.
      </footer>
    </div>
  );
}

