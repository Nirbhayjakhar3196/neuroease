# NeuroEase Pre-Deployment Audit

## Executive decision

**Release status: NOT READY for a general production launch or real student data.**

The repository contains a useful MVP: a dashboard, a Chrome extension, local PDF reading, accessibility controls, saved study material, and source-linked ActionMaps. Type checks, unit tests, and the extension production build pass. The audit also verified that unauthenticated requests to the three AI endpoints are rejected.

The release is blocked by a backend build that emits no runnable output, a production extension/API permission mismatch, an extension UI that promises guest AI access while the backend rejects guests, exposed refresh tokens in dashboard-facing JSON, missing production rate limiting for AI endpoints, and dashboard data-changing actions that are only local. Privacy disclosures/data deletion and real deployment configuration also need to be established. No P0 issue was confirmed, but substantial live-service and assistive-technology testing remains incomplete.

## Snapshot, scope, and limits

- **Repository:** `sahajsrivastava044-spec/neuroease`
- **Branch:** `feat/extension-final-features`
- **HEAD:** `67b4390` (fast-forwarded to the then-current `origin/main`)
- **Worktree:** already contained uncommitted dashboard/auth integration changes and generated dashboard build artifacts before this audit. They were preserved. `git diff --check` reports trailing whitespace in the modified generated `apps/dashboard/dist/index.html`; this was not changed.
- **Changes made for this audit:** this report only. No application source, configuration, or test code was changed.
- **Services/data:** no real account, production API, Supabase database, or AI provider was used. Dashboard browser checks used synthetic local-only account state and an intentionally unavailable API at `127.0.0.1:5107`. Synthetic local storage was cleared and the temporary dashboard server was stopped.
- **Secrets:** the ignored backend `.env` values were not read or disclosed. `apps/backend/.env.example` is empty.

This is a repository and local-browser audit, not a penetration test, legal/privacy review, WCAG conformance assessment, or production acceptance test.

## Product and persona coverage

| Persona / journey | Intended capability | Audit assessment |
|---|---|---|
| New student | Learn about NeuroEase, create an account, and reach the workspace | Public landing page and navigation rendered. A real signup/login was blocked because no backend was running. The extension has no verified public installation/download flow. |
| Student using reading support | Adjust reading appearance, use ruler/speech, explain selected text, and learn vocabulary | Controls and code paths exist. Preferences persisted through a dashboard reload in the earlier local browser check. AI features require authentication at the backend, contrary to the extension’s guest-facing message. Real AI and assistive-technology behavior were not tested. |
| Student planning an assignment | Extract/review requirements and manage tasks in an ActionMap | Dashboard and backend paths exist. No live AI extraction or Supabase workflow was exercised. Several task/library/course changes are local-only. |
| Student using the extension | Select page text and send a user-triggered Explain/Vocabulary/ActionMap request | Extension build and unit tests pass. Extension was not installed in a real browser. Its production API host permissions are limited to localhost. |
| Student reading a PDF | Open a local text-based PDF and select text for existing tools | PDF.js reader is present and documented. A prior PDF implementation check parsed the supplied 14-page NCERT PDF and found selectable text on all pages; this audit did not repeat the browser-extension workflow. OCR, reflow, and Chrome’s built-in PDF viewer are not supported. |
| Student using dashboard across sessions | Keep credentials and workspace preferences after browser close | Source stores dashboard access tokens in `localStorage`, uses a refresh cookie, and stores extension sessions in `browser.storage.local`. Real browser-restart/session-expiry behavior was not verified. Dashboard and extension sign-in remain separate; dashboard login does not sign the extension in. |

## Implemented capabilities and boundaries

### Dashboard

