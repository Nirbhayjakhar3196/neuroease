import { useEffect, useState } from 'react';
import type {
  ActionMap,
  ActionMapExtractionResult,
  ActionMapWithRequirements,
  RequirementReviewStatus,
  Task,
} from '@neuroease/contracts';
import {
  extractActionMap,
  getActionMap,
  listActionMaps,
  reviewActionMap,
  saveActionMap,
} from '../../services/actionMapService';
import { createRequestId } from '../../messaging/extensionClient';

export type ActionMapSessionState = {
  sourceText: string;
  extraction: ActionMapExtractionResult | null;
  saved: ActionMapWithRequirements | null;
  createdTasks: Task[];
};

type ActionMapPanelProps = {
  authenticated: boolean;
  currentSelectionText: string | null;
  session: ActionMapSessionState;
  onUpdateSession: (next: ActionMapSessionState) => void;
  onOpenSettings: () => void;
};

type EditableReviewMap = Record<
  string,
  { reviewStatus: RequirementReviewStatus; description: string }
>;

export default function ActionMapPanel({
  authenticated,
  currentSelectionText,
  session,
  onUpdateSession,
  onOpenSettings,
}: ActionMapPanelProps) {
  const [manualText, setManualText] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [savedList, setSavedList] = useState<ActionMap[]>([]);
  const [editMap, setEditMap] = useState<EditableReviewMap>({});
  const [loadingSavedId, setLoadingSavedId] = useState<string | null>(null);

  useEffect(() => {
    if (!session.saved) return;
    const initial: EditableReviewMap = {};
    for (const req of session.saved.requirements) {
      initial[req.id] = {
        reviewStatus: req.reviewStatus === 'rejected' ? 'rejected' : 'accepted',
        description: req.description,
      };
    }
    setEditMap(initial);
  }, [session.saved]);

  useEffect(() => {
    if (!authenticated) {
      setSavedList([]);
      return;
    }
    let active = true;
    void listActionMaps().then((res) => {
      if (active && res.success) {
        setSavedList(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [authenticated]);

  const inputText = currentSelectionText?.trim() || manualText.trim();

  async function handleExtract(): Promise<void> {
    if (!inputText) return;
    setLoading(true);
    setError(null);
    setStatusNote(null);

    const res = await extractActionMap({
      selectedText: inputText,
      selectionId: createRequestId('am_panel'),
    });

    setLoading(false);

    if (!res.success) {
      setError(res.error.message);
      return;
    }

    onUpdateSession({
      sourceText: inputText,
      extraction: res.data,
      saved: null,
      createdTasks: [],
    });
  }

  async function handleSaveToAccount(): Promise<void> {
    if (!session.sourceText) return;
    setSaving(true);
    setError(null);
    setStatusNote(null);

    const res = await saveActionMap({
      selectedText: session.sourceText,
      title: session.extraction?.suggestedTitle,
    });

    setSaving(false);

    if (!res.success) {
      setError(res.error.message);
      return;
    }

    onUpdateSession({
      ...session,
      saved: res.data,
      createdTasks: [],
    });
    setStatusNote(
      'Saved to your account. Review each persisted requirement below before creating tasks.',
    );
    setSavedList((prev) => [res.data, ...prev.filter((item) => item.id !== res.data.id)]);
  }

  async function handleSubmitReview(): Promise<void> {
    if (!session.saved) return;
    setReviewing(true);
    setError(null);
    setStatusNote(null);

    const requirements = session.saved.requirements.map((req) => {
      const draft = editMap[req.id];
      const nextDesc = draft?.description.trim() || req.description;
      const changed = nextDesc !== req.description;
      const reviewStatus: RequirementReviewStatus =
        draft?.reviewStatus === 'rejected'
          ? 'rejected'
          : changed
            ? 'edited'
            : draft?.reviewStatus ?? 'accepted';

      return {
        id: req.id,
        reviewStatus,
        ...(changed ? { description: nextDesc } : {}),
      };
    });

    const alreadyConfirmed = session.saved.status === 'confirmed';

    const res = await reviewActionMap(session.saved.id, {
      requirements,
      generateTasks: !alreadyConfirmed,
    });

    setReviewing(false);

    if (!res.success) {
      setError(res.error.message);
      return;
    }

    onUpdateSession({
      ...session,
      saved: res.data.actionmap,
      createdTasks: res.data.createdTasks.length
        ? res.data.createdTasks
        : session.createdTasks,
    });

    setStatusNote(
      alreadyConfirmed
        ? 'Review updates saved.'
        : `Review confirmed. Created ${res.data.createdTasks.length} task${
            res.data.createdTasks.length === 1 ? '' : 's'
          } in your account.`,
    );
  }

  async function handleOpenSaved(id: string): Promise<void> {
    setLoadingSavedId(id);
    setError(null);
    setStatusNote(null);

    const res = await getActionMap(id);
    setLoadingSavedId(null);

    if (!res.success) {
      setError(res.error.message);
      return;
    }

    onUpdateSession({
      sourceText: res.data.originalText,
      extraction: null,
      saved: res.data,
      createdTasks: [],
    });
  }

  return (
    <div className="ne-panel-stack">
      <div>
        <h2 className="ne-panel-title">ActionMap</h2>
        <p className="ne-panel-subtitle">
          Extract verifiable, source-quoted requirements from assignment instructions.
        </p>
      </div>

      {currentSelectionText ? (
        <div className="ne-hint-box">
          <strong>Selected instructions ({currentSelectionText.length} chars):</strong>{' '}
          {currentSelectionText.length > 140
            ? `${currentSelectionText.slice(0, 140)}…`
            : currentSelectionText}
        </div>
      ) : (
        <div className="ne-control">
          <label htmlFor="ne-am-input">Assignment instructions (10–20,000 chars)</label>
          <textarea
            id="ne-am-input"
            className="ne-textarea"
            rows={3}
            placeholder="Select assignment instructions on the page or paste them here..."
            value={manualText}
            onChange={(event) => setManualText(event.currentTarget.value)}
          />
        </div>
      )}

      <button
        type="button"
        className="ne-btn ne-btn-primary"
        disabled={!inputText || loading}
        onClick={() => void handleExtract()}
      >
        {loading ? 'Extracting requirements...' : 'Extract ActionMap'}
      </button>

      {error && (
        <div role="alert" className="ne-error-box">
          <p className="ne-error-msg">{error}</p>
        </div>
      )}

      {statusNote && (
        <div role="status" className="ne-ok-box">
          {statusNote}
        </div>
      )}

      {/* Saved & Reviewable ActionMap (Persisted in DB) */}
      {session.saved && (
        <div className="ne-drawer-result">
          <div className="ne-row-between">
            <h3 className="ne-am-title">{session.saved.title}</h3>
            <span className="ne-badge ne-badge-green">Saved · {session.saved.status}</span>
          </div>

          <div className="ne-am-list">
            {session.saved.requirements.map((req) => {
              const draft = editMap[req.id] ?? {
                reviewStatus: req.reviewStatus,
                description: req.description,
              };
              const isRejected = draft.reviewStatus === 'rejected';

              return (
                <div
                  key={req.id}
                  className={`ne-am-item ${isRejected ? 'is-rejected' : ''}`}
                >
                  <div className="ne-am-tags">
                    <span className="ne-tag">{req.type}</span>
                    <span className={req.mandatory ? 'ne-tag ne-tag-req' : 'ne-tag'}>
                      {req.mandatory ? 'Mandatory' : 'Optional'}
                    </span>
                    {req.deadline?.raw && (
                      <span className="ne-tag ne-tag-date">Due: {req.deadline.raw}</span>
                    )}
                    {req.quantity !== null && (
                      <span className="ne-tag">
                        {req.quantity}
                        {req.unit ? ` ${req.unit}` : ''}
                      </span>
                    )}
                  </div>

                  <textarea
                    className="ne-textarea ne-textarea-sm"
                    rows={2}
                    aria-label="Edit requirement description"
                    value={draft.description}
                    onChange={(event) => {
                      const value = event.currentTarget.value;
                      setEditMap((prev) => ({
                        ...prev,
                        [req.id]: {
                          reviewStatus:
                            draft.reviewStatus === 'rejected' ? 'rejected' : 'edited',
                          description: value,
                        },
                      }));
                    }}
                  />

                  <blockquote className="ne-am-quote">“{req.sourceQuote}”</blockquote>

                  {req.condition && (
                    <p className="ne-am-meta">Condition: {req.condition}</p>
                  )}
                  {req.dependencies.length > 0 && (
                    <p className="ne-am-meta">Depends on: {req.dependencies.join(', ')}</p>
                  )}
                  {req.ambiguity?.isAmbiguous && (
                    <p className="ne-am-flag">
                      Ambiguous: {req.ambiguity.reason}
                      {req.ambiguity.clarificationQuestion
                        ? ` (${req.ambiguity.clarificationQuestion})`
                        : ''}
                    </p>
                  )}

                  <div className="ne-review-btns">
                    <button
                      type="button"
                      className={`ne-mini-btn ${!isRejected ? 'is-active' : ''}`}
                      onClick={() =>
                        setEditMap((prev) => ({
                          ...prev,
                          [req.id]: { ...draft, reviewStatus: 'accepted' },
                        }))
                      }
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className={`ne-mini-btn ${isRejected ? 'is-reject' : ''}`}
                      onClick={() =>
                        setEditMap((prev) => ({
                          ...prev,
                          [req.id]: { ...draft, reviewStatus: 'rejected' },
                        }))
                      }
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="ne-btn ne-btn-primary"
            disabled={reviewing}
            onClick={() => void handleSubmitReview()}
          >
            {reviewing
              ? 'Saving review...'
              : session.saved.status === 'confirmed'
                ? 'Update Confirmed Review'
                : 'Confirm Review & Create Tasks'}
          </button>

          {session.createdTasks.length > 0 && (
            <div className="ne-keypoints">
              <p className="ne-section-label">CREATED TASKS ({session.createdTasks.length})</p>
              <ul>
                {session.createdTasks.map((task) => (
                  <li key={task.id}>{task.title}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Unsaved Extraction Preview */}
      {!session.saved && session.extraction && (
        <div className="ne-drawer-result">
          <div className="ne-row-between">
            <h3 className="ne-am-title">{session.extraction.suggestedTitle}</h3>
            <span className="ne-badge ne-badge-amber">Preview · Not saved</span>
          </div>

          <p className="ne-explain-text">{session.extraction.summary}</p>

          {session.extraction.ambiguities.length > 0 && (
            <div className="ne-warn-box" role="note">
              <strong>Ambiguities flagged:</strong>
              <ul className="ne-compact-list">
                {session.extraction.ambiguities.map((amb, idx) => (
                  <li key={idx}>{amb}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="ne-am-list">
            {session.extraction.requirements.map((req, idx) => (
              <div key={req.id ?? idx} className="ne-am-item">
                <div className="ne-am-tags">
                  <span className="ne-tag">{req.type}</span>
                  <span className={req.mandatory ? 'ne-tag ne-tag-req' : 'ne-tag'}>
                    {req.mandatory ? 'Mandatory' : 'Optional'}
                  </span>
                  {req.deadline?.raw && (
                    <span className="ne-tag ne-tag-date">
                      Due: {req.deadline.raw}
                      {req.deadline.normalized ? ` (${req.deadline.normalized})` : ''}
                    </span>
                  )}
                  {req.quantity !== null && (
                    <span className="ne-tag">
                      {req.quantity}
                      {req.unit ? ` ${req.unit}` : ''}
                    </span>
                  )}
                  <span className="ne-tag">{Math.round(req.confidence * 100)}% conf.</span>
                </div>

                <p className="ne-am-desc">{req.description}</p>
                <blockquote className="ne-am-quote">“{req.sourceQuote}”</blockquote>

                {req.condition && (
                  <p className="ne-am-meta">Condition: {req.condition}</p>
                )}
                {req.dependencies.length > 0 && (
                  <p className="ne-am-meta">Depends on: {req.dependencies.join(', ')}</p>
                )}
                {req.ambiguity?.isAmbiguous && (
                  <p className="ne-am-flag">
                    Verify: {req.ambiguity.reason}
                    {req.ambiguity.clarificationQuestion
                      ? ` — ${req.ambiguity.clarificationQuestion}`
                      : ''}
                  </p>
                )}
              </div>
            ))}
          </div>

          <p className="ne-muted-text">
            AI extraction is a starting draft—verify all requirements against the source quotes.
          </p>

          {authenticated ? (
            <div className="ne-panel-stack">
              <p className="ne-muted-text">
                Saving creates a server-backed ActionMap from the source text so you can edit, accept/reject, and generate tasks.
              </p>
              <button
                type="button"
                className="ne-btn ne-btn-primary"
                disabled={saving}
                onClick={() => void handleSaveToAccount()}
              >
                {saving ? 'Saving ActionMap...' : 'Save to Account & Review'}
              </button>
            </div>
          ) : (
            <div className="ne-hint-box">
              <strong>Preview only:</strong> Sign in via Settings to save this ActionMap and generate tasks in your dashboard.{' '}
              <button type="button" className="ne-link-btn" onClick={onOpenSettings}>
                Open Settings
              </button>
            </div>
          )}
        </div>
      )}

      {authenticated && savedList.length > 0 && (
        <div className="ne-keypoints">
          <p className="ne-section-label">RECENT SAVED ACTIONMAPS ({savedList.length})</p>
          <ul className="ne-saved-list">
            {savedList.slice(0, 4).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="ne-link-btn"
                  disabled={loadingSavedId === item.id}
                  onClick={() => void handleOpenSaved(item.id)}
                >
                  {loadingSavedId === item.id ? 'Loading…' : item.title}
                </button>
                <span className="ne-tag">{item.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
