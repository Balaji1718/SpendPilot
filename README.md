# SpendPilot

SpendPilot is a personal expense-tracking application that helps a user record
spending, understand monthly budget leakage, parse natural-language expense
input, and ask an AI assistant for financial guidance.

## Product overview

### Problem

Personal spending can be difficult to review consistently when transactions,
categories, budgets, and recurring patterns are spread across different
places.

### Target users

- Individuals tracking day-to-day expenses.
- Users who want a monthly budget view and category-level analysis.
- Users who prefer natural-language input and AI-assisted financial chat.

### Implemented core workflow

The source contains paths for:

- Personal expense tracking and Firebase-backed storage.
- Monthly budget leakage and deterministic local analytics.
- Natural-language expense parsing through the Express backend.
- AI financial chat through a Groq-backed backend proxy.
- Budget and expense views in the React application.

The current implementation is a portfolio/project application, not a verified
financial-advice or production-accounting system.

## Verified technology stack

| Area | Implementation |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn-style components, and Recharts in `frontend/` |
| Authentication and data | Firebase Auth and Firestore, including `users/{uid}/expenses` and `users/{uid}/budgets` |
| Backend | Express 4 in `backend/` |
| AI provider | `groq-sdk` in the backend |

## C4 Level 2 - Container view

```mermaid
flowchart LR
    User[Browser / User]

    subgraph SpendPilot["SpendPilot application"]
        SPA[React SPA<br/>Vite + TypeScript]
        API[Express 4 backend<br/>Parse + Chat proxy]
    end

    Firebase[Firebase Auth + Firestore]
    Groq[Groq API]

    User -->|Uses| SPA
    SPA -->|Auth and direct expense/budget access| Firebase
    SPA -->|Parse-expense and chat requests| API
    API -->|Chat completion request| Groq
```

The diagram includes only containers and external systems present in source.

## Environment variables

Names only:

- `GROQ_API_KEY`
- `PORT`
- `CORS_ORIGIN`
- `VITE_API_URL`

No secret values are included here.

## Current Verification Status

Not yet executed in this audit. The repository contains a frontend test file,
but `frontend/src/test/example.test.ts` is a stub that only asserts `true`.

No build, test, lint, backend health check, Firebase check, or Groq check is
claimed as passed here.

## Known limitations

- `/api/chat` and `/api/parse-expense` in `backend/server.js` are
  unauthenticated.
- No `firestore.rules` file is tracked in this repository.
- `backend/routes/analytics.js` hardcodes `monthlyBudget = 5000`.
- `backend/README.md` describes the frontend CORS origin as `:5173`, while
  `backend/server.js` uses `http://localhost:8080` as the primary default
  origin entry; the server source currently includes both ports.
- Live Firebase, Groq, and deployment behavior remains unverified.

## Project documentation

- [Backend setup](backend/README.md)
- [Vercel deployment notes](VERCEL_DEPLOYMENT_INFO.md)
