import type { RequirementReviewStatus, ActionMapStatus } from "@neuroease/contracts";

type BadgeStatus = RequirementReviewStatus | ActionMapStatus | "ambiguity";

const LABELS: Record<BadgeStatus, { text: string; className: string }> = {
  pending_review: { text: "Needs review", className: "status-badge" },
  accepted: { text: "Accepted", className: "status-badge accepted" },
  edited: { text: "Edited by you", className: "status-badge edited" },
  rejected: { text: "Rejected", className: "status-badge rejected" },
  flagged: { text: "Needs clarification", className: "status-badge warning" },
  draft: { text: "Draft", className: "status-badge" },
  in_review: { text: "In progress", className: "status-badge" },
  confirmed: { text: "Confirmed", className: "status-badge accepted" },
  archived: { text: "Archived", className: "status-badge" },
  ambiguity: { text: "Needs clarification", className: "status-badge warning" },
};

export function StatusBadge({ status }: { status: BadgeStatus }) {
  const info = LABELS[status];
  return <span className={info.className}>{info.text}</span>;
}

