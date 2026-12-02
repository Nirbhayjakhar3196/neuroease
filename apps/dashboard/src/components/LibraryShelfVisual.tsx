import { useState } from "react";
import type { LibraryItem, LibraryItemType } from "@neuroease/contracts";
import { useAppStore } from "../hooks/useAppStore";

const TYPE_LABELS: Record<LibraryItemType, string> = {
  explanation: "EXPLANATION",
  simplified_text: "SAVED PASSAGE",
  vocabulary: "VOCABULARY",
  academic_material: "STUDY NOTE",
};

function estimateReadTime(item: LibraryItem) {
  const words = `${item.originalContent} ${item.processedContent ?? ""}`
    .trim()
    .split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 65));
  return `${mins} min read`;
}

// Clean, lightweight SVG illustrations for each type of saved study material
function BookIllustration({ type, title }: { type: LibraryItemType; title: string }) {
  if (type === "vocabulary") {
    return (
      <svg className="shelf-svg" viewBox="0 0 88 106" aria-hidden="true">
        <rect x="10" y="6" width="68" height="94" rx="6" fill="#d9c6a3" stroke="#5c4b37" strokeWidth="2.5" />
        <rect x="10" y="6" width="12" height="94" rx="3" fill="#b89f74" stroke="#5c4b37" strokeWidth="2" />
        <rect x="28" y="20" width="42" height="30" rx="4" fill="#fffaf0" stroke="#9b8868" strokeWidth="1.5" />
        <text x="49" y="34" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#303a34" fontFamily="Fraunces, serif">
          {title.slice(0, 10)}
        </text>
        <line x1="32" y1="62" x2="66" y2="62" stroke="#85745a" strokeWidth="2" strokeLinecap="round" />
        <line x1="32" y1="70" x2="60" y2="70" stroke="#85745a" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === "simplified_text") {
    return (
      <svg className="shelf-svg wide" viewBox="0 0 128 96" aria-hidden="true">
        <rect x="6" y="10" width="116" height="78" rx="6" fill="#7c8f79" stroke="#3c4c3a" strokeWidth="2.5" />
        <rect x="12" y="14" width="50" height="70" rx="3" fill="#fffaf0" stroke="#d0c6b3" strokeWidth="1.5" />
        <rect x="66" y="14" width="50" height="70" rx="3" fill="#fffdf7" stroke="#d0c6b3" strokeWidth="1.5" />
        <rect x="18" y="24" width="32" height="6" rx="2" fill="#e9ce8c" />
        <line x1="18" y1="38" x2="54" y2="38" stroke="#9ea69c" strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="46" x2="50" y2="46" stroke="#9ea69c" strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="54" x2="52" y2="54" stroke="#9ea69c" strokeWidth="2" strokeLinecap="round" />
        <line x1="74" y1="28" x2="108" y2="28" stroke="#7d9891" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="74" y1="38" x2="104" y2="38" stroke="#9ea69c" strokeWidth="2" strokeLinecap="round" />
        <line x1="74" y1="46" x2="106" y2="46" stroke="#9ea69c" strokeWidth="2" strokeLinecap="round" />
        <line x1="74" y1="54" x2="98" y2="54" stroke="#9ea69c" strokeWidth="2" strokeLinecap="round" />
        <path d="M98 10 v14 l4 -3 l4 3 v-14 z" fill="#d97b66" />
      </svg>
    );
  }

  if (type === "academic_material") {
    return (
      <svg className="shelf-svg" viewBox="0 0 88 104" aria-hidden="true">
        <rect x="10" y="14" width="68" height="84" rx="7" fill="#c7b296" stroke="#5b4a36" strokeWidth="2.5" />
        <rect x="30" y="6" width="28" height="14" rx="4" fill="#9ea8a2" stroke="#47524c" strokeWidth="2" />
        <rect x="18" y="24" width="52" height="66" rx="4" fill="#fffdf7" stroke="#d8cfbd" strokeWidth="1.5" />
        <rect x="24" y="34" width="12" height="12" rx="2" fill="#cbd9c3" stroke="#56725a" strokeWidth="1.5" />
        <path d="M27 40 l2.5 2.5 l4.5 -5" fill="none" stroke="#2f5436" strokeWidth="2" strokeLinecap="round" />
        <line x1="42" y1="40" x2="62" y2="40" stroke="#7f857e" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="24" y="54" width="12" height="12" rx="2" fill="#fffaf0" stroke="#858b83" strokeWidth="1.5" />
        <line x1="42" y1="60" x2="62" y2="60" stroke="#7f857e" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24" y1="76" x2="58" y2="76" stroke="#c0b8a8" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  // explanation: open book
  return (
    <svg className="shelf-svg wide" viewBox="0 0 128 96" aria-hidden="true">
      <rect x="6" y="12" width="116" height="76" rx="6" fill="#6b8378" stroke="#394a42" strokeWidth="2.5" />
      <path d="M14 16 Q38 10 64 18 L64 82 Q38 76 14 82 Z" fill="#fffdf6" stroke="#d5ccb8" strokeWidth="1.5" />
      <path d="M114 16 Q90 10 64 18 L64 82 Q90 76 114 82 Z" fill="#fffaf0" stroke="#d5ccb8" strokeWidth="1.5" />
      <line x1="22" y1="30" x2="54" y2="30" stroke="#9ea49b" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="39" x2="52" y2="39" stroke="#9ea49b" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="48" x2="54" y2="48" stroke="#9ea49b" strokeWidth="2" strokeLinecap="round" />
      <line x1="22" y1="57" x2="46" y2="57" stroke="#9ea49b" strokeWidth="2" strokeLinecap="round" />
      <line x1="74" y1="30" x2="106" y2="30" stroke="#9ea49b" strokeWidth="2" strokeLinecap="round" />
      <line x1="74" y1="39" x2="104" y2="39" stroke="#9ea49b" strokeWidth="2" strokeLinecap="round" />
      <line x1="74" y1="48" x2="106" y2="48" stroke="#9ea49b" strokeWidth="2" strokeLinecap="round" />
      <path d="M98 14 v22 l5 -4 l5 4 v-22 z" fill="#e9ce8c" stroke="#96700f" strokeWidth="1.2" />
    </svg>
  );
}

export function LibraryShelfVisual({
  items,
  favouriteIds,
  onOpenItem,
  onToggleFavourite,
  onDeleteItem,
  onSwitchToList,
}: {
  items: LibraryItem[];
  favouriteIds: string[];
  onOpenItem: (item: LibraryItem) => void;
  onToggleFavourite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onSwitchToList: () => void;
}) {
  const { showToast, preferences } = useAppStore();
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [sideSearch, setSideSearch] = useState("");
  const [sideType, setSideType] = useState<"all" | LibraryItemType>("all");

  const sideFiltered = items
    .filter((item) => (sideType === "all" ? true : item.itemType === sideType))
    .filter((item) => {
      const q = sideSearch.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.originalContent.toLowerCase().includes(q) ||
        (item.processedContent ?? "").toLowerCase().includes(q)
      );
    });

  const shelfSource = sideFiltered.length > 0 ? sideFiltered : items;
  const activeItem = shelfSource.find((i) => i.id === activeId) ?? shelfSource[0] ?? null;

  // Split items cleanly into two bookshelf rows
  const mid = Math.ceil(shelfSource.length / 2);
  const topShelf = shelfSource.slice(0, Math.max(2, mid));
  const bottomShelf = shelfSource.slice(Math.max(2, mid));

  function handleListen(item: LibraryItem) {
    if (!("speechSynthesis" in window)) {
      showToast("Read aloud is not supported in this browser.");
      return;
    }
    if (speakingId === item.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      showToast("Stopped reading.");
      return;
    }
    window.speechSynthesis.cancel();
    const spoken = `${item.title}. ${item.processedContent ?? item.originalContent}`;
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.rate = preferences.speechRate;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(item.id);
    window.speechSynthesis.speak(utterance);
    showToast(`Reading "${item.title}" aloud.`);
  }

  function renderShelfRow(rowItems: LibraryItem[], label: string) {
    return (
      <div className="shelf-row" aria-label={label}>
        <div className="shelf-items">
          {rowItems.map((item) => {
            const isActive = activeItem?.id === item.id;
            const isFav = favouriteIds.includes(item.id);
            const isSpeaking = speakingId === item.id;

            return (
              <div
                key={item.id}
                className={`shelf-slot ${isActive ? "active" : ""}`}
                onMouseEnter={() => setActiveId(item.id)}
              >
                <button
                  type="button"
                  className="shelf-book-btn"
                  onClick={() => setActiveId(item.id)}
                  onDoubleClick={() => onOpenItem(item)}
                  aria-label={`${item.title} (${TYPE_LABELS[item.itemType]})`}
                >
                  <BookIllustration type={item.itemType} title={item.title} />
                </button>

                {/* Clean Info Card right beside the book */}
                <div className={`shelf-card ${isActive ? "focused" : ""}`}>
                  <div className="shelf-card-meta">
                    <span className="eyebrow">{TYPE_LABELS[item.itemType]}</span>
                    <button
                      type="button"
                      className="shelf-star-btn"
                      aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
                      onClick={() => onToggleFavourite(item.id)}
                    >
                      {isFav ? "★" : "☆"}
                    </button>
                  </div>

                  <h3>{item.title}</h3>
                  <div className="shelf-card-sub">
                    <span>🕒 {estimateReadTime(item)}</span>
                    {item.processedContent && <span>· Note saved</span>}
                  </div>

                  {isActive && (
                    <div className="shelf-card-actions">
                      <button
                        type="button"
                        className="btn secondary small"
                        onClick={() => handleListen(item)}
                      >
                        {isSpeaking ? "■ Stop" : "🔊 Listen"}
                      </button>
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => onOpenItem(item)}
                      >
                        ▷ Open
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="shelf-plank" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="library-shelf-board">
      {/* Main Bookshelf Canvas */}
      <section className="shelf-canvas" aria-label="Current Reads and Insights">
        <div className="panel-head" style={{ marginBottom: 18 }}>
          <div>
            <div className="eyebrow">BOOKSHELF</div>
            <h2 style={{ margin: "4px 0 0" }}>Current Reads &amp; Insights</h2>
          </div>
          <span className="status-badge">
            {items.length} saved item{items.length === 1 ? "" : "s"}
          </span>
        </div>

        {renderShelfRow(topShelf, "Top shelf")}
        {bottomShelf.length > 0 && renderShelfRow(bottomShelf, "Bottom shelf")}
      </section>

      {/* Right-Hand Library Items Side Panel (shows every item's details under its title) */}
      <aside className="library-side-panel" aria-label="Library items list">
        <div className="panel-head" style={{ marginBottom: 10 }}>
          <h2 style={{ fontSize: 18 }}>📚 Library Items</h2>
          <button
            type="button"
            className="landmarks-view-all"
            onClick={onSwitchToList}
          >
            View All →
          </button>
        </div>

        <div style={{ display: "grid", gap: 8, marginBottom: 12 }}>
          <input
            type="text"
            aria-label="Search saved items"
            placeholder="Search saved items..."
            value={sideSearch}
            onChange={(e) => setSideSearch(e.target.value)}
          />
          <select
            aria-label="Filter saved items by type"
            value={sideType}
            onChange={(e) => setSideType(e.target.value as "all" | LibraryItemType)}
          >
            <option value="all">All types</option>
            <option value="vocabulary">Vocabulary</option>
            <option value="explanation">Explanations</option>
            <option value="simplified_text">Simplified passages</option>
            <option value="academic_material">Academic material</option>
          </select>
        </div>

        <div className="landmarks-list">
          {sideFiltered.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0" }}>
              No saved items match your search or filter.
            </p>
          ) : (
            sideFiltered.map((item) => {
              const isActive = activeItem?.id === item.id;
              const isFav = favouriteIds.includes(item.id);
              const icon =
                item.itemType === "vocabulary"
                  ? "📕"
                  : item.itemType === "simplified_text"
                    ? "📓"
                    : item.itemType === "academic_material"
                      ? "📋"
                      : "📖";

              return (
                <article
                  key={item.id}
                  className={`library-side-item ${isActive ? "active" : ""}`}
                  onMouseEnter={() => setActiveId(item.id)}
                >
                  <div className="library-side-item-head">
                    <span className="landmark-card-icon" aria-hidden="true">
                      {icon}
                    </span>
                    <div className="landmark-card-body">
                      <b>{item.title}</b>
                      <small>
                        {TYPE_LABELS[item.itemType]} · {estimateReadTime(item)}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="shelf-star-btn"
                      aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
                      onClick={() => onToggleFavourite(item.id)}
                    >
                      {isFav ? "★" : "☆"}
                    </button>
                  </div>

                  {/* Item details shown directly under the title inside the side bar */}
                  <div className="library-side-detail">
                    {item.processedContent && (
                      <p className="library-side-note">
                        <b>Saved note:</b> {item.processedContent}
                      </p>
                    )}
                    <p className="library-side-orig">
                      <b>Original:</b> {item.originalContent}
                    </p>
                  </div>

                  <div className="library-side-actions">
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => onOpenItem(item)}
                    >
                      Open
                    </button>
                    {item.sourceUrl && (
                      <a
                        className="library-source-link"
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Source ↗
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn secondary small"
                      onClick={() => onDeleteItem(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
