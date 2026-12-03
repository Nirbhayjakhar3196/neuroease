export const TOOLBOX_STYLES = `
  *, *::before, *::after {
    box-sizing: border-box;
  }

  .ne-root {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
    color: #1e293b;
    font-size: 13px;
    line-height: 1.45;
  }

  .ne-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible,
  a:focus-visible {
    outline: 2px solid #4338ca;
    outline-offset: 2px;
  }

  /* Docked right-edge vertical side toolbar */
  .ne-dock {
    position: fixed;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2147483647;
    display: flex;
    flex-direction: row-reverse;
    align-items: stretch;
    gap: 8px;
    max-width: calc(100vw - 20px);
    max-height: calc(100vh - 24px);
    pointer-events: none;
  }

  .ne-rail,
  .ne-drawer {
    pointer-events: auto;
    background: #ffffff;
    border: 1px solid #dbe1ec;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
  }

  .ne-rail {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    flex-shrink: 0;
    width: 48px;
    max-height: calc(100vh - 24px);
    padding: 8px 6px;
    border-radius: 14px;
    overflow-y: auto;
    overflow-x: hidden;
    transition: width 160ms ease-out;
  }

  .ne-rail.is-labels-open {
    width: 178px;
  }

  .ne-rail-brand {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 4px 8px;
    margin-bottom: 4px;
    border-bottom: 1px solid #eef2f7;
    color: #312e81;
    font-weight: 700;
    font-size: 13px;
    white-space: nowrap;
  }

  .ne-rail-brand-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .ne-rail-pin-btn {
    flex-shrink: 0;
    min-width: 24px;
    min-height: 24px;
    padding: 0 4px;
  }

  .ne-rail:not(.is-labels-open) .ne-rail-pin-btn {
    display: none;
  }

  .ne-rail-brand-mark {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    flex-shrink: 0;
    border-radius: 7px;
    background: #4338ca;
    color: #ffffff;
  }

  .ne-rail-group {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .ne-rail-divider {
    height: 1px;
    margin: 6px 4px;
    background: #eef2f7;
  }

  .ne-rail-btn {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 36px;
    padding: 7px 8px;
    border: 1px solid transparent;
    border-radius: 9px;
    background: transparent;
    color: #334155;
    font-size: 12.5px;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
  }

  .ne-rail-btn svg {
    flex-shrink: 0;
  }

  .ne-rail-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
  }

  .ne-rail-btn.is-active {
    background: #eef2ff;
    border-color: #c7d2fe;
    color: #3730a3;
  }

  .ne-rail-label {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ne-rail:not(.is-labels-open) .ne-rail-label,
  .ne-rail:not(.is-labels-open) .ne-rail-brand-text {
    opacity: 0;
    width: 0;
    pointer-events: none;
  }

  .ne-active-dot {
    position: absolute;
    top: 6px;
    left: 24px;
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: #16a34a;
    border: 1.5px solid #ffffff;
  }

  /* Expandable Drawer */
  .ne-drawer {
    display: flex;
    flex-direction: column;
    flex: 0 1 336px;
    width: 336px;
    min-width: 240px;
    max-width: calc(100vw - 76px);
    max-height: min(560px, calc(100vh - 24px));
    border-radius: 16px;
    overflow: hidden;
  }

  @media (max-width: 560px) {
    .ne-rail.is-labels-open {
      width: 48px;
    }
    .ne-rail.is-labels-open .ne-rail-label,
    .ne-rail.is-labels-open .ne-rail-brand-text,
    .ne-rail.is-labels-open .ne-rail-pin-btn {
      display: none;
    }
    .ne-drawer {
      min-width: 0;
      width: calc(100vw - 76px);
    }
  }

  .ne-drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 14px;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }

  .ne-drawer-header-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    color: #475569;
  }

  .ne-drawer-header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .ne-drawer-body {
    flex: 1;
    overflow-y: auto;
    padding: 14px;
  }

  .ne-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 28px;
    min-height: 28px;
    padding: 0 6px;
    border: 1px solid transparent;
    border-radius: 7px;
    background: transparent;
    color: #475569;
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
  }

  .ne-icon-btn:hover {
    background: #e2e8f0;
    color: #0f172a;
  }

  .ne-icon-btn.is-pinned {
    background: #eef2ff;
    border-color: #c7d2fe;
    color: #3730a3;
  }

  /* Shared Panel Controls */
  .ne-panel-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .ne-panel-title {
    margin: 0 0 2px;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
  }

  .ne-panel-subtitle {
    margin: 0;
    font-size: 12px;
    color: #475569;
  }

  .ne-row-between {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .ne-control {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .ne-control label,
  .ne-field-label {
    font-size: 12.5px;
    font-weight: 600;
    color: #1e293b;
  }

  .ne-control-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .ne-value-pill {
    padding: 2px 7px;
    border-radius: 999px;
    background: #f1f5f9;
    color: #334155;
    font-size: 11.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .ne-control input[type="range"] {
    width: 100%;
    accent-color: #4338ca;
    cursor: pointer;
  }

  .ne-select,
  .ne-select-compact,
  .ne-input,
  .ne-textarea {
    width: 100%;
    padding: 7px 10px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #ffffff;
    color: #0f172a;
    font-family: inherit;
    font-size: 12.5px;
  }

  .ne-select-compact {
    width: auto;
    padding: 6px 8px;
  }

  .ne-textarea {
    resize: vertical;
  }

  .ne-textarea-sm {
    font-size: 12px;
    padding: 6px 8px;
  }

  .ne-switch {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 52px;
    min-height: 30px;
    padding: 4px 10px;
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    background: #f1f5f9;
    color: #334155;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }

  .ne-switch.is-on {
    border-color: #4338ca;
    background: #4338ca;
    color: #ffffff;
  }

  .ne-preset-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }

  .ne-preset-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 9px;
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    background: #ffffff;
    color: #1e293b;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-preset-btn.is-selected {
    border-color: #4338ca;
    background: #eef2ff;
    color: #312e81;
  }

  .ne-swatch {
    display: inline-grid;
    place-items: center;
    width: 24px;
    height: 22px;
    border-radius: 5px;
    border: 1px solid rgba(15, 23, 42, 0.2);
    font-size: 11px;
    font-weight: 700;
    flex-shrink: 0;
  }

  .ne-color-pickers {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .ne-color-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ne-color-field label {
    font-size: 11.5px;
    font-weight: 600;
    color: #475569;
  }

  .ne-color-input-wrap {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 6px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #ffffff;
  }

  .ne-color-input-wrap input[type="color"] {
    width: 24px;
    height: 22px;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .ne-color-input-wrap code {
    font-size: 11px;
    color: #334155;
  }

  .ne-read-preview {
    padding: 10px 12px;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
  }

  .ne-read-preview strong {
    display: block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 4px;
    opacity: 0.75;
  }

  .ne-read-preview p {
    margin: 0;
  }

  .ne-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .ne-stepper-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ne-step-btn {
    min-width: 30px;
    min-height: 30px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #f8fafc;
    color: #1e293b;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .ne-step-btn:hover {
    background: #e2e8f0;
  }

  .ne-footer-actions {
    padding-top: 4px;
    border-top: 1px solid #eef2f7;
  }

  /* Buttons & Badges */
  .ne-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 34px;
    padding: 7px 12px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
  }

  .ne-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .ne-btn-primary {
    background: #4338ca;
    color: #ffffff;
  }

  .ne-btn-primary:hover:not(:disabled) {
    background: #3730a3;
  }

  .ne-btn-secondary {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #1e293b;
  }

  .ne-btn-secondary:hover:not(:disabled) {
    background: #f8fafc;
  }

  .ne-btn-ghost {
    background: transparent;
    color: #475569;
  }

  .ne-btn-ghost:hover:not(:disabled) {
    background: #f1f5f9;
  }

  .ne-link-btn {
    padding: 0;
    border: 0;
    background: transparent;
    color: #4338ca;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
  }

  .ne-link-btn:hover {
    text-decoration: underline;
  }

  .ne-link-danger {
    color: #b91c1c;
  }

  .ne-badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
  }

  .ne-badge-indigo {
    background: #eef2ff;
    color: #3730a3;
  }

  .ne-badge-amber {
    background: #fef3c7;
    color: #92400e;
  }

  .ne-badge-green {
    background: #dcfce7;
    color: #166534;
  }

  .ne-badge-red {
    background: #fee2e2;
    color: #991b1b;
  }

  /* Feedback boxes */
  .ne-hint-box,
  .ne-warn-box,
  .ne-error-box,
  .ne-ok-box {
    padding: 9px 11px;
    border-radius: 9px;
    font-size: 12px;
    line-height: 1.45;
  }

  .ne-hint-box {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    color: #334155;
  }

  .ne-warn-box {
    background: #fffbeb;
    border: 1px solid #fde68a;
    color: #78350f;
  }

  .ne-error-box {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #7f1d1d;
  }

  .ne-ok-box {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #14532d;
  }

  .ne-error-title {
    margin: 0 0 4px;
    font-weight: 700;
  }

  .ne-error-msg {
    margin: 0 0 8px;
  }

  .ne-muted-text {
    margin: 0;
    font-size: 12px;
    color: #64748b;
  }

  .ne-inline-err {
    margin: 4px 0 0;
    font-size: 12px;
    color: #b91c1c;
    font-weight: 600;
  }

  .ne-inline-ok {
    margin: 4px 0 0;
    font-size: 12px;
    color: #15803d;
    font-weight: 600;
  }

  kbd {
    padding: 1px 5px;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    background: #ffffff;
    font-size: 11px;
    font-family: ui-monospace, SFMono-Regular, monospace;
  }

  /* Selection Toolbar */
  .ne-selection-toolbar {
    position: fixed;
    z-index: 2147483647;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px;
    border-radius: 11px;
    background: #1e1b4b;
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25);
    white-space: nowrap;
  }

  .ne-selection-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-height: 32px;
    padding: 6px 9px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #ffffff;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-selection-btn:hover {
    background: rgba(255, 255, 255, 0.14);
  }

  .ne-selection-btn svg {
    width: 14px;
    height: 14px;
  }

  /* Selection Result Card */
  .ne-result-card {
    position: fixed;
    z-index: 2147483647;
    width: min(390px, calc(100vw - 76px));
    max-height: min(440px, calc(100vh - 24px));
    overflow-y: auto;
    padding: 14px;
    border: 1px solid #dbe1ec;
    border-radius: 14px;
    background: #ffffff;
    color: #1e293b;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.18);
  }

  .ne-result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .ne-result-title-group {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .ne-result-source {
    margin-bottom: 10px;
  }

  .ne-source-box {
    margin-top: 6px;
    padding: 8px 10px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    font-size: 12px;
    color: #475569;
    max-height: 84px;
    overflow-y: auto;
  }

  .ne-status-block {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 0;
    color: #475569;
  }

  .ne-spinner {
    width: 18px;
    height: 18px;
    border: 2.5px solid #e2e8f0;
    border-top-color: #4338ca;
    border-radius: 50%;
    animation: ne-spin 0.8s linear infinite;
    flex-shrink: 0;
  }

  @keyframes ne-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .ne-result-body,
  .ne-drawer-result {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .ne-explain-text {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: #1e293b;
  }

  .ne-section-label {
    margin: 0 0 6px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #64748b;
  }

  .ne-keypoints ul,
  .ne-compact-list {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ne-result-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .ne-vocab-list,
  .ne-am-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ne-vocab-card,
  .ne-am-item {
    padding: 9px 10px;
    border: 1px solid #e2e8f0;
    border-radius: 9px;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ne-am-item.is-rejected {
    opacity: 0.58;
  }

  .ne-vocab-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ne-vocab-def,
  .ne-vocab-ctx,
  .ne-vocab-ex,
  .ne-am-desc,
  .ne-am-meta,
  .ne-am-flag {
    margin: 0;
    font-size: 12px;
  }

  .ne-vocab-ctx span,
  .ne-vocab-ex span {
    font-weight: 600;
    color: #475569;
  }

  .ne-am-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: #0f172a;
  }

  .ne-am-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .ne-tag {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 5px;
    background: #e2e8f0;
    color: #334155;
    font-size: 10.5px;
    font-weight: 600;
    text-transform: capitalize;
  }

  .ne-tag-req {
    background: #eef2ff;
    color: #3730a3;
  }

  .ne-tag-date {
    background: #fef3c7;
    color: #92400e;
  }

  .ne-am-quote {
    margin: 2px 0 0;
    padding: 4px 8px;
    border-left: 2.5px solid #818cf8;
    background: #ffffff;
    font-size: 11.5px;
    color: #475569;
  }

  .ne-am-meta {
    color: #475569;
  }

  .ne-am-flag {
    color: #92400e;
    font-weight: 600;
  }

  .ne-review-btns {
    display: flex;
    gap: 6px;
    margin-top: 2px;
  }

  .ne-mini-btn {
    padding: 3px 9px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    background: #ffffff;
    color: #334155;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-mini-btn.is-active {
    background: #dcfce7;
    border-color: #86efac;
    color: #166534;
  }

  .ne-mini-btn.is-reject {
    background: #fee2e2;
    border-color: #fca5a5;
    color: #991b1b;
  }

  .ne-saved-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .ne-saved-list li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
  }

  .ne-inline-form {
    display: flex;
    gap: 6px;
  }

  .ne-segmented {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
    padding: 3px;
    border-radius: 9px;
    background: #f1f5f9;
  }

  .ne-segmented button {
    padding: 6px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: #475569;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-segmented button.is-active {
    background: #ffffff;
    color: #0f172a;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
  }

  /* Mini Speech Player (bottom-left so it never overlaps right-edge dock) */
  .ne-speech-player {
    position: fixed;
    left: 16px;
    bottom: 16px;
    z-index: 2147483647;
    width: min(296px, calc(100vw - 84px));
    padding: 12px;
    border: 1px solid #dbe1ec;
    border-radius: 12px;
    background: #ffffff;
    color: #1e293b;
    box-shadow: 0 8px 26px rgba(15, 23, 42, 0.16);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .ne-speech-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .ne-speech-status-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ne-speech-title {
    font-size: 13px;
  }

  .ne-speech-snippet {
    margin: 0;
    font-size: 12px;
    color: #475569;
  }

  .ne-speech-controls {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .ne-speech-controls .ne-btn {
    flex: 1;
  }

  .ne-speech-error p {
    margin: 0 0 6px;
    font-size: 12px;
    color: #991b1b;
  }

  @media (prefers-reduced-motion: reduce) {
    .ne-rail,
    .ne-rail-btn,
    .ne-spinner {
      transition: none;
      animation: none;
    }
  }
`;