Implemented routes include overview, ActionMaps, library, accessibility settings, courses, settings, help, login, and signup. There is no separate calendar or study-planner route; tasks can carry due dates. Explain and Vocabulary are extension workflows rather than dashboard routes. See [App.tsx](./apps/dashboard/src/App.tsx#L28).

The dashboard uses local storage for its access token and persisted workspace state. It has a backend refresh flow and session-expiry handling, but this audit could not validate the actual cookie or Supabase session lifecycle. See [client.ts](./apps/dashboard/src/services/api/client.ts#L7) and [useAppStore.tsx](./apps/dashboard/src/hooks/useAppStore.tsx#L102).

### Browser extension

The extension injects a content script on `<all_urls>`, provides reading/accessibility tools, and offers local PDF rendering through PDF.js. The PDF reader processes the selected local file on-device; the full PDF is not sent by default. Only text the user explicitly submits to a tool is sent onward. The reader is one page at a time, does not reflow the document, and does not OCR image-only pages. See [content.tsx](./apps/extension/entrypoints/content.tsx#L5) and the [PDF workflow documentation](./README.md#pdf-reading).

The extension attaches the current HTTP(S) page title and full URL to selected-text requests. URL query strings can contain sensitive information; this metadata should be disclosed and minimized. See [extensionClient.ts](./apps/extension/src/messaging/extensionClient.ts#L11) and [explainService.ts](./apps/extension/src/services/explainService.ts#L42).

### Backend and data handling

The backend uses authenticated routes for AI explain/vocabulary, ActionMap extraction, tasks, courses, library, and preferences. AI prompts include selected text and optional page context. AI-generated requirements remain reviewable; source-quote matching does not prove that the interpretation is semantically correct. Students must verify generated output. See [understand.routes.ts](./apps/backend/src/modules/understand/understand.routes.ts#L10), [actionmaps.routes.ts](./apps/backend/src/modules/actionmaps/actionmaps.routes.ts#L25), and [understand.service.ts](./apps/backend/src/modules/understand/understand.service.ts#L52).

The server-side AI provider and database configuration are environment-dependent. Provider retention, production deployment settings, and actual Supabase row-level behavior were not tested.

## Validation results

### Automated checks run sequentially

| Command/check | Result |
|---|---|
| `npm --workspace=@neuroease/backend run typecheck` | **PASS** |
| `npm --workspace=@neuroease/backend run build` | **FAIL for deployment** — exits successfully but emits no `dist`; see F-07. |
| Backend Vitest, single-threaded (`vitest run --pool=threads --poolOptions.threads.singleThread`) | **PASS — 40 tests** |
| `npm --workspace=neuroease-extension run compile` | **PASS** |
| `npm --workspace=neuroease-extension test` | **PASS — 20 tests** |
| `npm --workspace=@neuroease/dashboard run typecheck` | **PASS** |
| `npm run typecheck:contracts` | **PASS** |
| `npm --workspace=neuroease-extension run build` | **PASS — Chrome MV3 build, 4.54 MB** |
| In-process unauthenticated POSTs to `/api/v1/understand/explain`, `/api/v1/understand/vocabulary`, and `/api/v1/action-map/extract` | **PASS for auth enforcement — each returned 401 `UNAUTHORIZED`** |

The first parallel validation attempt encountered process/memory allocation failures; rerunning sequentially succeeded. A dashboard production build was not run because its normal build updates tracked `dist` and TypeScript build-info artifacts.

### Browser/manual checks

| Check | Result |
|---|---|
| Public landing page and navigation | **PASS** — rendered; at a 390px viewport there was no horizontal overflow, and the mobile navigation opened. |
| Sign-in against the local test setup | **BLOCKED** — backend was intentionally unavailable; the UI displayed “Failed to fetch.” This is not a test of production login behavior. |
| Sign-out and protected-route behavior with synthetic local state | **PASS, limited** — sign-out removed the stored access token/reset the workspace; a protected route redirected to login. No real refresh cookie/session was involved. |
| Accessibility preference persistence | **PASS, limited** — reading font/size/ruler preferences persisted across a browser reload in the earlier local check. |
| Accessibility category tabs | **FAIL** — pressing ArrowRight did not move focus or selection between elements exposed as `role="tab"`. |
| PDF reader in an installed extension | **NOT TESTED** — no real browser installation was available. Prior local parsing of the supplied NCERT PDF is historical evidence only, not an end-to-end acceptance test. |
| Screen readers, contrast thresholds, keyboard audit beyond the tab check, real AI, real backend/database, cross-browser persistence, and deployment | **NOT TESTED** |

## Findings

Severity guide: **P1** blocks a safe/general release or a core user workflow; **P2** should be fixed or explicitly accepted before broad use; **P3** is a lower-priority improvement. These are engineering priorities, not a legal or regulatory classification.

### P1 — release blockers

#### F-01. Extension defaults to localhost and has no production API host permission

**Evidence:** The extension's default API URL is `http://localhost:5000` ([storageService.ts](./apps/extension/src/services/storageService.ts#L37)). It declares only localhost and 127.0.0.1 in `host_permissions`; the built MV3 manifest contains the same list. The content script matches every site. See [wxt.config.ts](./apps/extension/wxt.config.ts#L11) and [content.tsx](./apps/extension/entrypoints/content.tsx#L5).

**Impact:** A newly installed public extension will call the user's own localhost by default. Even if a user manually enters the production API URL, the extension lacks a declared host permission for that origin. The production extension can therefore build successfully but fail to call its production API.

**Reproduction:** Build the extension and inspect `.output/chrome-mv3/manifest.json`; it contains only `http://localhost/*` and `http://127.0.0.1/*`. Install it, leave the default URL unchanged, and observe it calling localhost; then configure a production API and verify host permissions in Chrome.

**Remediation:** Set the production API as the default in the release build and add its origin through a release-specific manifest configuration or a reviewed optional-host-permission flow. Validate the packaged manifest and exercise requests against the deployed origin before release. Also review whether `<all_urls>` is the narrowest necessary site access.

#### F-02. Extension promises guest AI access that the backend rejects

**Evidence:** The extension Settings panel says Explain, Vocabulary, and ActionMap extraction work without signing in ([SettingsPanel.tsx](./apps/extension/src/toolbox/features/SettingsPanel.tsx#L120)). The backend applies `requireAuth` to Explain/Vocabulary and ActionMap extraction ([understand.routes.ts](./apps/backend/src/modules/understand/understand.routes.ts#L10), [actionmaps.routes.ts](./apps/backend/src/modules/actionmaps/actionmaps.routes.ts#L32)).

**Verification:** Three local in-process requests with no Authorization header all returned HTTP 401 `UNAUTHORIZED`.

**Impact:** A guest can follow the product’s stated workflow and still receive an authentication error. This is a first-run usability failure and contradicts the documented product behavior.

**Remediation:** Either change extension copy and UX to require sign-in before these actions, or implement an explicitly designed, abuse-limited guest path. Do not silently downgrade to a mock/offline result.

#### F-03. Dashboard receives refresh tokens in JavaScript-readable JSON; logout does not revoke the server session

**Evidence:** Signup, login, and refresh responses include `refreshToken` as JSON as well as setting the `httpOnly` cookie ([auth.routes.ts](./apps/backend/src/modules/auth/auth.routes.ts#L40), [auth.routes.ts](./apps/backend/src/modules/auth/auth.routes.ts#L102), [auth.routes.ts](./apps/backend/src/modules/auth/auth.routes.ts#L131), [auth.routes.ts](./apps/backend/src/modules/auth/auth.routes.ts#L165)). The dashboard auth client accepts that response shape ([index.ts](./apps/dashboard/src/services/api/index.ts#L18)). `/logout` only clears the cookie; it does not call Supabase sign-out/revocation ([auth.routes.ts](./apps/backend/src/modules/auth/auth.routes.ts#L172)).

**Impact:** Returning a long-lived refresh credential to dashboard JavaScript undermines the protection intended by an `httpOnly` cookie. Clearing local storage/cookies does not invalidate a refresh credential already copied elsewhere.

**Remediation:** Return refresh tokens only to the extension flow that requires them; keep the dashboard refresh credential cookie-only. Revoke the upstream session on logout where supported, and add tests for rotation, logout/revocation, invalid refresh, and transient auth-service failures.

#### F-04. No production rate limiter is mounted on the API

**Evidence:** A limiter factory exists in [rateLimit.middleware.ts](./apps/backend/src/middleware/rateLimit.middleware.ts#L5), and a test proves the factory can return 429. It is not applied in [app.ts](./apps/backend/src/app.ts) or the AI routes. The test constructs a separate test-only Express app; it does not prove production routes are limited.

**Impact:** An authenticated user or compromised account can repeatedly invoke AI work and consume provider quota/cost. Authentication alone does not cap usage.

**Remediation:** Apply production rate limits to AI and auth routes, with per-user and IP controls, appropriate burst limits, monitoring, and clear `429` behavior. Add route-level tests.

#### F-05. Several dashboard mutations report success but only change local state

**Evidence:** `deleteTask`, `renameCourse`, `updateLibraryNote`, and `toggleFavouriteLibraryItem` update React/local state without corresponding backend calls ([useAppStore.tsx](./apps/dashboard/src/hooks/useAppStore.tsx#L423), [useAppStore.tsx](./apps/dashboard/src/hooks/useAppStore.tsx#L696), [useAppStore.tsx](./apps/dashboard/src/hooks/useAppStore.tsx#L738), [useAppStore.tsx](./apps/dashboard/src/hooks/useAppStore.tsx#L747)). The API client has no task-delete, course-update, or library-update endpoint wrapper ([services/api/index.ts](./apps/dashboard/src/services/api/index.ts#L54)).

**Impact:** A deleted server-backed task can return when workspace data is fetched again. Course renames and library notes/favourites do not reliably persist to the account or another device. The UI currently gives success feedback without explaining that the action is local-only.

**Remediation:** Implement and test the missing API operations and ownership checks, or label these controls as local-only and avoid claiming account-level persistence. Verify behavior after reload and from a second session.

#### F-06. Privacy disclosure, retention, and account-data deletion are not release-ready

**Evidence:** The public app has general transparency statements, but no linked privacy policy/terms or concrete retention/deletion disclosure was found. No account-deletion route or UI was found. The dashboard Settings copy mentions AI and local storage but does not describe the backend/provider processing lifecycle ([SettingsPage.tsx](./apps/dashboard/src/pages/SettingsPage.tsx#L77); public routes in [App.tsx](./apps/dashboard/src/App.tsx#L31)).

**Impact:** Students may submit assignment text, saved study content, and source URLs to backend/AI services without an application-level explanation of retention, deletion, or provider processing. The repository alone cannot establish legal compliance.

**Remediation:** Before using real student data, publish an accurate privacy notice covering data categories, purpose, AI provider, storage/retention, deletion, and support contact. Provide a tested account/data deletion path and confirm provider and hosting terms with the responsible organization.

#### F-07. Backend production build/start scripts cannot launch the server

**Evidence:** The backend `build` script runs `tsc`, but [tsconfig.json](./apps/backend/tsconfig.json#L1) sets `noEmit: true`. The configured `start` script expects `dist/server.js` ([package.json](./apps/backend/package.json#L6)). Running the build exited successfully but left `apps/backend/dist` absent. In addition, the workspace contracts package exports TypeScript source files ([contracts/package.json](./packages/contracts/package.json#L5)), which must be handled by the production runtime/bundler.

**Impact:** A standard Render build/start deployment using the repository scripts will fail to start because the expected JavaScript entry point is not produced. A typecheck passing is not a production build.

**Remediation:** Define and test an explicit production build strategy: emit backend JavaScript to the path used by `start` and compile/bundle the workspace contracts so the deployed runtime can load them. Alternatively use a TypeScript runtime only if it is deliberately included as a production dependency. Verify from a clean install with production dependencies and a real start/health-check smoke test.

### P2 — important before broad release

#### F-08. Task and ActionMap updates do not validate new cross-account references

**Evidence:** Task creation validates `courseId` and `actionmapId` ownership but does not validate `requirementId`; task updates accept a new `courseId` without checking its owner ([tasks.db.ts](./apps/backend/src/services/database/tasks.db.ts#L54), [tasks.db.ts](./apps/backend/src/services/database/tasks.db.ts#L83), [tasks.db.ts](./apps/backend/src/services/database/tasks.db.ts#L107)). ActionMap updates accept a new `courseId` without verifying ownership ([actionmaps.db.ts](./apps/backend/src/services/database/actionmaps.db.ts#L212)).

**Impact:** Service-role writes can create cross-user or inconsistent relationships. This is an ownership/data-integrity issue; this audit did not demonstrate direct disclosure of another user’s record.

**Remediation:** Validate each referenced course, ActionMap, and requirement against the authenticated user and the expected parent relationship before insert/update. Add negative cross-user tests.

#### F-09. Accessibility category tabs do not implement expected arrow-key navigation

**Evidence:** Dashboard accessibility categories use `role="tablist"`/`role="tab"` and `aria-selected`, but no arrow-key handling or `aria-controls`/tabpanel association was found ([AccessibilityPage.tsx](./apps/dashboard/src/pages/AccessibilityPage.tsx#L89)). The extension account-mode tabs have the same basic pattern ([SettingsPanel.tsx](./apps/extension/src/toolbox/features/SettingsPanel.tsx#L180)).

**Reproduction:** Focus a category tab and press ArrowRight; selection/focus did not move in the dashboard browser check.

**Impact:** Keyboard and assistive-technology users encounter incomplete tab semantics. This is not a full WCAG assessment; no compliance claim is made.

**Remediation:** Implement the WAI-ARIA tabs keyboard pattern and linked tab panels, or use ordinary buttons/sections without tab roles. Test keyboard, screen reader, visible focus, and contrast.

#### F-10. Dashboard and extension sessions are separate; there is no dashboard-to-extension automatic sign-in

**Evidence:** Dashboard access-token storage is in web `localStorage` ([client.ts](./apps/dashboard/src/services/api/client.ts#L7)); extension session storage is `browser.storage.local` ([storageService.ts](./apps/extension/src/services/storageService.ts#L27)). Extension sign-in is managed in its own popup/settings flow.

**Impact:** Signing in to the dashboard does not sign in the extension. Users must authenticate separately. Ordinary persistence is expected from the storage mechanisms, but a real browser-restart/expired-token journey was not verified.

**Remediation:** Either make the separate sign-in explicit in onboarding or design a secure handoff/SSO flow. Do not copy dashboard credentials into extension storage as a shortcut.

#### F-11. Cross-app accessibility preference sync is partial

**Evidence:** The dashboard offers DM Sans and Atkinson Hyperlegible ([AccessibilityPage.tsx](./apps/dashboard/src/pages/AccessibilityPage.tsx#L143)); extension mapping accepts a smaller set and falls back for unsupported fonts ([preferencesSyncService.ts](./apps/extension/src/services/preferencesSyncService.ts#L12)). The account pull returns `rulerEnabled`, but the extension handler applies only `mapped.preferences` and does not apply the returned ruler setting ([App.tsx](./apps/extension/src/toolbox/App.tsx#L403)).

**Impact:** A successful “sync” can silently omit the selected font or ruler state, making the two products feel inconsistent.

**Remediation:** Align supported preference values and apply every mapped field; show partial-sync warnings if a setting cannot be represented. Add round-trip tests.

#### F-12. Cookie behavior depends on deployment topology

**Evidence:** The refresh cookie is `SameSite=Lax` and secure only in production ([auth.routes.ts](./apps/backend/src/modules/auth/auth.routes.ts#L40)); dashboard API requests use `credentials: "include"` ([client.ts](./apps/dashboard/src/services/api/client.ts#L103)).

**Impact:** If the dashboard and API are deployed on different sites, a Lax cookie may not accompany cross-site fetches. The actual deployment domains and TLS setup were not available to test.

**Remediation:** Keep dashboard/API same-site where possible. Otherwise configure `SameSite=None; Secure` with appropriate CSRF protections and test in supported browsers.

#### F-13. API and deployment documentation are stale/incomplete

**Evidence:** `docs/API_CONTRACTS.md` still marks Explain, Vocabulary, and ActionMap extraction as Optional auth and does not list refresh/logout ([API_CONTRACTS.md](./docs/API_CONTRACTS.md#L48)). `apps/backend/.env.example` is empty, so production CORS origins, extension IDs, Supabase, and AI configuration are not documented.

**Impact:** Developers and QA can make incorrect assumptions about authentication and deploy without required configuration. In production, the backend CORS allowlist and extension IDs must be explicitly configured ([env.ts](./apps/backend/src/config/env.ts#L5), [app.ts](./apps/backend/src/app.ts#L14)).

**Remediation:** Update the API contract and provide a safe, value-free environment template with required variables and deployment examples.

#### F-14. Extension page access and AI metadata need clearer least-privilege disclosure

**Evidence:** The content script matches `<all_urls>` ([content.tsx](./apps/extension/entrypoints/content.tsx#L5)). When a user invokes an action, selected text plus page title/full HTTP(S) URL can be sent ([extensionClient.ts](./apps/extension/src/messaging/extensionClient.ts#L11)).

**Impact:** Broad page access increases user trust and permission burden. URL query strings may encode private search terms or document identifiers.

**Remediation:** Evaluate `activeTab`/optional host access or narrower site access where feasible. Disclose exactly what is sent, strip query/hash components unless necessary, and keep submission user-triggered.

#### F-15. Public diagnostics expose backend configuration state and database error detail

**Evidence:** `/api/health` reports whether Supabase is configured, and `/api/health/db` returns a connection failure detail without authentication ([routes/index.ts](./apps/backend/src/routes/index.ts#L15), [routes/index.ts](./apps/backend/src/routes/index.ts#L24)).

**Impact:** This is a limited infrastructure-information disclosure, not evidence of credential leakage. It can reveal configuration/connection state to unauthenticated callers.

**Remediation:** Keep public health responses minimal; restrict detailed dependency diagnostics to internal monitoring or redact provider/database error messages.

#### F-16. Refresh failures are all treated as expired sessions

**Evidence:** `/api/auth/refresh` clears the cookie and returns 401 for any Supabase refresh error or missing session ([auth.routes.ts](./apps/backend/src/modules/auth/auth.routes.ts#L153)). No backend test for refresh rotation/logout was found.

**Impact:** A temporary auth-provider/network failure can be converted into a sign-out, even when the user's refresh credential is still valid. This makes the persistence flow less resilient than intended.

**Remediation:** Distinguish invalid/revoked refresh credentials from retryable provider failures. Clear the cookie only for definitive invalid-session cases, return an appropriate temporary error otherwise, and add tests for both outcomes.

## Strengths and controls that are working

- The backend uses bearer authentication on core user-owned data routes and the AI endpoints. This was source-reviewed and the unauthenticated AI route behavior was directly verified.
- The dashboard attempts a single-flight refresh and retries eligible requests once. The extension stores its own session and preserves it on temporary refresh network errors.
- Dashboard sign-out clears the local access token/workspace state; the synthetic browser check confirmed protected routes redirect afterward.
- Core extension reading preferences and PDF parsing are local; no automatic full-page or full-PDF upload was identified.
- The extension uses a text-selection boundary and existing API input limits; PDF text beyond the Explain/Vocabulary limit is surfaced rather than silently truncated.
- User review is part of the ActionMap workflow, and the product avoids medical diagnosis claims.
- Backend, dashboard, shared-contract, and extension type checks pass; all 60 current backend/extension tests passed in this run.

## PDF capability assessment

The extension supports local, text-based PDFs through the separate PDF.js reader. It renders one page at a time, supports page navigation/zoom and selectable text, and routes selected text to the existing tools. The PDF bytes remain local during rendering; AI requests are separate, user-initiated actions on selected text. OCR is not implemented, so scanned/image-only PDFs will not yield selectable text. The Chrome built-in PDF viewer is not directly readable by this content script; the PDF must be downloaded and opened in the NeuroEase reader. These limitations are documented in the [README](./README.md#pdf-reading).

The earlier implementation task parsed the supplied NCERT PDF locally and found selectable text on all 14 pages. This audit did not install the packaged extension or repeat the complete open/select/Explain/ActionMap sequence in Chrome. Treat PDF end-to-end acceptance as still outstanding.

## Prioritized release plan

1. **Before any public release:** fix the backend production build/start path; fix extension production API URL and host permissions; align guest messaging with `requireAuth`; keep dashboard refresh tokens out of JavaScript responses and revoke sessions on logout; apply route-level AI rate limits.
2. **Before real student data:** publish privacy/retention/deletion terms, implement account/data deletion, and complete security review of cross-user references.
3. **Before declaring dashboard workflows reliable:** persist task deletion, course rename, library notes, and favourites through the backend (or clearly mark them local-only); test reload and multi-session behavior.
4. **Before accessibility claims:** correct tab keyboard semantics; test keyboard-only, screen-reader, high-contrast, zoom/text scaling, reduced motion, and contrast thresholds. Do not claim WCAG conformance based on this audit.
5. **Before shipping extension:** install the production build in Chrome; test permissions and production API connectivity, sign-in/refresh/logout, page selection, PDF text selection, scanned/corrupt/large PDFs, and ordinary webpage regressions.
6. **Before operational handoff:** update API/environment documentation and test the actual deployment domains, CORS allowlist, extension IDs, TLS, refresh cookies, database policies, AI provider limits, logging, backups, and monitoring.

## Final recommendation

Proceed with further internal testing only. Do not describe the product as production-ready or onboard real students until the P1 items are resolved and the blocked live/browser checks are completed. The passing tests establish useful code-level confidence, but they do not establish deployment security, real authentication persistence, AI correctness, privacy compliance, or accessible end-to-end behavior.
