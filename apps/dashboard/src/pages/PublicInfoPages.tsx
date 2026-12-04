import { Link } from "react-router-dom";
import { ExtensionInstallGuide } from "../components/ExtensionInstallGuide";
import { useAppStore } from "../hooks/useAppStore";

const STEPS = [
  {
    num: "01",
    title: "Install the browser extension",
    text: "Keep reading and quick-capture tools beside your university portal or course pages.",
  },
  {
    num: "02",
    title: "Select or paste educational content",
    text: "Highlight confusing paragraphs on the web or paste an assignment brief directly into your dashboard.",
  },
  {
    num: "03",
    title: "Apply personal reading preferences",
    text: "Adjust font, spacing, background tint, reading ruler, and text-to-speech at any time without AI.",
  },
  {
    num: "04",
    title: "Request an explanation or simplification",
    text: "When you choose to ask, get clearer wording or vocabulary notes while keeping the original text visible.",
  },
  {
    num: "05",
    title: "Save useful material",
    text: "Keep original passages, simplified versions, and personal study notes together in your Learning Library.",
  },
  {
    num: "06",
    title: "Send assignment instructions to ActionMap",
    text: "Paste your brief and press Analyse when ready to break instructions into structured requirements.",
  },
  {
    num: "07",
    title: "Review extracted requirements",
    text: "Accept, edit, or reject each requirement while checking the unchanged original quotation beside it.",
  },
  {
    num: "08",
    title: "Convert confirmed requirements into tasks",
    text: "Build a practical, editable checklist with optional deadlines and notes at your own pace.",
  },
];

