import { Link } from "react-router-dom";
import { DownloadExtensionButton } from "../components/DownloadExtensionButton";
import { useAppStore } from "../hooks/useAppStore";

function authTarget(signedIn: boolean, destination: string, authMode: "login" | "signup" = "login") {
  if (signedIn) return destination;
  return `/${authMode}?redirect=${encodeURIComponent(destination)}`;
}

export function LandingPage() {
  const { user } = useAppStore();

  return (
    <div>
      {/* Section 1 — Hero and USP */}
      <section className="hero">
        <div>
          <div className="kicker">A little more ease in your learning ✳</div>
          <h1>
            Turn complex academic instructions into{" "}
            <span>clear, verifiable next steps.</span>
          </h1>
          <p className="lead">
            NeuroEase combines personalised reading support with ActionMap, a calm student
            workspace that converts assignment instructions into editable tasks linked to
            their original wording.
          </p>
          <div className="hero-actions">
            <Link
              className="btn"
              to={authTarget(user.signedIn, "/app/action-maps/new", "login")}
            >
              Create an ActionMap ✦
            </Link>
            <DownloadExtensionButton />
            <a className="btn secondary" href="#how">
              Explore how it works ↓
            </a>
          </div>
          <div className="micro">
            Your original instructions stay close. Your plan stays yours.
            <br />
            <Link className="install-guide-link" to="/how-it-works">
              First time installing? Follow the step-by-step guide →
            </Link>
          </div>
        </div>

        <div className="art" aria-hidden="true">
          <div className="blob" />
          <div className="rays">〰</div>
          <div className="paper-eyes">
            <div className="eye" />
            <div className="eye" />
          </div>
          <div className="smile" />
          <div className="hero-scrap">
            <div className="kicker">YOUR ASSIGNMENT, MADE CLEARER</div>
            <h3>One thing at a time.</h3>
            <p>Read in your way · Review what matters · Choose your next step</p>
          </div>
          <div className="sticker sun">✳ You&apos;ve got this!</div>
          <div className="sticker sage">made for your way ↗</div>
        </div>
      </section>

      {/* Section 2 — The problem */}
      <section className="paper-section alt-cream torn-top">
        <div className="section-inner">
          <div className="section-head">
            <div className="kicker">WHY THIS WORKSPACE EXISTS</div>
            <h2>Stop juggling five apps just to start one assignment.</h2>
            <p>
              Students often read briefs on a university portal, copy paragraphs into notes,
              ask another tool to simplify tricky wording, build a checklist manually, and
              keep switching tabs to verify nothing was missed. Existing reading tools help
              with pieces of the process, but NeuroEase connects reading, understanding, and
              planning in one place.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3 — How NeuroEase works */}
      <section className="paper-section torn-top" id="how">
        <div className="section-inner">
          <div className="section-head">
            <div className="kicker">HOW NEUROEASE WORKS</div>
            <h2>
              Three small steps.
              <br />
              One connected workspace.
            </h2>
            <p>
              Move from reading to understanding to doing, without losing sight of the
              original material.
            </p>
          </div>

          <div className="three-grid">
            <article className="feature-scrap">
              <div className="kicker">01 · ACCESS</div>
              <h3>Read in your preferred way</h3>
              <p>
                Adjust font, size, letter spacing, paper tint, reading ruler, and text-to-speech
                to suit how you read best.
              </p>
            </article>
            <article className="feature-scrap">
              <div className="kicker">02 · UNDERSTAND</div>
              <h3>Get contextual explanations</h3>
              <p>
                Ask for simpler wording or vocabulary notes only when you ask for them, while
                keeping the original text right beside it.
              </p>
            </article>
            <article className="feature-scrap">
              <div className="kicker">03 · ORGANISE</div>
              <h3>Turn requirements into actions</h3>
              <p>
                Unpack assignment instructions into reviewable requirements linked to source
                quotations and student-approved tasks.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 4 — Feature highlights */}
      <section className="paper-section alt-cream torn-top" id="features">
        <div className="section-inner">
          <div className="section-head">
            <div className="kicker">FEATURE HIGHLIGHTS</div>
            <h2>Everything built around student clarity.</h2>
          </div>

          <div className="features-grid">
            <article className="feature-scrap info-card-pop">
              <div style={{ fontSize: 30 }}>🧩</div>
              <h3>Browser Extension</h3>
              <p>Select difficult passages or assignment instructions on any study page.</p>
            </article>
            <article className="feature-scrap info-card-pop">
              <div style={{ fontSize: 30 }}>📖</div>
              <h3>Accessibility Profile</h3>
              <p>Save your own typography, spacing, contrast, ruler, and speech settings.</p>
            </article>
            <article className="feature-scrap info-card-pop">
              <div style={{ fontSize: 30 }}>✂️</div>
              <h3>ActionMap</h3>
              <p>Extract requirements, verify them against source quotes, and plan tasks.</p>
            </article>
            <article className="feature-scrap info-card-pop">
              <div style={{ fontSize: 30 }}>🧺</div>
              <h3>Learning Library</h3>
              <p>Keep original passages, explanations, and personal study notes together.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 5 — ActionMap demonstration */}
      <section className="paper-section alt-blue torn-top">
        <div className="section-inner action-layout">
          <div>
            <div className="kicker">THE HEART OF NEUROEASE</div>
            <h2>
              Meet your
              <br />
              ActionMap.
            </h2>
            <p className="lead" style={{ fontSize: 15 }}>
              Not another chatbot. A visual plan that helps you see what an assignment asks,
              review every AI-extracted interpretation beside its source quote, and decide
              what to do next.
            </p>
            <Link
              className="btn"
              to={authTarget(user.signedIn, "/app/action-maps", "login")}
            >
              Explore ActionMap →
            </Link>
          </div>

          <div className="sample-paper">
            <div className="kicker">ORIGINAL ASSIGNMENT BRIEF</div>
            <blockquote>
              &ldquo;Prepare a report comparing at least two renewable-energy technologies.
              Include a cost analysis, environmental impact assessment, five peer-reviewed
              sources and an evidence-based recommendation.&rdquo;
            </blockquote>
            <div className="kicker">SOURCE-LINKED REQUIREMENTS TO REVIEW</div>
            <div className="mini-req">✳ Compare at least two technologies (Accepted)</div>
            <div className="mini-req">✳ Include cost and environmental analysis (Needs review)</div>
            <div className="mini-req">✳ Find five peer-reviewed sources (Needs review)</div>
            <div className="mini-req">✳ Make an evidence-based recommendation (Needs review)</div>
          </div>
        </div>
      </section>

      {/* Section 6 & 7 — Personalisation & Trust and transparency */}
      <section className="paper-section torn-top" id="about">
        <div className="section-inner two-grid">
          <div className="panel info-card-pop">
            <div className="kicker">PERSONALISATION</div>
            <h3>Your reading setup, not a fixed template.</h3>
            <p style={{ color: "var(--muted)" }}>
              Every student reads differently. Configure your own font, text size, spacing,
              paper tint, reading ruler, focus mode, and speech speed — with live preview
              before saving.
            </p>
            <Link className="btn secondary small" to="/accessibility-info">
              See accessibility options
            </Link>
          </div>

          <div className="panel info-card-pop">
            <div className="kicker">TRUST AND TRANSPARENCY</div>
            <h3>Support without taking the steering wheel.</h3>
            <ul style={{ paddingLeft: 18, margin: "10px 0 0", color: "var(--muted)" }}>
              <li>AI-generated requirements are always reviewed by the student.</li>
              <li>Original wording and quotations stay visible beside explanations.</li>
              <li>NeuroEase does not diagnose dyslexia or make medical claims.</li>
              <li>AI processing only runs when you explicitly ask for it.</li>
              <li>Essential reading controls work completely without AI.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 8 — Call to action */}
      <section className="cta-band torn-top">
        <div className="kicker">YOUR SPACE. YOUR PACE.</div>
        <h2>Let&apos;s make the next step feel possible.</h2>
        <p style={{ color: "var(--muted)", marginBottom: 22 }}>
          Step inside the student workspace and try creating or reviewing an ActionMap.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            className="btn"
            to={authTarget(user.signedIn, "/app/dashboard", "login")}
          >
            Open student workspace ✿
          </Link>
          <Link
            className="btn secondary"
            to={authTarget(user.signedIn, "/app/dashboard", "signup")}
          >
            Create an account
          </Link>
        </div>
      </section>
    </div>
  );
}

