export const TOOLBOX_STYLES = `
  *, *::before, *::after {
    box-sizing: border-box;
  }

  .ne-root {
    --ne-paper: #f6f1e8;
    --ne-paper-secondary: #fffaf2;
    --ne-ink: #303a34;
    --ne-muted: #626d64;
    --ne-line: #d8cfbf;
    --ne-action: #96700f;
    --ne-action-hover: #805f0a;
    --ne-action-text: #fffdf5;
    --ne-accent: #e9ce8c;
    --ne-blue: #3f686b;
    --ne-blue-soft: rgba(63, 104, 107, 0.12);
    --ne-accent-soft: rgba(233, 206, 140, 0.35);
    --ne-err-bg: #fdf2f2;
    --ne-err-border: #e5b4b4;
    --ne-err-ink: #8a2222;
    --ne-ok-bg: #eff6f1;
    --ne-ok-border: #b8d3c0;
    --ne-ok-ink: #255336;
    --ne-warn-bg: #fbf5e4;
    --ne-warn-border: #e0c988;
    --ne-warn-ink: #6a4d09;
    --ne-shadow: 0 12px 28px rgba(48, 58, 52, 0.16), 0 2px 8px rgba(48, 58, 52, 0.08);

    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
    color: var(--ne-ink);
    font-size: 13px;
    line-height: 1.45;
    color-scheme: light dark;
  }

  @media (prefers-color-scheme: dark) {
    .ne-root {
      --ne-paper: #171a1f;
      --ne-paper-secondary: #21252d;
      --ne-ink: #f4efe6;
      --ne-muted: #b5b0a6;
      --ne-line: #383f4d;
      --ne-action: #f4c150;
      --ne-action-hover: #e5b23e;
      --ne-action-text: #16181c;
      --ne-accent: #f4c150;
      --ne-blue: #7cc4e4;
      --ne-blue-soft: rgba(124, 196, 228, 0.15);
      --ne-accent-soft: rgba(244, 193, 80, 0.16);
      --ne-err-bg: #2a181b;
      --ne-err-border: #6f353d;
      --ne-err-ink: #f8b4b4;
      --ne-ok-bg: #17271f;
      --ne-ok-border: #2f5b42;
      --ne-ok-ink: #a7e2be;
      --ne-warn-bg: #292315;
      --ne-warn-border: #6a5523;
      --ne-warn-ink: #f5d88b;
      --ne-shadow: 0 14px 32px rgba(0, 0, 0, 0.45);
    }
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
    outline: 2px solid var(--ne-blue);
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

  .ne-root-standalone .ne-dock {
    inset: 12px;
    transform: none;
    max-width: none;
    max-height: none;
  }

  .ne-rail,
  .ne-drawer {
    pointer-events: auto;
    background: var(--ne-paper);
    color: var(--ne-ink);
    border: 1px solid var(--ne-line);
    box-shadow: var(--ne-shadow);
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
    width: 182px;
  }

  .ne-rail-brand {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 4px 8px;
    margin-bottom: 4px;
    border-bottom: 1px solid var(--ne-line);
    color: var(--ne-ink);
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

  .ne-rail-brand-mark {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    flex-shrink: 0;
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

  .ne-rail-group {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .ne-rail-divider {
    height: 1px;
    margin: 6px 4px;
    background: var(--ne-line);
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
    color: var(--ne-ink);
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
    background: var(--ne-paper-secondary);
  }

  .ne-rail-btn.is-active {
    background: var(--ne-accent-soft);
    border-color: var(--ne-accent);
    color: var(--ne-ink);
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
    background: var(--ne-blue);
    border: 1.5px solid var(--ne-paper);
  }

  /* Expandable Drawer */
  .ne-drawer {
    display: flex;
    flex-direction: column;
    flex: 0 1 344px;
    width: 344px;
    min-width: 240px;
    max-width: calc(100vw - 76px);
    max-height: min(576px, calc(100vh - 24px));
    border-radius: 16px;
    overflow: hidden;
  }

  .ne-root-standalone .ne-drawer {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
    max-width: none;
    max-height: none;
  }

  .ne-root-standalone .ne-drawer-body {
    padding: clamp(16px, 2vw, 28px);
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
    background: var(--ne-paper-secondary);
    border-bottom: 1px solid var(--ne-line);
  }

  .ne-drawer-header-title {
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--ne-muted);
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
    color: var(--ne-muted);
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
  }

  .ne-icon-btn:hover {
    background: var(--ne-paper);
    color: var(--ne-ink);
    border-color: var(--ne-line);
  }

  .ne-icon-btn.is-pinned {
    background: var(--ne-accent-soft);
    border-color: var(--ne-accent);
    color: var(--ne-ink);
  }

  /* Shared Panel Controls */
  .ne-panel-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .ne-pdf-reader-actions,
  .ne-pdf-page-controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .ne-pdf-reader-actions {
    justify-content: flex-start;
  }

  .ne-pdf-file-name {
    min-width: 0;
    overflow: hidden;
    color: var(--ne-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ne-pdf-page-container {
    position: relative;
    min-height: 180px;
    max-height: min(56vh, 620px);
    overflow: auto;
    border: 1px solid var(--ne-line);
    border-radius: 8px;
    background: var(--ne-paper-secondary);
  }

  .ne-root-standalone .ne-pdf-page-container {
    min-height: min(48vh, 520px);
    max-height: min(72vh, calc(100vh - 300px));
  }

  .ne-pdf-page-container:focus-visible {
    outline: 2px solid var(--ne-blue);
    outline-offset: 2px;
  }

  .ne-pdf-page {
    position: relative;
    margin: 0 auto;
    background: white;
  }

  .ne-pdf-page-container canvas {
    display: block;
    background: white;
  }

  .ne-pdf-text-layer {
    position: absolute;
    inset: 0;
    overflow: hidden;
    line-height: 1;
    text-align: initial;
    transform-origin: 0 0;
    user-select: text;
  }

  .ne-pdf-text-layer span {
    position: absolute;
    color: transparent;
    cursor: text;
    white-space: pre;
    transform-origin: 0 0;
  }

  .ne-pdf-text-layer ::selection {
    background: rgba(63, 104, 107, 0.3);
  }

  .ne-panel-title {
    margin: 0 0 2px;
    font-size: 15px;
    font-weight: 700;
    color: var(--ne-ink);
  }

  .ne-panel-subtitle {
    margin: 0;
    font-size: 12px;
    color: var(--ne-muted);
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
    color: var(--ne-ink);
  }

  .ne-control-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ne-value-pill {
    padding: 2px 7px;
    border-radius: 999px;
    background: var(--ne-paper-secondary);
    border: 1px solid var(--ne-line);
    color: var(--ne-ink);
    font-size: 11.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .ne-control input[type="range"] {
    width: 100%;
    accent-color: var(--ne-action);
    cursor: pointer;
  }

  .ne-select,
  .ne-select-compact,
  .ne-input,
  .ne-textarea {
    width: 100%;
    padding: 7px 10px;
    border: 1px solid var(--ne-line);
    border-radius: 8px;
    background: var(--ne-paper-secondary);
    color: var(--ne-ink);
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
    border: 1px solid var(--ne-line);
    border-radius: 999px;
    background: var(--ne-paper-secondary);
    color: var(--ne-muted);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;
  }

  .ne-switch.is-on {
    border-color: var(--ne-action);
    background: var(--ne-action);
    color: var(--ne-action-text);
  }

  .ne-toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 10px;
    border: 1px solid var(--ne-line);
    border-radius: 9px;
    background: var(--ne-paper-secondary);
  }

  .ne-toggle-copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .ne-toggle-copy strong {
    font-size: 12.5px;
    color: var(--ne-ink);
  }

  .ne-toggle-copy span {
    font-size: 11.5px;
    color: var(--ne-muted);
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
    border: 1px solid var(--ne-line);
    border-radius: 9px;
    background: var(--ne-paper-secondary);
    color: var(--ne-ink);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-preset-btn.is-selected {
    border-color: var(--ne-action);
    background: var(--ne-accent-soft);
    color: var(--ne-ink);
  }

  .ne-swatch {
    display: inline-grid;
    place-items: center;
    width: 24px;
    height: 22px;
    border-radius: 5px;
    border: 1px solid var(--ne-line);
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
    color: var(--ne-muted);
  }

  .ne-color-input-wrap {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 6px;
    border: 1px solid var(--ne-line);
    border-radius: 8px;
    background: var(--ne-paper-secondary);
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
    color: var(--ne-ink);
  }

  .ne-read-preview {
    padding: 10px 12px;
    border: 1px solid var(--ne-line);
    border-radius: 10px;
  }

  .ne-read-preview strong {
    display: block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 4px;
    opacity: 0.78;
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
    border: 1px solid var(--ne-line);
    border-radius: 8px;
    background: var(--ne-paper-secondary);
    color: var(--ne-ink);
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }

  .ne-step-btn:hover {
    background: var(--ne-accent-soft);
  }

  .ne-footer-actions {
    padding-top: 4px;
    border-top: 1px solid var(--ne-line);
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
    background: var(--ne-action);
    color: var(--ne-action-text);
  }

  .ne-btn-primary:hover:not(:disabled) {
    background: var(--ne-action-hover);
  }

  .ne-btn-secondary {
    background: var(--ne-paper-secondary);
    border-color: var(--ne-line);
    color: var(--ne-ink);
  }

  .ne-btn-secondary:hover:not(:disabled) {
    border-color: var(--ne-blue);
  }

  .ne-btn-ghost {
    background: transparent;
    color: var(--ne-muted);
  }

  .ne-btn-ghost:hover:not(:disabled) {
    background: var(--ne-paper-secondary);
    color: var(--ne-ink);
  }

  .ne-link-btn {
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--ne-blue);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
  }

  .ne-link-btn:hover {
    text-decoration: underline;
  }

  .ne-link-danger {
    color: var(--ne-err-ink);
  }

  .ne-badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    border: 1px solid transparent;
  }

  .ne-badge-indigo {
    background: var(--ne-blue-soft);
    border-color: var(--ne-blue);
    color: var(--ne-ink);
  }

  .ne-badge-amber {
    background: var(--ne-warn-bg);
    border-color: var(--ne-warn-border);
    color: var(--ne-warn-ink);
  }

  .ne-badge-green {
    background: var(--ne-ok-bg);
    border-color: var(--ne-ok-border);
    color: var(--ne-ok-ink);
  }

  .ne-badge-red {
    background: var(--ne-err-bg);
    border-color: var(--ne-err-border);
    color: var(--ne-err-ink);
  }

  /* Feedback boxes */
  .ne-hint-box,
  .ne-warn-box,
  .ne-error-box,
  .ne-ok-box,
  .ne-pdf-banner {
    padding: 9px 11px;
    border-radius: 9px;
    font-size: 12px;
    line-height: 1.45;
  }

  .ne-hint-box {
    background: var(--ne-paper-secondary);
    border: 1px solid var(--ne-line);
    color: var(--ne-ink);
  }

  .ne-pdf-banner {
    background: var(--ne-blue-soft);
    border: 1px solid var(--ne-blue);
    color: var(--ne-ink);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .ne-warn-box {
    background: var(--ne-warn-bg);
    border: 1px solid var(--ne-warn-border);
    color: var(--ne-warn-ink);
  }

  .ne-error-box {
    background: var(--ne-err-bg);
    border: 1px solid var(--ne-err-border);
    color: var(--ne-err-ink);
  }

  .ne-ok-box {
    background: var(--ne-ok-bg);
    border: 1px solid var(--ne-ok-border);
    color: var(--ne-ok-ink);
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
    color: var(--ne-muted);
  }

  .ne-inline-err {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--ne-err-ink);
    font-weight: 600;
  }

  .ne-inline-ok {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--ne-ok-ink);
    font-weight: 600;
  }

  kbd {
    padding: 1px 5px;
    border: 1px solid var(--ne-line);
    border-radius: 4px;
    background: var(--ne-paper-secondary);
    color: var(--ne-ink);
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
    background: var(--ne-paper-secondary);
    border: 1px solid var(--ne-line);
    box-shadow: var(--ne-shadow);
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
    color: var(--ne-ink);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-selection-btn:hover {
    background: var(--ne-accent-soft);
  }

  .ne-selection-btn svg {
    width: 14px;
    height: 14px;
    color: var(--ne-blue);
  }

  /* Selection Result Card */
  .ne-result-card {
    position: fixed;
    z-index: 2147483647;
    width: min(396px, calc(100vw - 76px));
    max-height: min(460px, calc(100vh - 24px));
    overflow-y: auto;
    padding: 14px;
    border: 1px solid var(--ne-line);
    border-radius: 14px;
    background: var(--ne-paper);
    color: var(--ne-ink);
    box-shadow: var(--ne-shadow);
  }

  .ne-result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
    gap: 8px;
  }

  .ne-result-title-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .ne-result-source {
    margin-bottom: 10px;
  }

  .ne-source-box {
    margin-top: 6px;
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--ne-paper-secondary);
    border: 1px solid var(--ne-line);
    font-size: 12px;
    color: var(--ne-muted);
    max-height: 84px;
    overflow-y: auto;
  }

  .ne-status-block {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 0;
    color: var(--ne-muted);
  }

  .ne-spinner {
    width: 18px;
    height: 18px;
    border: 2.5px solid var(--ne-line);
    border-top-color: var(--ne-action);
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
    color: var(--ne-ink);
  }

  .ne-section-label {
    margin: 0 0 6px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--ne-muted);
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
    border: 1px solid var(--ne-line);
    border-radius: 9px;
    background: var(--ne-paper-secondary);
    display: flex;
    flex-direction: column;
    gap: 5px;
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

  /* Syllable Assistance */
  .ne-syllable-box {
    padding: 6px 8px;
    border-radius: 7px;
    background: var(--ne-paper);
    border: 1px solid var(--ne-line);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .ne-syllable-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 11px;
    color: var(--ne-muted);
  }

  .ne-syllable-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    line-height: 1.5;
  }

  .ne-syllable-chip {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 5px;
    background: var(--ne-accent-soft);
    border: 1px solid var(--ne-line);
    color: var(--ne-ink);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.03em;
  }

  .ne-syllable-dot {
    color: var(--ne-blue);
    font-weight: 700;
    user-select: none;
  }

  .ne-syllable-word {
    font-size: 12px;
    font-weight: 600;
    color: var(--ne-muted);
  }

  .ne-syllable-note {
    margin: 0;
    font-size: 11.5px;
    color: var(--ne-muted);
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
    color: var(--ne-muted);
  }

  .ne-am-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: var(--ne-ink);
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
    background: var(--ne-paper);
    border: 1px solid var(--ne-line);
    color: var(--ne-ink);
    font-size: 10.5px;
    font-weight: 600;
    text-transform: capitalize;
  }

  .ne-tag-req {
    background: var(--ne-accent-soft);
    border-color: var(--ne-accent);
  }

  .ne-tag-date {
    background: var(--ne-warn-bg);
    border-color: var(--ne-warn-border);
    color: var(--ne-warn-ink);
  }

  .ne-am-quote {
    margin: 2px 0 0;
    padding: 4px 8px;
    border-left: 2.5px solid var(--ne-blue);
    background: var(--ne-paper);
    font-size: 11.5px;
    color: var(--ne-muted);
  }

  .ne-am-meta {
    color: var(--ne-muted);
  }

  .ne-am-flag {
    color: var(--ne-warn-ink);
    font-weight: 600;
  }

  .ne-review-btns {
    display: flex;
    gap: 6px;
    margin-top: 2px;
  }

  .ne-mini-btn {
    padding: 3px 9px;
    border: 1px solid var(--ne-line);
    border-radius: 6px;
    background: var(--ne-paper);
    color: var(--ne-ink);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-mini-btn.is-active {
    background: var(--ne-ok-bg);
    border-color: var(--ne-ok-border);
    color: var(--ne-ok-ink);
  }

  .ne-mini-btn.is-reject {
    background: var(--ne-err-bg);
    border-color: var(--ne-err-border);
    color: var(--ne-err-ink);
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
    background: var(--ne-paper-secondary);
    border: 1px solid var(--ne-line);
  }

  .ne-segmented button {
    padding: 6px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--ne-muted);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .ne-segmented button.is-active {
    background: var(--ne-paper);
    color: var(--ne-ink);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  }

  /* Mini Speech Player (bottom-left so it never overlaps right-edge dock) */
  .ne-speech-player {
    position: fixed;
    left: 16px;
    bottom: 16px;
    z-index: 2147483647;
    width: min(304px, calc(100vw - 84px));
    padding: 12px;
    border: 1px solid var(--ne-line);
    border-radius: 12px;
    background: var(--ne-paper);
    color: var(--ne-ink);
    box-shadow: var(--ne-shadow);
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
    color: var(--ne-muted);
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
    color: var(--ne-err-ink);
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