export function HowItWorksPage() {
  const { user } = useAppStore();

  return (
    <>
      <ExtensionInstallGuide />
      <section className="paper-section">
        <div className="section-inner">
          <div className="section-head">
            <div className="kicker">HOW IT WORKS</div>
            <h2>From assignment brief to calm next steps.</h2>
            <p>
              Follow the eight-step student workflow connecting the NeuroEase browser extension
              and student dashboard.
            </p>
          </div>

          <div className="two-grid">
            {STEPS.map((step) => (
              <article key={step.num} className="panel">
                <div className="eyebrow">STEP {step.num}</div>
                <h3>{step.title}</h3>
                <p style={{ color: "var(--muted)", marginBottom: 0 }}>{step.text}</p>
              </article>
            ))}
          </div>

          <div style={{ marginTop: 28 }}>
            <Link
              className="btn"
              to={
                user.signedIn
                  ? "/app/action-maps/new"
                  : "/login?redirect=%2Fapp%2Faction-maps%2Fnew"
              }
            >
              Try creating an ActionMap ✦
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function FeaturesPage() {
  return (
    <section className="paper-section">
      <div className="section-inner">
        <div className="section-head">
          <div className="kicker">PRODUCT CAPABILITIES</div>
          <h1>Four connected tools in one quiet workspace.</h1>
          <p>
            Designed for university and college students who benefit from clearer academic
            structure and adaptable reading presentation.
          </p>
        </div>

        <div className="two-grid">
          <article className="panel info-card-pop">
            <div className="eyebrow">01 · ACTIONMAP</div>
            <h3>Source-linked assignment planning</h3>
            <p style={{ color: "var(--muted)" }}>
              Turns dense assignment instructions into clear requirements paired with exact
              source quotations. You decide whether to accept, edit, or reject every item.
            </p>
          </article>
          <article className="panel info-card-pop">
            <div className="eyebrow">02 · MY ACCESSIBILITY</div>
            <h3>Configurable reading appearance</h3>
            <p style={{ color: "var(--muted)" }}>
              Switch between light, dark, system, or high-contrast interface themes, test
              fonts, spacing, reading ruler, focus mode, and read-aloud support.
            </p>
          </article>
          <article className="panel info-card-pop">
            <div className="eyebrow">03 · LEARNING LIBRARY</div>
            <h3>Original &amp; simplified material side by side</h3>
            <p style={{ color: "var(--muted)" }}>
              Save passages, vocabulary definitions, AI explanations, and personal study
              notes together so you never lose the original source meaning.
            </p>
          </article>
          <article className="panel info-card-pop">
            <div className="eyebrow">04 · BROWSER EXTENSION</div>
            <h3>Capture from anywhere you study</h3>
            <p style={{ color: "var(--muted)" }}>
              Send selected instructions straight to ActionMap or save helpful passages to
              your Learning Library while keeping preferences in sync.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

export function AboutPage() {
  return (
    <section className="paper-section">
      <div className="section-inner">
        <div className="section-head">
          <div className="kicker">ABOUT NEUROEASE</div>
          <h1>Turn complex academic instructions into clear, verifiable next steps.</h1>
          <p>
            We believe that accessing educational information should not require students to
            adapt to one rigid way of reading and learning. NeuroEase is being developed to
            make academic content more accessible and help students turn complicated
            instructions into manageable actions.
          </p>
        </div>

        <div className="two-grid">
          <article className="panel info-card-pop">
            <div className="eyebrow">1 · OUR MISSION</div>
            <h3>Why NeuroEase exists</h3>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              Give university and college students a calmer way to read academic content and
              unpack assignment briefs without losing control of the original text.
            </p>
          </article>

          <article className="panel info-card-pop">
            <div className="eyebrow">2 · THE PROBLEM</div>
            <h3>Why disconnected workflows matter</h3>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              Switching between portals, notes apps, text simplifiers, and manual checklists
              forces students to hold too much context in memory at once.
            </p>
          </article>

          <article className="panel info-card-pop">
            <div className="eyebrow">3 · OUR APPROACH</div>
            <h3>Access, understand, organise and express</h3>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              Combine personalised reading preferences, optional AI-assisted explanations, and
              source-linked task planning in one connected workspace.
            </p>
          </article>

          <article className="panel info-card-pop">
            <div className="eyebrow">4 · OUR PRINCIPLES</div>
            <h3>Personalisation, privacy &amp; transparency</h3>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              AI only runs when requested. Every extracted requirement stays linked to its
              source quotation and must be reviewed by the student.
            </p>
          </article>
        </div>

        <article className="panel info-card-pop" style={{ marginTop: 22, background: "#f5edda" }}>
          <div className="eyebrow">5 · OUR LIMITATIONS &amp; CURRENT STAGE</div>
          <h3>Honest prototype &amp; MVP note</h3>
          <p style={{ color: "var(--muted)", marginBottom: 0 }}>
            NeuroEase is actively being developed and tested. It is an academic support and
            organisation tool — it does not diagnose dyslexia, and completing a checklist
            task does not automatically verify that an academic requirement has been graded or
            satisfied.
          </p>
        </article>
      </div>
    </section>
  );
}

export function AccessibilityInfoPage() {
  const { user } = useAppStore();

  return (
    <section className="paper-section">
      <div className="section-inner">
        <div className="section-head">
          <div className="kicker">ACCESSIBILITY &amp; PERSONALISATION</div>
          <h1>Configurable reading support built for individual preferences.</h1>
          <p>
            Dyslexia and reading needs vary from person to person. Rather than prescribing one
            fixed font or colour as a universal fix, NeuroEase lets each student test and
            choose what feels clearest.
          </p>
        </div>

        <div className="three-grid">
          <article className="panel info-card-pop">
            <div className="eyebrow">INTERFACE</div>
            <h3>Theme &amp; scaling</h3>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              Light, dark, system, and high-contrast themes, interface text scaling, focus
              mode, and reduced-motion preferences.
            </p>
          </article>
          <article className="panel info-card-pop">
            <div className="eyebrow">READING</div>
            <h3>Typography &amp; spacing</h3>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              Test DM Sans, Atkinson Hyperlegible, Lexend, Georgia, or Arial, with adjustable
              font size, letter spacing, line height, and reading ruler.
            </p>
          </article>
          <article className="panel info-card-pop">
            <div className="eyebrow">VOICE &amp; CONTROL</div>
            <h3>Read aloud without AI</h3>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              Essential reading tools and browser read-aloud work locally without needing AI
              processing.
            </p>
          </article>
        </div>

        <div style={{ marginTop: 26 }}>
          <Link
            className="btn"
            to={
              user.signedIn
                ? "/app/accessibility"
                : "/login?redirect=%2Fapp%2Faccessibility"
            }
          >
            Try live reading controls ☼
          </Link>
        </div>
      </div>
    </section>
  );
}

