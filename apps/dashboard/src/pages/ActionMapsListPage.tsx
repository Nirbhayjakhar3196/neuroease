import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ActionMapStatus } from "@neuroease/contracts";
import { ActionMapVisual } from "../components/ActionMapVisual";
import { EmptyState } from "../components/StateFeedback";
import { StatusBadge } from "../components/StatusBadge";
import { useAppStore } from "../hooks/useAppStore";

export function ActionMapsListPage() {
  const { actionMaps, tasks, courses, renameActionMap, archiveActionMap } = useAppStore();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ActionMapStatus>("all");
  const [sortBy, setSortBy] = useState<"updated" | "title">("updated");

  const activeMaps = actionMaps.filter((m) => m.status !== "archived");

  const filtered = actionMaps
    .filter((m) => (statusFilter === "all" ? m.status !== "archived" : m.status === statusFilter))
    .filter((m) => m.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  function handleRename(id: string, currentTitle: string) {
    const next = window.prompt("Rename this ActionMap:", currentTitle);
    if (next && next.trim()) {
      renameActionMap(id, next);
    }
  }

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">YOUR ASSIGNMENT PLANNER</div>
          <h1>🗺️ Your Action Map</h1>
          <p>
            Explore your learning journey. Hover over any landmark to see topic details,
            connected topics, and to-do ticks.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div className="view-toggle" role="group" aria-label="ActionMap view mode">
            <button
              type="button"
              className={`btn small ${viewMode === "list" ? "" : "secondary"}`}
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
            >
              ▤ List View
            </button>
            <button
              type="button"
              className={`btn small ${viewMode === "map" ? "" : "secondary"}`}
              aria-pressed={viewMode === "map"}
              onClick={() => setViewMode("map")}
            >
              🗺 Map View
            </button>
          </div>

          <button
            type="button"
            className="btn"
            onClick={() => navigate("/app/action-maps/new")}
          >
            ＋ New ActionMap
          </button>
        </div>
      </div>

      {viewMode === "map" ? (
        activeMaps.length === 0 ? (
          <EmptyState
            title="No ActionMaps on your map yet"
            description="Create your first ActionMap to see your topics and tasks on the roadmap."
            actionLabel="Create ActionMap"
            onAction={() => navigate("/app/action-maps/new")}
          />
        ) : (
          <ActionMapVisual
            maps={activeMaps}
            onSwitchToList={() => setViewMode("list")}
          />
        )
      ) : (
        <>
          <section className="panel" aria-label="Filter and search ActionMaps">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto auto",
                gap: 12,
                alignItems: "end",
              }}
            >
              <div>
                <label
                  htmlFor="map-search"
                  style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}
                >
                  Search by assignment title
                </label>
                <input
                  id="map-search"
                  type="text"
                  placeholder="Search ActionMaps..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="map-status"
                  style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}
                >
                  Status
                </label>
                <select
                  id="map-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as "all" | ActionMapStatus)}
                >
                  <option value="all">Active plans</option>
                  <option value="in_review">In progress</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="map-sort"
                  style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}
                >
                  Sort by
                </label>
                <select
                  id="map-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "updated" | "title")}
                >
                  <option value="updated">Last updated</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>
            </div>
          </section>

          {filtered.length === 0 ? (
            <EmptyState
              title="No matching ActionMaps"
              description="Create a new ActionMap from your assignment instructions, or adjust your search filter."
              actionLabel="Create ActionMap"
              onAction={() => navigate("/app/action-maps/new")}
            />
          ) : (
            filtered.map((map) => {
              const mapTasks = tasks.filter((t) => t.actionmapId === map.id);
              const doneCount = mapTasks.filter((t) => t.status === "completed").length;
              const course = courses.find((c) => c.id === map.courseId);

              return (
                <article key={map.id} className="panel">
                  <div className="panel-head">
                    <div>
                      <span className="eyebrow">
                        {course ? course.title : "GENERAL ASSIGNMENT"}
                      </span>
                      <h2 style={{ marginTop: 4 }}>{map.title}</h2>
                    </div>
                    <StatusBadge status={map.status} />
                  </div>

                  <p style={{ color: "var(--muted)", marginTop: 0 }}>
                    {map.requirements.length} requirements extracted · {doneCount} of{" "}
                    {mapTasks.length} tasks completed
                  </p>

                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
                    <Link className="btn small" to={`/app/action-maps/${map.id}`}>
                      Open plan →
                    </Link>
                    <button
                      type="button"
                      className="btn secondary small"
                      onClick={() => handleRename(map.id, map.title)}
                    >
                      Rename
                    </button>
                    {map.status !== "archived" && (
                      <button
                        type="button"
                        className="btn secondary small"
                        onClick={() => archiveActionMap(map.id)}
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </>
      )}
    </div>
  );
}

