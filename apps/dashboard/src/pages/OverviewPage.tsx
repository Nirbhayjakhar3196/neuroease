import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DownloadExtensionButton } from "../components/DownloadExtensionButton";
import { EmptyState } from "../components/StateFeedback";
import { StatusBadge } from "../components/StatusBadge";
import { useAppStore } from "../hooks/useAppStore";

function getTimeGreeting(hour: number): { greeting: string; icon: string } {
  if (hour >= 5 && hour < 12) {
    return { greeting: "Good morning", icon: "☀" };
  }
  if (hour >= 12 && hour < 17) {
    return { greeting: "Good afternoon", icon: "🌤" };
  }
  return { greeting: "Good evening", icon: "🌙" };
}

export function OverviewPage() {
  const { user, actionMaps, tasks, library, courses, toggleTask } = useAppStore();
  const navigate = useNavigate();
  const [hour, setHour] = useState(() => new Date().getHours());

  useEffect(() => {
    const id = window.setInterval(() => {
      setHour(new Date().getHours());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const { greeting, icon } = getTimeGreeting(hour);
  const activeMaps = actionMaps.filter((m) => m.status !== "archived");
  const nextTasks = tasks.filter((t) => t.status !== "completed").slice(0, 4);

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">YOUR SPACE TO BEGIN</div>
          <h1>
            {greeting}, {user.name} <span aria-hidden="true">{icon}</span>
          </h1>
          <p>Let&apos;s make the next step feel a little clearer.</p>
        </div>
        <div className="welcome-actions">
          <DownloadExtensionButton />
          <button
            type="button"
            className="btn"
            onClick={() => navigate("/app/action-maps/new")}
          >
            ＋ Create ActionMap
          </button>
        </div>
      </div>

      {/* Main USP Banner (required at top of Overview) */}
      <section className="hello-banner" aria-label="Workspace introduction">
        <div className="eyebrow">YOUR NEXT STEP STARTS HERE</div>
        <h3>Turn your assignment instructions into a clear plan.</h3>
        <p>
          Create an ActionMap, review the requirements and organise what you need to do next.
        </p>
        <Link className="install-guide-link" to="/how-it-works">
          Need help installing the extension? Follow the guide →
        </Link>
      </section>

      <div className="dashboard-grid">
        <div>
          {/* Active ActionMaps */}
          <section className="panel" aria-labelledby="desk-heading">
            <div className="panel-head">
              <h2 id="desk-heading">On your desk</h2>
              <Link
                to="/app/action-maps"
                style={{ fontSize: 13, color: "var(--blue-deep)", fontWeight: 700 }}
              >
                See all →
              </Link>
            </div>

            {activeMaps.length === 0 ? (
              <EmptyState
                title="No active ActionMaps yet"
                description="Paste an assignment brief to turn it into reviewable requirements and tasks."
                actionLabel="Create ActionMap"
                onAction={() => navigate("/app/action-maps/new")}
              />
            ) : (
              activeMaps.slice(0, 3).map((map) => {
                const mapTasks = tasks.filter((t) => t.actionmapId === map.id);
                const doneCount = mapTasks.filter((t) => t.status === "completed").length;
                const acceptedCount = map.requirements.filter(
                  (r) => r.reviewStatus === "accepted" || r.reviewStatus === "edited"
                ).length;
                const progressPct =
                  mapTasks.length > 0 ? Math.round((doneCount / mapTasks.length) * 100) : 0;
                const course = courses.find((c) => c.id === map.courseId);

                return (
                  <Link
                    key={map.id}
                    to={`/app/action-maps/${map.id}`}
                    className="assignment-card"
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      <span className="eyebrow">ACTIONMAP</span>
                      <StatusBadge status={map.status} />
                    </div>
                    <h4>{map.title}</h4>
                    <p>
                      {course ? `${course.title} · ` : ""}
                      {map.requirements.length} requirements ({acceptedCount} accepted) ·{" "}
                      {doneCount} of {mapTasks.length} tasks complete
                    </p>
                    <div className="progress" aria-hidden="true">
                      <span style={{ width: `${progressPct}%` }} />
                    </div>
                  </Link>
                );
              })
            )}
          </section>

          {/* Next tasks */}
          <section className="panel" aria-labelledby="next-tasks-heading">
            <div className="panel-head">
              <h2 id="next-tasks-heading">Little next steps</h2>
              <span className="eyebrow">YOUR TASK LIST</span>
            </div>

            {nextTasks.length === 0 ? (
              <p style={{ color: "var(--muted)", margin: 0 }}>
                All current tasks are complete. Open an ActionMap to add new steps whenever
                you are ready.
              </p>
            ) : (
              nextTasks.map((task) => (
                <div key={task.id} className="task-row">
                  <label className="task-label">
                    <input
                      type="checkbox"
                      checked={task.status === "completed"}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span className={task.status === "completed" ? "task-done" : ""}>
                      {task.title}
                    </span>
                  </label>
                </div>
              ))
            )}
          </section>
        </div>

        <div>
          {/* Quick Actions */}
          <section className="panel" aria-labelledby="quick-actions-heading">
            <div className="panel-head">
              <h2 id="quick-actions-heading">Quick little things</h2>
            </div>
            <div className="quick-grid">
              <button type="button" onClick={() => navigate("/app/action-maps/new")}>
                ✦<br />
                Create ActionMap
              </button>
              <button type="button" onClick={() => navigate("/app/library")}>
                ▧<br />
                Open Library
              </button>
              <button type="button" onClick={() => navigate("/app/accessibility")}>
                ☼<br />
                Reading settings
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    activeMaps[0] ? `/app/action-maps/${activeMaps[0].id}` : "/app/action-maps"
                  )
                }
              >
                ▤<br />
                Recent assignment
              </button>
            </div>
          </section>

          {/* Recently Saved */}
          <section className="panel" aria-labelledby="recent-library-heading">
            <div className="panel-head">
              <h2 id="recent-library-heading">Recently saved</h2>
            </div>
            {library.slice(0, 3).map((item) => (
              <div key={item.id} className="mini-req">
                <span aria-hidden="true">📎</span>
                <span>{item.title}</span>
              </div>
            ))}
            <Link
              to="/app/library"
              style={{
                display: "inline-block",
                marginTop: 10,
                fontSize: 13,
                color: "var(--blue-deep)",
                fontWeight: 700,
              }}
            >
              Open your library →
            </Link>
          </section>

          {/* Gentle Reminder (no streaks, no scores) */}
          <section className="panel" style={{ background: "#e8eee4" }}>
            <div className="eyebrow">A GENTLE REMINDER</div>
            <p style={{ fontFamily: "Fraunces, serif", fontSize: 19, margin: "8px 0" }}>
              Progress is made of small, real steps.
            </p>
            <small style={{ color: "var(--muted)" }}>
              No streaks. No productivity scores. Just your work, at your pace.
            </small>
          </section>
        </div>
      </div>
    </div>
  );
}

