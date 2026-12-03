import { useEffect, useState } from 'react';
import type { LibraryItem } from '@neuroease/contracts';
import { deleteLibraryItem, listLibraryItems } from '../../services/libraryService';

type LibraryPanelProps = {
  authenticated: boolean;
  onOpenSettings: () => void;
};

export default function LibraryPanel({
  authenticated,
  onOpenSettings,
}: LibraryPanelProps) {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadItems(): Promise<void> {
    setLoading(true);
    setError(null);
    const res = await listLibraryItems();
    setLoading(false);

    if (!res.success) {
      setError(res.error.message);
      return;
    }
    setItems(res.data);
  }

  useEffect(() => {
    if (!authenticated) {
      setItems([]);
      setError(null);
      return;
    }
    void loadItems();
  }, [authenticated]);

  async function handleDelete(id: string): Promise<void> {
    const res = await deleteLibraryItem(id);
    if (!res.success) {
      setError(res.error.message);
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  if (!authenticated) {
    return (
      <div className="ne-panel-stack">
        <div>
          <h2 className="ne-panel-title">Learning Library</h2>
          <p className="ne-panel-subtitle">
            Save explanations and vocabulary notes to your NeuroEase account.
          </p>
        </div>

        <div className="ne-hint-box">
          <strong>Sign in required:</strong> Connect your NeuroEase account in Settings to view and save Learning Library items.
        </div>

        <button type="button" className="ne-btn ne-btn-primary" onClick={onOpenSettings}>
          Sign in in Settings
        </button>
      </div>
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? items.filter(
        (item) =>
          item.title.toLowerCase().includes(normalizedQuery) ||
          item.originalContent.toLowerCase().includes(normalizedQuery) ||
          (item.processedContent ?? '').toLowerCase().includes(normalizedQuery),
      )
    : items;

  return (
    <div className="ne-panel-stack">
      <div className="ne-row-between">
        <div>
          <h2 className="ne-panel-title">Learning Library</h2>
          <p className="ne-panel-subtitle">Saved explanations and vocabulary.</p>
        </div>
        <button
          type="button"
          className="ne-link-btn"
          onClick={() => void loadItems()}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <input
        type="search"
        className="ne-input"
        aria-label="Search saved library items"
        placeholder="Search saved notes..."
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />

      {error && (
        <div role="alert" className="ne-error-box">
          <p className="ne-error-msg">{error}</p>
        </div>
      )}

      {loading && <p className="ne-muted-text">Loading saved items...</p>}

      {!loading && filtered.length === 0 && (
        <p className="ne-muted-text">
          {items.length === 0
            ? 'No saved items yet. Use Explain or Vocabulary on selected text and click Save.'
            : 'No saved items match your search.'}
        </p>
      )}

      <div className="ne-vocab-list">
        {filtered.map((item) => (
          <article key={item.id} className="ne-vocab-card">
            <div className="ne-vocab-head">
              <strong>{item.title}</strong>
              <span className="ne-tag">{item.itemType.replace('_', ' ')}</span>
            </div>
            <p className="ne-vocab-def">{item.processedContent ?? item.originalContent}</p>
            <div className="ne-row-between">
              {item.sourceUrl ? (
                <a
                  className="ne-link-btn"
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Source
                </a>
              ) : (
                <span />
              )}
              <button
                type="button"
                className="ne-link-btn ne-link-danger"
                onClick={() => void handleDelete(item.id)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
