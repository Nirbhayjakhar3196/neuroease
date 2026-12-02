import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppStore } from "../hooks/useAppStore";

export function CoursesPage() {
  const { courses, actionMaps, addCourse, renameCourse } = useAppStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  function handleAddCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addCourse(title, description);
    setTitle("");
    setDescription("");
  }

  function handleRename(id: string, currentTitle: string) {
    const next = window.prompt("Rename course:", currentTitle);
    if (next && next.trim()) {
      renameCourse(id, next);
    }
  }

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">ORGANISE BY SUBJECT</div>
          <h1>My Courses 📂</h1>
          <p>Group your ActionMaps and study materials by subject.</p>
        </div>
      </div>

      <section className="panel">
        <h2 style={{ marginTop: 0 }}>Add a subject</h2>
        <form onSubmit={handleAddCourse}>
          <div className="two-grid">
            <div className="field">
              <label htmlFor="course-title">Subject name</label>
              <input
                id="course-title"
                type="text"
                placeholder="e.g., Computer Science"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="course-desc">Short note (optional)</label>
              <input
                id="course-desc"
                type="text"
                placeholder="e.g., Term 2 assignments"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn small">
            ＋ Add course
          </button>
        </form>
      </section>

      <div className="two-grid">
        {courses.map((course) => {
          const linkedMaps = actionMaps.filter((m) => m.courseId === course.id);
          return (
            <article key={course.id} className="panel">
              <div className="panel-head">
                <h2 style={{ margin: 0 }}>{course.title}</h2>
                <button
                  type="button"
                  className="btn secondary small"
                  onClick={() => handleRename(course.id, course.title)}
                >
                  Rename
                </button>
              </div>
              {course.description && (
                <p style={{ color: "var(--muted)", marginTop: 0 }}>{course.description}</p>
              )}
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                {linkedMaps.length} LINKED ACTIONMAP(S)
              </div>
              {linkedMaps.length === 0 ? (
                <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>
                  No ActionMaps assigned yet.
                </p>
              ) : (
                linkedMaps.map((m) => (
                  <div key={m.id} className="mini-req">
                    <Link
                      to={`/app/action-maps/${m.id}`}
                      style={{ textDecoration: "underline", fontWeight: 600 }}
                    >
                      {m.title}
                    </Link>
                  </div>
                ))
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

