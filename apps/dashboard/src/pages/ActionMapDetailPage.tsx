import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/StateFeedback";
import { StatusBadge } from "../components/StatusBadge";
import { useAppStore } from "../hooks/useAppStore";

export function ActionMapDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    actionMaps,
    courses,
    tasks,
    reviewRequirement,
    acceptAllAndGenerateTasks,
    addTask,
    toggleTask,
    editTask,
    deleteTask,
  } = useAppStore();

  const map = actionMaps.find((m) => m.id === id);

  const [editingReqId, setEditingReqId] = useState<string | null>(null);
  const [reqDraftText, setReqDraftText] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskReqId, setNewTaskReqId] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [confirmingAll, setConfirmingAll] = useState(false);

  if (!map) {
    return (
      <EmptyState
        title="ActionMap not found"
        description="This ActionMap may have been removed or the link is incomplete."
        actionLabel="Back to ActionMaps"
        onAction={() => navigate("/app/action-maps")}
      />
    );
  }

  const course = courses.find((c) => c.id === map.courseId);
  const mapTasks = tasks.filter((t) => t.actionmapId === map.id);
  const doneCount = mapTasks.filter((t) => t.status === "completed").length;

  function startEditRequirement(reqId: string, currentDescription: string) {
    setEditingReqId(reqId);
    setReqDraftText(currentDescription);
  }

  function saveEditRequirement(reqId: string) {
    if (reqDraftText.trim()) {
      reviewRequirement(map!.id, reqId, "edited", reqDraftText);
    }
    setEditingReqId(null);
  }

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask(map!.id, newTaskTitle, newTaskReqId || null, newTaskDue || null);
    setNewTaskTitle("");
    setNewTaskReqId("");
    setNewTaskDue("");
  }

  function handleEditTask(taskId: string, currentTitle: string) {
    const next = window.prompt("Update task wording:", currentTitle);
    if (next && next.trim()) {
      editTask(taskId, next);
    }
  }

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">
            {course ? `${course.title} · ` : ""}ACTIONMAP WORKSPACE
          </div>
          <h1>{map.title}</h1>
          <p>Review each requirement beside its original quotation, then plan your steps.</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <StatusBadge status={map.status} />
          <button
            type="button"
            className="btn secondary small"
            onClick={() => navigate("/app/action-maps")}
          >
            ← All ActionMaps
          </button>
        </div>
      </div>

      {/* Original assignment brief — always visible */}
      <section className="panel" aria-labelledby="original-brief-heading">
        <div className="panel-head">
          <h2 id="original-brief-heading">Original assignment brief</h2>
          <span className="eyebrow">SOURCE TEXT PRESERVED</span>
        </div>
        <div className="quote">{map.originalText}</div>
      </section>

      {/* Requirement review */}
      <section className="panel" aria-labelledby="req-review-heading">
        <div className="panel-head">
          <div>
            <h2 id="req-review-heading">Requirements to review</h2>
            <span className="eyebrow">{map.requirements.length} EXTRACTED</span>
          </div>
          <button
            type="button"
            className="btn small"
            disabled={confirmingAll}
            onClick={async () => {
              setConfirmingAll(true);
              try {
                await acceptAllAndGenerateTasks(map.id);
                navigate("/app/action-maps");
              } finally {
                setConfirmingAll(false);
              }
            }}
          >
            {confirmingAll ? "Creating tasks..." : "✓ Accept all & create tasks"}
          </button>
        </div>

        {map.requirements.map((req) => {
          const isEditing = editingReqId === req.id;

          return (
            <article key={req.id} className="requirement">
              <div style={{ flex: 1 }}>
                {isEditing ? (
                  <div>
                    <label htmlFor={`edit-req-${req.id}`} className="sr-only">
                      Edit requirement wording
                    </label>
                    <input
                      id={`edit-req-${req.id}`}
                      type="text"
                      value={reqDraftText}
                      onChange={(e) => setReqDraftText(e.target.value)}
                    />
                    <div className="requirement-actions">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => saveEditRequirement(req.id)}
                      >
                        Save edit
                      </button>
                      <button
                        type="button"
                        className="btn secondary small"
                        onClick={() => setEditingReqId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <b style={{ fontSize: 15 }}>{req.description}</b>
                    <span className="requirement-quote">
                      Original instruction: &ldquo;{req.sourceQuote}&rdquo;
                    </span>

                    {req.ambiguity?.isAmbiguous && (
                      <div
                        style={{
                          marginTop: 8,
                          padding: "8px 10px",
                          background: "#fae8be",
                          borderRadius: 4,
                          fontSize: 12,
                          color: "#573d06",
                        }}
                      >
                        <b>Needs clarification:</b> {req.ambiguity.reason}
                      </div>
                    )}

                    <div className="requirement-actions">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => reviewRequirement(map.id, req.id, "accepted")}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn secondary small"
                        onClick={() => startEditRequirement(req.id, req.description)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn secondary small"
                        onClick={() => reviewRequirement(map.id, req.id, "rejected")}
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        className="btn secondary small"
                        onClick={() => addTask(map.id, req.description, req.id)}
                      >
                        ＋ Make task
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <StatusBadge status={req.reviewStatus} />
            </article>
          );
        })}
      </section>

      {/* Task checklist */}
      <section className="panel" aria-labelledby="tasks-heading">
        <div className="panel-head">
          <h2 id="tasks-heading">Tasks from your plan</h2>
          <span className="eyebrow">
            {doneCount} OF {mapTasks.length} COMPLETE
          </span>
        </div>

        <form onSubmit={handleAddTask} style={{ marginBottom: 16 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1fr auto auto",
              gap: 10,
              alignItems: "end",
            }}
          >
            <div>
              <label htmlFor="new-task-title" style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                New task
              </label>
              <input
                id="new-task-title"
                type="text"
                placeholder="Write a clear next step..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="new-task-req" style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Link to requirement (optional)
              </label>
              <select
                id="new-task-req"
                value={newTaskReqId}
                onChange={(e) => setNewTaskReqId(e.target.value)}
              >
                <option value="">No specific requirement</option>
                {map.requirements.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.description.slice(0, 48)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="new-task-due" style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                Due date (optional)
              </label>
              <input
                id="new-task-due"
                type="date"
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
              />
            </div>

            <button type="submit" className="btn small">
              Add task
            </button>
          </div>
        </form>

        {mapTasks.length === 0 ? (
          <p style={{ color: "var(--muted)", margin: 0 }}>
            No tasks yet. Add one above or click &ldquo;Make task&rdquo; on any requirement.
          </p>
        ) : (
          mapTasks.map((task) => {
            const linkedReq = map.requirements.find((r) => r.id === task.requirementId);
            return (
              <div key={task.id} className="task-row">
                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={task.status === "completed"}
                    onChange={() => toggleTask(task.id)}
                  />
                  <div>
                    <span className={task.status === "completed" ? "task-done" : ""}>
                      {task.title}
                    </span>
                    {linkedReq && (
                      <small style={{ display: "block", color: "var(--muted)", fontSize: 11 }}>
                        Linked requirement: {linkedReq.description}
                      </small>
                    )}
                    {task.dueDate && (
                      <small style={{ display: "block", color: "var(--muted)", fontSize: 11 }}>
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </small>
                    )}
                  </div>
                </label>

                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn secondary small"
                    onClick={() => handleEditTask(task.id, task.title)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn secondary small"
                    onClick={() => setTaskToDelete(task.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}

        <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 14, marginBottom: 0 }}>
          Completing a task updates your checklist; it does not automatically prove that an
          academic requirement has been satisfied.
        </p>
      </section>

      <ConfirmDialog
        open={taskToDelete !== null}
        title="Delete this task?"
        message="This will remove the task from your ActionMap checklist."
        onCancel={() => setTaskToDelete(null)}
        onConfirm={() => {
          if (taskToDelete) deleteTask(taskToDelete);
          setTaskToDelete(null);
        }}
      />
    </div>
  );
}

