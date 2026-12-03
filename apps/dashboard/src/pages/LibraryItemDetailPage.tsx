import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { LibraryItemType } from "@neuroease/contracts";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState } from "../components/StateFeedback";
import { useAppStore } from "../hooks/useAppStore";

const TYPE_LABELS: Record<LibraryItemType, string> = {
  explanation: "EXPLANATION",
  simplified_text: "SAVED PASSAGE",
  vocabulary: "VOCABULARY",
  academic_material: "STUDY MATERIAL",
};

export function LibraryItemDetailPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const {
    library,
    favouriteIds,
    preferences,
    updateLibraryNote,
    toggleFavouriteLibraryItem,
    deleteLibraryItem,
    showToast,
  } = useAppStore();

  const item = library.find((entry) => entry.id === itemId) ?? null;

  const [noteDraft, setNoteDraft] = useState(item?.processedContent ?? "");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  // Sync draft note & move keyboard focus to the page heading on navigation
  useEffect(() => {
    setNoteDraft(item?.processedContent ?? "");
    headingRef.current?.focus();
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    };
  }, [itemId, item?.processedContent]);

  function handleListen() {
    if (!item) return;
    if (!("speechSynthesis" in window)) {
      showToast("Read aloud is not supported in this browser.");
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      showToast("Read aloud stopped.");
      return;
    }
    window.speechSynthesis.cancel();
    const spoken = `${item.title}. Original: ${item.originalContent}. ${
      noteDraft.trim() ? "Note: " + noteDraft.trim() : ""
    }`;
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.rate = preferences.speechRate;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
    showToast("Reading saved material aloud.");
  }

  const isFav = item ? favouriteIds.includes(item.id) : false;

  return (
    <div>
      {/* Keep the Learning Library heading section at the top */}
      <div className="welcome">
        <div>
          <div className="eyebrow">YOUR SAVED MATERIALS</div>
          <h1 ref={headingRef} tabIndex={-1}>
            Learning Library 📚
          </h1>
          <p>
            Keep original passages, explanations, and personal study notes together in one
            place.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <button
          type="button"
          className="btn secondary small"
          onClick={() => navigate("/app/library")}
        >
          ← Back to Library
        </button>
      </div>

      {!item ? (
        <EmptyState
          title="Item not found"
          description="This saved material may have been deleted or the link is no longer valid."
          actionLabel="← Back to Library"
          onAction={() => navigate("/app/library")}
        />
      ) : (
        <section className="shelf-canvas" aria-labelledby="library-item-title">
          <div style={{ marginBottom: 16 }}>
            <span className="eyebrow">{TYPE_LABELS[item.itemType]}</span>
            <h2 id="library-item-title" style={{ marginTop: 6, marginBottom: 0 }}>
              {item.title}
            </h2>
          </div>

          <div className="eyebrow">ORIGINAL PASSAGE</div>
          <div className="quote">{item.originalContent}</div>

          {item.sourceUrl && (
            <div style={{ marginBottom: 18 }}>
              <a
                className="library-source-link"
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open original source ↗
              </a>
            </div>
          )}

          <div className="field">
            <label htmlFor="detail-note">EXPLANATION / PERSONAL NOTE</label>
            <textarea
              id="detail-note"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Add your own note or explanation..."
            />
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 16,
            }}
          >
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn small"
                onClick={() => updateLibraryNote(item.id, noteDraft)}
              >
                Save note
              </button>

              <button
                type="button"
                className="btn secondary small"
                aria-pressed={isSpeaking}
                aria-label={isSpeaking ? "Stop reading aloud" : "Listen to saved material"}
                onClick={handleListen}
              >
                {isSpeaking ? "■ Stop" : "🔊 Listen"}
              </button>

              <button
                type="button"
                className="btn secondary small"
                aria-pressed={isFav}
                aria-label={
                  isFav
                    ? `Remove ${item.title} from favourites`
                    : `Add ${item.title} to favourites`
                }
                onClick={() => toggleFavouriteLibraryItem(item.id)}
              >
                {isFav ? "★ Favourited" : "☆ Favourite"}
              </button>
            </div>

            <button
              type="button"
              className="btn danger small"
              onClick={() => setConfirmDeleteOpen(true)}
            >
              Delete
            </button>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete saved item?"
        message="This will permanently remove this saved material from your Learning Library."
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          if (item) {
            deleteLibraryItem(item.id);
          }
          setConfirmDeleteOpen(false);
          navigate("/app/library");
        }}
      />
    </div>
  );
}
