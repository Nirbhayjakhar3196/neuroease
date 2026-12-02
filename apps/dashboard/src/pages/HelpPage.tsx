import { Link } from "react-router-dom";

export function HelpPage() {
  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">HOW TO USE NEUROEASE</div>
          <h1>Help &amp; Guidance 💡</h1>
          <p>Simple answers on getting started with ActionMaps, Library, and Accessibility.</p>
        </div>
      </div>

      <div className="two-grid">
        <article className="panel">
          <div className="eyebrow">01 · ACTIONMAP</div>
          <h3>How requirement review works</h3>
          <p style={{ color: "var(--muted)" }}>
            When you paste an assignment brief and click <b>Analyse instructions</b>,
            NeuroEase extracts requirements and keeps the exact original wording underneath.
            Always click <b>Accept</b>, <b>Edit</b>, or <b>Reject</b> so your plan reflects
            what you actually need to do.
          </p>
          <Link className="btn small" to="/app/action-maps/new">
            Create an ActionMap
          </Link>
        </article>

        <article className="panel">
          <div className="eyebrow">02 · ACCESSIBILITY</div>
          <h3>Personalising your reading space</h3>
          <p style={{ color: "var(--muted)" }}>
            In <b>My Accessibility</b>, you can test font families, text sizes, spacing,
            paper tones, a reading ruler, focus mode, and read-aloud speed. None of these
            reading tools require AI.
          </p>
          <Link className="btn secondary small" to="/app/accessibility">
            Open My Accessibility
          </Link>
        </article>
      </div>
    </div>
  );
}

