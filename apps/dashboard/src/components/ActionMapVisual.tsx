import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ActionMapWithRequirements, Course, Task } from "@neuroease/contracts";
import { useAppStore } from "../hooks/useAppStore";

interface LandmarkNode {
  id: string;
  kind: "topic" | "course" | "step";
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  tasks: Task[];
  connectedNames: string[];
  actionmap?: ActionMapWithRequirements;
  course?: Course;
}

// Pre-placed scenic positions on the 100x100 SVG/canvas grid so landmarks form a clear roadmap
const TOPIC_POSITIONS = [
  { x: 22, y: 34, icon: "📖" },
  { x: 48, y: 20, icon: "📚" },
  { x: 72, y: 42, icon: "🌱" },
  { x: 26, y: 74, icon: "⚡" },
  { x: 56, y: 76, icon: "🧭" },
  { x: 80, y: 72, icon: "✨" },
];

const COURSE_POSITIONS = [
  { x: 76, y: 76, icon: "🌍" },
  { x: 50, y: 50, icon: "✍️" },
  { x: 18, y: 52, icon: "🔬" },
];

const STEP_POSITIONS = [
  { x: 18, y: 24 },
  { x: 50, y: 18 },
  { x: 82, y: 26 },
  { x: 82, y: 72 },
  { x: 50, y: 80 },
  { x: 18, y: 74 },
];

