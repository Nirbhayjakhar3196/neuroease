import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/StateFeedback";
import { useAppStore } from "../hooks/useAppStore";

export function CreateActionMapPage() {
  const { courses, createActionMapFromBrief } = useAppStore();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState<string>("");
  const [instructions, setInstructions] = useState("");
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  async function runAnalysis() {
    setFormError("");
    if (instructions.trim().length < 10) {
      setFormError("Please paste at least 10 characters of assignment instructions.");
      return;
    }

    setStatus("loading");
    try {
      const created = await createActionMapFromBrief(
        title || "My new assignment",
        instructions,
        courseId || null
      );
      navigate(`/app/action-maps/${created.id}`);
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">CREATE ACTIONMAP</div>
          <h1>Start with the assignment brief</h1>
          <p>
            Turn complex academic instructions into clear, verifiable next steps.
          </p>
        </div>
        <button
          type="button"
          className="btn secondary"
          onClick={() => navigate("/app/action-maps")}
        >
          ← Back to ActionMaps
        </button>
      </div>

      {status === "loading" && (
        <div className="panel" style={{ textAlign: "center", padding: "32px 24px" }}>
          <LoadingState message="Analysing assignment instructions with Gemini AI..." />
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 8 }}>
            Extracting requirements, deadlines, and exact source quotations. Please wait...
          </p>
          <div style={{ marginTop: 16 }}>
            <button type="button" className="btn" disabled style={{ opacity: 0.75, cursor: "wait" }}>
              Creating ActionMap...
            </button>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="panel">
          <ErrorState onRetry={runAnalysis} />
          <div style={{ marginTop: 14, textAlign: "center" }}>
            <button
              type="button"
              className="btn secondary small"
              onClick={() => setStatus("idle")}
            >
              Return to original brief
            </button>
          </div>
        </div>
      )}

      {status === "idle" && (
        <section className="panel">
          <div className="field">
            <label htmlFor="create-title">Assignment title</label>
            <input
              id="create-title"
              type="text"
              placeholder="e.g., Renewable Energy Report"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="create-course">Course (optional)</label>
            <select
              id="create-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              <option value="">No course selected</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="create-brief">Original assignment instructions</label>
            <textarea
              id="create-brief"
              placeholder="Paste your assignment brief here..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>

          {formError && (
            <div className="state-box error" role="alert" style={{ padding: 12, marginBottom: 14 }}>
              {formError}
            </div>
          )}

          <div
            style={{
              padding: "12px 14px",
              background: "#f3ede0",
              borderLeft: "3px solid var(--blue-deep)",
              fontSize: 13,
              color: "var(--muted)",
              marginBottom: 16,
            }}
          >
            <b>What happens when you select Analyse:</b> Your pasted text is processed to
            suggest requirements linked back to exact quotes from your brief. Nothing is
            confirmed until you review and accept it.
          </div>

          <button type="button" className="btn" onClick={runAnalysis}>
            Analyse instructions ✦
          </button>
        </section>
      )}
    </div>
  );
}

