# NeuroEase API & Messaging Contracts

Single source of truth lives in [`packages/contracts`](../packages/contracts/src/index.ts) (`@neuroease/contracts`).
All Backend routes, Extension content/background scripts, and Dashboard API clients **must** import schemas and types from `@neuroease/contracts`.

---

## 1. Standard Response Envelope

Every HTTP endpoint returns this exact JSON shape:

### Success (`2xx`)
```json
{
  "success": true,
  "data": {},
  "error": null,
  "requestId": "req_123456"
}
```

### Error (`4xx` / `5xx`)
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error message",
    "details": {}
  },
  "requestId": "req_123456"
}
```

### Standard Error Codes
`VALIDATION_ERROR` | `UNAUTHORIZED` | `FORBIDDEN` | `NOT_FOUND` | `AI_PROVIDER_ERROR` | `AI_TIMEOUT` | `AI_INVALID_OUTPUT` | `RATE_LIMITED` | `INTERNAL_ERROR`

---

## 2. Endpoints Overview

| Method | Endpoint | Request Schema | Response Data Schema |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/understand/explain` | `UnderstandRequestSchema` | `UnderstandDataSchema` |
| `POST` | `/api/understand/simplify` | `UnderstandRequestSchema` | `UnderstandDataSchema` |
| `POST` | `/api/understand/vocabulary` | `UnderstandRequestSchema` | `UnderstandDataSchema` |
| `POST` | `/api/actionmaps` | `CreateActionMapRequestSchema` | `ActionMapWithRequirementsSchema` |
| `GET` | `/api/actionmaps` | — | `ActionMapSchema[]` |
| `GET` | `/api/actionmaps/:id` | — | `ActionMapWithRequirementsSchema` |
| `PATCH` | `/api/actionmaps/:id` | `UpdateActionMapRequestSchema` | `ActionMapWithRequirementsSchema` |
| `POST` | `/api/actionmaps/:id/review` | `ReviewActionMapRequestSchema` | `ReviewActionMapDataSchema` |
| `POST` | `/api/tasks` | `CreateTaskRequestSchema` | `TaskSchema` |
| `GET` | `/api/tasks` | — | `TaskSchema[]` |
| `PATCH` | `/api/tasks/:id` | `UpdateTaskRequestSchema` | `TaskSchema` |
| `GET` | `/api/library` | — | `LibraryItemSchema[]` |
| `POST` | `/api/library` | `CreateLibraryItemRequestSchema` | `LibraryItemSchema` |
| `DELETE` | `/api/library/:id` | — | `{ deletedId: string }` |
| `GET` | `/api/preferences` | — | `AccessibilityPreferencesSchema` |
| `PUT` | `/api/preferences` | `UpdatePreferencesRequestSchema` | `AccessibilityPreferencesSchema` |
| `GET` | `/api/courses` | — | `CourseSchema[]` |
| `POST` | `/api/courses` | `CreateCourseRequestSchema` | `CourseSchema` |

---

## 3. Core Examples

### `POST /api/understand/explain`
**Request:**
```json
{
  "action": "explain",
  "selectedText": "Photosynthesis converts light energy into chemical energy.",
  "pageUrl": "https://example.edu/biology"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "action": "explain",
    "originalText": "Photosynthesis converts light energy into chemical energy.",
    "result": "Plants take sunlight and turn it into stored food energy."
  },
  "error": null
}
```

### `POST /api/actionmaps`
**Request:**
```json
{
  "instructionsText": "Prepare a 2,000-word report with at least 5 academic references by 15 December.",
  "title": "Renewable Energy Report",
  "sourceUrl": "https://lms.example.edu/assignments/12"
}
```
**Response (`data`):**
```json
{
  "id": "uuid",
  "userId": "uuid",
  "courseId": null,
  "title": "Renewable Energy Report",
  "originalText": "Prepare a 2,000-word report with at least 5 academic references by 15 December.",
  "sourceUrl": "https://lms.example.edu/assignments/12",
  "status": "in_review",
  "createdAt": "2026-12-01T12:00:00.000Z",
  "updatedAt": "2026-12-01T12:00:00.000Z",
  "requirements": [
    {
      "id": "uuid",
      "actionmapId": "uuid",
      "description": "Prepare a report of 2,000 words",
      "sourceQuote": "Prepare a 2,000-word report",
      "requirementType": "quantity",
      "deadline": null,
      "quantity": 2000,
      "unit": "words",
      "condition": null,
      "ambiguity": null,
      "reviewStatus": "pending_review",
      "createdAt": "2026-12-01T12:00:00.000Z",
      "updatedAt": "2026-12-01T12:00:00.000Z"
    }
  ]
}
```

---

## 4. Chrome Extension Messaging

All `chrome.runtime.sendMessage` calls use `ExtensionMessageSchema`:
* `UNDERSTAND_TEXT` (includes `requestId` + `selectionId` to discard stale responses)
* `CREATE_ACTIONMAP` (includes `requestId`)
* `SAVE_LIBRARY_ITEM` (includes `requestId`)
* `SYNC_PREFERENCES` (includes `requestId`)
* `OPEN_SIDE_PANEL` (`view`: `"actionmap" | "library" | "settings"`)
