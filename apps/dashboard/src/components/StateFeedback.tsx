export function LoadingState({ message = "Analysing assignment instructions..." }: { message?: string }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <div className="eyebrow">WORKING ON IT</div>
      <h3 style={{ margin: "8px 0" }}>{message}</h3>
      <p style={{ color: "var(--muted)", margin: 0 }}>
        Your original text stays safe while requirements are prepared for your review.
      </p>
    </div>
  );
}

export function ErrorState({
  title = "Analysis failed; original text is safe",
  message = "We could not complete this request right now. Your text has not been lost.",
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="state-box error" role="alert">
      <div className="eyebrow">SOMETHING WENT WRONG</div>
      <h3 style={{ margin: "8px 0" }}>{title}</h3>
      <p style={{ color: "var(--muted)", margin: "0 0 14px" }}>{message}</p>
      {onRetry && (
        <button type="button" className="btn small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="state-box">
      <div className="eyebrow">NOTHING HERE YET</div>
      <h3 style={{ margin: "8px 0" }}>{title}</h3>
      <p style={{ color: "var(--muted)", margin: "0 0 14px" }}>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn small" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

