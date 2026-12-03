import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Compass,
  FolderKanban,
  HelpCircle,
  Home,
  Info,
  Plus,
  Settings,
  SlidersHorizontal,
} from "lucide-react";
import { useAppStore } from "../hooks/useAppStore";

const NAV_ITEMS = [
  { to: "/app/dashboard", label: "Overview", icon: Home },
  { to: "/app/action-maps", label: "ActionMaps", icon: Compass },
  { to: "/app/library", label: "Learning Library", icon: BookOpen },
  { to: "/app/accessibility", label: "My Accessibility", icon: SlidersHorizontal },
  { to: "/app/courses", label: "My Courses", icon: FolderKanban },
];

const SECONDARY_ITEMS = [
  { to: "/app/settings", label: "Settings", icon: Settings },
  { to: "/app/help", label: "Help & Guidance", icon: HelpCircle },
  { to: "/about", label: "About NeuroEase", icon: Info },
];

function getBreadcrumb(pathname: string, library: { id: string; title: string }[]) {
  if (pathname.startsWith("/app/action-maps")) return "ACTIONMAPS";
  if (pathname.startsWith("/app/library/")) {
    const id = pathname.slice("/app/library/".length).split("/")[0];
    const item = library.find((entry) => entry.id === id);
    return item
      ? `LEARNING LIBRARY / ${item.title.toUpperCase()}`
      : "LEARNING LIBRARY / ITEM NOT FOUND";
  }
  if (pathname.startsWith("/app/library")) return "LEARNING LIBRARY";
  if (pathname.startsWith("/app/accessibility")) return "MY ACCESSIBILITY";
  if (pathname.startsWith("/app/courses")) return "MY COURSES";
  if (pathname.startsWith("/app/settings")) return "SETTINGS";
  if (pathname.startsWith("/app/help")) return "HELP & GUIDANCE";
  return "OVERVIEW";
}

export function DashboardLayout({
  showCreateActionMap = false,
}: {
  showCreateActionMap?: boolean;
}) {
  const { user, library } = useAppStore();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user.signedIn) {
    return <Navigate to="/login" replace />;
  }

  const initial = user.name.charAt(0).toUpperCase() || "P";

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Workspace navigation">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            ✿
          </span>
          <span>neuroease</span>
        </Link>

        <div className="side-label">YOUR WORKSPACE</div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="side-label">PERSONAL</div>
        {SECONDARY_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="side-bottom">
          ✿ <b>A note to you</b>
          <br />
          Your plan is yours to edit. You decide what feels useful and what comes next.
        </div>
      </aside>

      <main className="main">
        <div className="workspace-ribbon">
          <span className="origami" aria-hidden="true" />
          <span>your own little learning studio</span>
          <span className="origami" aria-hidden="true" />
        </div>

        <header className="app-top">
          <div className="breadcrumb">
            NEUROEASE / STUDENT WORKSPACE / <span>{getBreadcrumb(location.pathname, library)}</span>
          </div>

          <div className="app-top-actions">
            {showCreateActionMap && (
              <button
                type="button"
                className="btn small"
                onClick={() => navigate("/app/action-maps/new")}
              >
                <Plus size={15} aria-hidden="true" />
                Create ActionMap
              </button>
            )}

            <Link to="/app/settings" className="user-pill" aria-label="Open profile and settings">
              <span className="avatar" aria-hidden="true">
                {initial}
              </span>
              <span>{user.name}&apos;s workspace</span>
            </Link>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

