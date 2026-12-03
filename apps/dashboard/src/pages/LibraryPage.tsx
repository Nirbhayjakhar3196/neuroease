import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { LibraryItem, LibraryItemType } from "@neuroease/contracts";
import { LibraryShelfVisual } from "../components/LibraryShelfVisual";
import { EmptyState } from "../components/StateFeedback";
import { useAppStore } from "../hooks/useAppStore";

const TYPE_LABELS: Record<LibraryItemType, string> = {
  explanation: "AI explanation",
  simplified_text: "Simplified passage",
  vocabulary: "Vocabulary",
  academic_material: "Study material",
};

export function LibraryPage() {
  const navigate = useNavigate();
  const { library, favouriteIds, addLibraryItem, toggleFavouriteLibraryItem } =
    useAppStore();

  const [viewMode, setViewMode] = useState<"shelf" | "list">("shelf");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | LibraryItemType>("all");
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [itemType, setItemType] = useState<LibraryItemType>("explanation");
  const [originalContent, setOriginalContent] = useState("");
  const [processedContent, setProcessedContent] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");

  const filtered = library
    .filter((item) => (typeFilter === "all" ? true : item.itemType === typeFilter))
    .filter((item) => {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.originalContent.toLowerCase().includes(q) ||
        (item.processedContent ?? "").toLowerCase().includes(q)
      );
    });

  function handleSaveNew(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !originalContent.trim()) return;
    addLibraryItem({
      itemType,
      title,
      originalContent,
      processedContent,
      sourceUrl: sourceUrl.trim() || null,
    });
    setTitle("");
    setOriginalContent("");
    setProcessedContent("");
    setSourceUrl("");
    setShowAdd(false);
  }

  function openItemPage(item: LibraryItem) {
    navigate(`/app/library/${item.id}`);
  }

  return (
    <div>
      <div className="welcome">
        <div>
          <div className="eyebrow">YOUR SAVED MATERIALS</div>
          <h1>Learning Library 📚</h1>
          <p>
            Keep original passages, explanations, and personal study notes together in one
            place.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div className="view-toggle" role="group" aria-label="Learning Library view mode">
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
              className={`btn small ${viewMode === "shelf" ? "" : "secondary"}`}
              aria-pressed={viewMode === "shelf"}
              onClick={() => setViewMode("shelf")}
            >
              📖 Shelf View
            </button>
          </div>

          <button
            type="button"
            className="btn"
            onClick={() => setShowAdd((prev) => !prev)}
          >
            {showAdd ? "Close form" : "＋ Save material"}
          </button>
        </div>
      </div>

      {showAdd && (
        <section className="panel" aria-label="Save new learning material">
          <h2 style={{ marginTop: 0 }}>Save material to your bookshelf</h2>
          <form onSubmit={handleSaveNew}>
            <div className="two-grid">
              <div className="field">
                <label htmlFor="lib-title">Title</label>
                <input
                  id="lib-title"
                  type="text"
                  placeholder="e.g., Photosynthesis summary"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="lib-type">Category</label>
                <select
                  id="lib-type"
                  value={itemType}
                  onChange={(e) => setItemType(e.target.value as LibraryItemType)}
                >
                  <option value="explanation">AI explanation</option>
                  <option value="simplified_text">Simplified passage</option>
                  <option value="vocabulary">Vocabulary</option>
                  <option value="academic_material">Study material</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="lib-original">Original passage or wording</label>
              <textarea
                id="lib-original"
                placeholder="Paste the original academic wording..."
                value={originalContent}
                onChange={(e) => setOriginalContent(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="lib-processed">
                Simplified wording, explanation, or personal note (optional)
              </label>
              <textarea
                id="lib-processed"
                placeholder="Write a clearer note beside the original text..."
                value={processedContent}
                onChange={(e) => setProcessedContent(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="lib-source">Original source link (optional URL)</label>
              <input
                id="lib-source"
                type="text"
                placeholder="https://example.edu/article"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
              />
            </div>

            <button type="submit" className="btn small">
              Save to library
            </button>
          </form>
        </section>
      )}

      {viewMode === "shelf" ? (
        library.length === 0 ? (
          <EmptyState
            title="Your bookshelf is empty"
            description="Save a passage, vocabulary word, or explanation so you can revisit it anytime."
            actionLabel="Save material"
            onAction={() => setShowAdd(true)}
          />
        ) : (
          <LibraryShelfVisual
            items={library}
            favouriteIds={favouriteIds}
            onOpenItem={openItemPage}
            onToggleFavourite={toggleFavouriteLibraryItem}
            onSwitchToList={() => setViewMode("list")}
          />
        )
      ) : (
        <section className="panel">
          <div className="panel-head">
            <h2>On your bookshelf</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input
                type="text"
                aria-label="Search saved items"
                placeholder="Search saved items..."
                style={{ width: 210 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                aria-label="Filter by type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as "all" | LibraryItemType)}
              >
                <option value="all">All types</option>
                <option value="explanation">AI explanations</option>
                <option value="simplified_text">Simplified passages</option>
                <option value="vocabulary">Vocabulary</option>
                <option value="academic_material">Study materials</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No saved items match"
              description="Save a passage or explanation so you can compare the original text and simpler notes anytime."
              actionLabel="Save material"
              onAction={() => setShowAdd(true)}
            />
          ) : (
            <div className="library-grid">
              {filtered.map((item) => {
                const isFav = favouriteIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="library-item"
                    onClick={() => openItemPage(item)}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span className="eyebrow">{TYPE_LABELS[item.itemType]}</span>
                      {isFav && <span aria-label="Favourited">★</span>}
                    </div>
                    <h3 style={{ margin: "8px 0 6px" }}>{item.title}</h3>
                    <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>
                      {item.processedContent ?? item.originalContent}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
