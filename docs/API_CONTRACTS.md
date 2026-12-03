# NeuroEase API & Messaging Contracts (Extension + Dashboard Handoff)

**Base URL (Dev):** `http://localhost:5000`  
**Single Source of Truth:** [`packages/contracts`](../packages/contracts/src/index.ts) (`@neuroease/contracts`)  
**Postman Collection:** [`docs/NeuroEase.postman_collection.json`](./NeuroEase.postman_collection.json)

---

## 1. Standard Response Envelope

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

**Error Codes:** `VALIDATION_ERROR` (400/413), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `RATE_LIMITED` (429), `AI_PROVIDER_ERROR` (502/503), `AI_INVALID_OUTPUT` (502), `AI_TIMEOUT` (504), `INTERNAL_ERROR` (500).

---

## 2. Endpoints Overview

| Method | Endpoint | Auth | Request Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | — |
| `GET` | `/api/health/db` | No | — |
| `POST` | `/api/auth/signup` | No | `{ email, password, displayName? }` |
| `POST` | `/api/auth/login` | No | `{ email, password }` |
| `GET` | `/api/auth/me` | Bearer | — |
| `POST` | `/api/v1/understand/explain` | Optional | `{ selectedText, context? }` (or `{ text }`) |
| `POST` | `/api/v1/understand/simplify` | Optional | `{ selectedText, context? }` (or `{ text }`) |
| `POST` | `/api/v1/understand/vocabulary` | Optional | `{ selectedText, context? }` (or `{ text }`) |
| `POST` | `/api/v1/action-map/extract` | Optional | `{ selectedText, source? }` |
| `POST` | `/api/v1/actionmaps` | Bearer | `{ selectedText, source?, courseId? }` |
| `GET` | `/api/v1/actionmaps` | Bearer | — |
| `GET` | `/api/v1/actionmaps/:id` | Bearer | — |
| `PATCH` | `/api/v1/actionmaps/:id` | Bearer | `{ title?, status?, courseId? }` |
| `POST` | `/api/v1/actionmaps/:id/review` | Bearer | `{ requirements: [...], generateTasks? }` |
| `GET` | `/api/v1/library/items` | Bearer | — |
| `POST` | `/api/v1/library/items` | Bearer | `{ itemType, title, originalContent, processedContent?, sourceUrl? }` |
| `GET` | `/api/v1/library/items/:id` | Bearer | — |
| `DELETE` | `/api/v1/library/items/:id` | Bearer | — |
| `GET` / `POST` / `PATCH` | `/api/tasks`, `/api/tasks/:id` | Bearer | Task payload |
| `GET` / `PUT` | `/api/preferences` | Bearer | Accessibility preferences |
| `GET` / `POST` | `/api/courses` | Bearer | `{ title, description? }` |

---

## 3. AI Handoff Examples

### `POST /api/v1/understand/explain`
**Request:**
```json
{
  "selectedText": "Photosynthesis is the process by which plants convert light energy into chemical energy.",
  "context": {
    "sourceTitle": "Biology notes",
    "sourceUrl": "https://example.com/biology"
  }
}
```
**Response `data`:**
```json
{
  "explanation": "Photosynthesis is how plants use sunlight to make their own food.",
  "keyPoints": ["Plants use sunlight.", "Light energy becomes stored chemical energy."],
  "originalText": "Photosynthesis is the process by which plants convert light energy into chemical energy.",
  "insufficientContext": false
}
```
*(Optional/nullable: `context`, `insufficientContext`)*

### `POST /api/v1/understand/simplify`
**Request:** `{ "selectedText": "The rapid proliferation of digital technologies has fundamentally transformed communication." }`  
**Response `data`:**
```json
{
  "simplifiedText": "The fast growth of digital technology has greatly changed how people communicate.",
  "originalText": "The rapid proliferation of digital technologies has fundamentally transformed communication.",
  "insufficientContext": false
}
```

### `POST /api/v1/understand/vocabulary`
**Request:** `{ "selectedText": "The organism adapts to its environment through natural selection." }`  
**Response `data`:**
```json
{
  "words": [
    {
      "word": "Organism",
      "definition": "A living thing, such as a plant, animal, or microorganism.",
      "contextMeaning": "The living thing being discussed in the passage.",
      "example": "A bacterium is a single-celled organism."
    }
  ],
  "originalText": "The organism adapts to its environment through natural selection.",
  "insufficientContext": false
}
```

### `POST /api/v1/action-map/extract`
**Request:**
```json
{
  "selectedText": "Submit a report of at least 1500 words by 15 December. Include an introduction, three case studies and a conclusion. References are optional.",
  "source": { "title": "Assignment instructions", "url": "https://example.com/assignment" }
}
```
**Response `data`:**
```json
{
  "suggestedTitle": "Assignment Report",
  "summary": "Prepare and submit a report of at least 1500 words.",
  "requirements": [
    {
      "id": "req_001",
      "description": "Submit a report.",
      "sourceQuote": "Submit a report",
      "type": "deliverable",
      "mandatory": true,
      "quantity": null,
      "unit": null,
      "deadline": null,
      "condition": null,
      "dependencies": [],
      "ambiguity": null,
      "confidence": 1
    }
  ],
  "ambiguities": []
}
```
*(Nullable fields per requirement: `quantity`, `unit`, `deadline`, `condition`, `ambiguity`. Missing years in dates keep `deadline.normalized = null`.)*