function curvedPath(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  // Gentle organic bend perpendicular to the line
  const cx = mx - dy * 0.16;
  const cy = my + dx * 0.14;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

export function ActionMapVisual({
  maps,
  onSwitchToList,
}: {
  maps: ActionMapWithRequirements[];
  onSwitchToList: () => void;
}) {
  const { courses, tasks, toggleTask, addTask, renameActionMap, archiveActionMap } =
    useAppStore();
  const navigate = useNavigate();

  // Optional focused topic ID: when set, the map shows that single topic's mind-map/roadmap!
  const [focusedMapId, setFocusedMapId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const focusedMap = maps.find((m) => m.id === focusedMapId) ?? null;

  function openHover(id: string) {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setHoveredId(id);
  }

  function scheduleCloseHover() {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredId(null);
    }, 180);
  }

  function toggleLandmarkSelection(id: string) {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setHoveredId(null);
    setSelectedId((prev) => (prev === id ? null : id));
  }

  // Build nodes and mind-map edges either for the full journey or a focused topic's roadmap
  const { nodes, edges } = useMemo(() => {
    if (focusedMap) {
      const mapTasks = tasks.filter((t) => t.actionmapId === focusedMap.id);
      const centerNode: LandmarkNode = {
        id: focusedMap.id,
        kind: "topic",
        title: focusedMap.title,
        subtitle: "Main Topic Hub",
        description: focusedMap.originalText,
        icon: "🗺️",
        x: 50,
        y: 49,
        tasks: mapTasks,
        connectedNames: focusedMap.requirements.map((r) => r.description),
        actionmap: focusedMap,
      };

      const stepNodes: LandmarkNode[] = focusedMap.requirements.slice(0, 6).map((req, idx) => {
        const pos = STEP_POSITIONS[idx % STEP_POSITIONS.length];
        const linkedTasks = mapTasks.filter((t) => t.requirementId === req.id);
        return {
          id: req.id,
          kind: "step",
          title:
            req.description.length > 34
              ? req.description.slice(0, 34) + "…"
              : req.description,
          subtitle: `Step ${idx + 1} · ${req.reviewStatus.replace("_", " ")}`,
          description: `Original wording: "${req.sourceQuote}"`,
          icon: linkedTasks.length > 0 && linkedTasks.every((t) => t.status === "completed") ? "✅" : "📌",
          x: pos.x,
          y: pos.y,
          tasks: linkedTasks,
          connectedNames: [focusedMap.title],
          actionmap: focusedMap,
        };
      });

      const allNodes = [centerNode, ...stepNodes];
      const allEdges: Array<{ from: LandmarkNode; to: LandmarkNode; type: "roadmap" | "mind" }> = [];

      // Mind-map branches from center topic to every requirement step
      stepNodes.forEach((step) => {
        allEdges.push({ from: centerNode, to: step, type: "mind" });
      });
      // Roadmap sequence between consecutive steps
      for (let i = 0; i < stepNodes.length - 1; i++) {
        allEdges.push({ from: stepNodes[i], to: stepNodes[i + 1], type: "roadmap" });
      }

      return { nodes: allNodes, edges: allEdges };
    }

    // Overview Map: all ActionMaps + connected Course hubs
    const topicNodes: LandmarkNode[] = maps.map((map, idx) => {
      const pos = TOPIC_POSITIONS[idx % TOPIC_POSITIONS.length];
      const course = courses.find((c) => c.id === map.courseId);
      const mapTasks = tasks.filter((t) => t.actionmapId === map.id);
      const siblingTopics = maps
        .filter((other) => other.id !== map.id && other.courseId === map.courseId)
        .map((other) => other.title);
      const connectedNames = [
        ...(course ? [course.title] : []),
        ...siblingTopics,
        ...map.requirements.slice(0, 2).map((r) => r.description),
      ];

      return {
        id: map.id,
        kind: "topic",
        title: map.title,
        subtitle: course ? course.title : "General Topic",
        description: map.originalText,
        icon: pos.icon,
        x: pos.x,
        y: pos.y,
        tasks: mapTasks,
        connectedNames,
        actionmap: map,
        course,
      };
    });

    const courseNodes: LandmarkNode[] = courses
      .filter((course) => maps.some((m) => m.courseId === course.id))
      .map((course, idx) => {
        const pos = COURSE_POSITIONS[idx % COURSE_POSITIONS.length];
        const courseMaps = maps.filter((m) => m.courseId === course.id);
        const courseTasks = tasks.filter((t) =>
          courseMaps.some((m) => m.id === t.actionmapId)
        );
        return {
          id: course.id,
          kind: "course",
          title: course.title,
          subtitle: "Subject Hub",
          description:
            course.description ?? "Connected subject hub linking related assignment topics.",
          icon: pos.icon,
          x: pos.x,
          y: pos.y,
          tasks: courseTasks,
          connectedNames: courseMaps.map((m) => m.title),
          course,
        };
      });

    const allNodes = [...topicNodes, ...courseNodes];
    const allEdges: Array<{ from: LandmarkNode; to: LandmarkNode; type: "roadmap" | "mind" }> = [];

    // Main roadmap trail connecting topics in order
    for (let i = 0; i < topicNodes.length - 1; i++) {
      allEdges.push({ from: topicNodes[i], to: topicNodes[i + 1], type: "roadmap" });
    }

    // Mind-map connections from each topic to its subject hub
    topicNodes.forEach((tNode) => {
      if (tNode.course) {
        const cNode = courseNodes.find((c) => c.id === tNode.course!.id);
        if (cNode) {
          allEdges.push({ from: tNode, to: cNode, type: "mind" });
        }
      }
    });

    return { nodes: allNodes, edges: allEdges };
  }, [maps, courses, tasks, focusedMap]);

  const activeNodeId = hoveredId ?? selectedId;
  const activeNode = nodes.find((n) => n.id === activeNodeId) ?? null;

  function handleRename(map: ActionMapWithRequirements) {
    const next = window.prompt("Rename this ActionMap:", map.title);
    if (next && next.trim()) {
      renameActionMap(map.id, next);
    }
  }

  return (
    <div className="actionmap-board">
      {/* Main Interactive Map Canvas */}
      <div className="map-canvas" role="region" aria-label="Interactive ActionMap roadmap">
        {/* Decorative terrain contour waves */}
        <svg
          className="map-svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="map-wave"
            d="M 0 70 Q 25 55 50 68 T 100 60 L 100 100 L 0 100 Z"
          />
          <path
            className="map-wave soft"
            d="M 0 42 Q 30 28 58 45 T 100 35 L 100 100 L 0 100 Z"
          />

          {/* Roadmap & Mind-Map Connection Lines */}
          {edges.map((edge, index) => {
            const isHighlighted =
              activeNodeId === edge.from.id || activeNodeId === edge.to.id;
            return (
              <path
                key={`${edge.from.id}-${edge.to.id}-${index}`}
                d={curvedPath(edge.from.x, edge.from.y, edge.to.x, edge.to.y)}
                className={`map-edge ${edge.type} ${isHighlighted ? "highlighted" : ""}`}
              />
            );
          })}
        </svg>

        {/* Focused Topic Banner when viewing a single topic's roadmap */}
        {focusedMap && (
          <div className="map-focus-bar">
            <span>
              🗺️ <b>{focusedMap.title}</b> — Topic Roadmap &amp; Mind Map
            </span>
            <button
              type="button"
              className="btn secondary small"
              onClick={() => {
                setFocusedMapId(null);
                setHoveredId(null);
                setSelectedId(null);
              }}
            >
              ← All topics map
            </button>
          </div>
        )}

        {/* Landmarks */}
        {nodes.map((node) => {
          const done = node.tasks.filter((t) => t.status === "completed").length;
          const total = node.tasks.length;
          const isCompleted = total > 0 && done === total;
          const isActive = activeNodeId === node.id;

          return (
            <div
              key={node.id}
              className={`map-landmark ${node.kind} ${isActive ? "active" : ""} ${
                isCompleted ? "completed" : ""
              }`}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              onMouseEnter={() => openHover(node.id)}
              onMouseLeave={scheduleCloseHover}
            >
              <button
                type="button"
                className="landmark-node"
                aria-label={`${node.title} (${done} of ${total} tasks completed)`}
                onFocus={() => openHover(node.id)}
                onClick={() => {
                  if (node.kind === "topic" && node.actionmap) {
                    setFocusedMapId(
                      focusedMapId === node.actionmap.id ? null : node.actionmap.id
                    );
                    setHoveredId(null);
                    setSelectedId(null);
                  } else {
                    openHover(node.id);
                  }
                }}
              >
                <span className="landmark-icon" aria-hidden="true">
                  {node.icon}
                </span>
                {isCompleted && (
                  <span className="landmark-check" title="All tasks completed">
                    ✓
                  </span>
                )}
              </button>
              <span className="landmark-label">{node.title}</span>
            </div>
          );
        })}

        {/* Enlarged Pop-up Card connected directly on the right side of the active topic */}
        {activeNode && (() => {
          const done = activeNode.tasks.filter((t) => t.status === "completed").length;
          const total = activeNode.tasks.length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const isCompleted = total > 0 && done === total;
          const clampedY = Math.min(Math.max(activeNode.y, 34), 66);

          return (
            <div
              className="map-popup on-right"
              style={{
                left: `calc(${activeNode.x}% + 48px)`,
                top: `${clampedY}%`,
              }}
              onMouseEnter={() => {
                if (hoveredId !== null) openHover(activeNode.id);
              }}
              onMouseLeave={() => {
                if (hoveredId !== null) scheduleCloseHover();
              }}
              role="dialog"
              aria-label={`${activeNode.title} details`}
            >
              <div className="map-popup-head">
                <div>
                  <div className="eyebrow">{activeNode.subtitle}</div>
                  <h4>
                    {activeNode.icon} {activeNode.title}
                  </h4>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className={`status-badge ${isCompleted ? "accepted" : ""}`}>
                    {isCompleted
                      ? "✓ Completed"
                      : total === 0
                        ? "No tasks yet"
                        : "○ Not completed"}
                  </span>
                  {selectedId === activeNode.id && (
                    <button
                      type="button"
                      className="btn secondary small"
                      aria-label={`Close ${activeNode.title} details`}
                      onClick={() => {
                        setSelectedId(null);
                        setHoveredId(null);
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <p className="map-popup-desc">{activeNode.description}</p>

              {activeNode.connectedNames.length > 0 && (
                <div className="map-popup-links">
                  <b>Connected in mind map:</b>{" "}
                  {activeNode.connectedNames.slice(0, 4).join(" · ")}
                </div>
              )}

              <div className="map-popup-progress-row">
                <span>
                  {done} / {total} tasks completed
                </span>
                <b>{pct}%</b>
              </div>
              <div className="progress" style={{ height: 11, marginTop: 10, marginBottom: 18 }}>
                <span style={{ width: `${pct}%` }} />
              </div>

              {/* Spacious To-do list ticks inside the enlarged card */}
              <div className="map-popup-todos">
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  TO-DO CHECKLIST
                </div>
                {activeNode.tasks.length === 0 ? (
                  <div style={{ fontSize: 16, color: "var(--muted)", lineHeight: 1.6 }}>
                    No tasks added yet for this topic.
                    {activeNode.actionmap && (
                      <button
                        type="button"
                        className="btn secondary small"
                        style={{ marginTop: 8, display: "block" }}
                        onClick={() =>
                          addTask(
                            activeNode.actionmap!.id,
                            activeNode.kind === "step"
                              ? activeNode.title
                              : `Start ${activeNode.title}`,
                            activeNode.kind === "step" ? activeNode.id : null
                          )
                        }
                      >
                        ＋ Add checklist task
                      </button>
                    )}
                  </div>
                ) : (
                  activeNode.tasks.map((task) => {
                    const checked = task.status === "completed";
                    return (
                      <label key={task.id} className="popup-todo-item">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTask(task.id)}
                        />
                        <span className={checked ? "task-done" : ""}>{task.title}</span>
                      </label>
                    );
                  })
                )}
              </div>

              {activeNode.actionmap && (
                <div className="map-popup-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => navigate(`/app/action-maps/${activeNode.actionmap!.id}`)}
                  >
                    {isCompleted ? "Review" : "Resume"}
                  </button>
                  {activeNode.kind === "topic" && (
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => {
                        setFocusedMapId(
                          focusedMapId === activeNode.actionmap!.id
                            ? null
                            : activeNode.actionmap!.id
                        );
                        setHoveredId(null);
                        setSelectedId(null);
                      }}
                    >
                      {focusedMapId === activeNode.actionmap!.id
                        ? "All topics"
                        : "Topic roadmap"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn secondary small"
                    onClick={() => handleRename(activeNode.actionmap!)}
                  >
                    Rename
                  </button>
                  {activeNode.actionmap.status !== "archived" && (
                    <button
                      type="button"
                      className="btn secondary small"
                      onClick={() => archiveActionMap(activeNode.actionmap!.id)}
                    >
                      Archive
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Right-Hand Landmarks Panel (stays original size) */}
      <aside className="landmarks-panel" aria-label="Landmarks list">
        <div className="panel-head" style={{ marginBottom: 12 }}>
          <h2 style={{ fontSize: 18 }}>📍 Landmarks</h2>
          <button
            type="button"
            className="landmarks-view-all"
            onClick={onSwitchToList}
          >
            View All →
          </button>
        </div>

        <div className="landmarks-list">
          {nodes.map((node) => {
            const done = node.tasks.filter((t) => t.status === "completed").length;
            const total = node.tasks.length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const isCompleted = total > 0 && done === total;
            const isActive = activeNodeId === node.id;

            return (
              <button
                key={node.id}
                type="button"
                className={`landmark-card ${isActive ? "active" : ""}`}
                aria-expanded={selectedId === node.id}
                onClick={() => toggleLandmarkSelection(node.id)}
              >
                <span className="landmark-card-icon" aria-hidden="true">
                  {node.icon}
                </span>
                <div className="landmark-card-body">
                  <b>{node.title}</b>
                  <small>
                    {done} / {total} tasks · {pct}% {isCompleted ? "· ✓ Done" : ""}
                  </small>
                </div>
                <span aria-hidden="true" style={{ opacity: 0.7 }}>
                  ›
                </span>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
