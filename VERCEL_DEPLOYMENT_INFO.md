# Vercel Deployment Info — SpendPilot

- **Project Name:** SpendPilot (`spendpilot-runner` / `spend-wisely-ai-58`)
- **GitHub Repo & Branch to Deploy:** `https://github.com/Balaji1718/spend-wisely-ai-58.git` — branch `main`
- **Architecture:** Full-stack Monorepo (single repo with Vite + React + TypeScript SPA in `frontend/` and CommonJS Node.js/Express API in `backend/`, unified on Vercel via root `api/index.js` serverless entrypoint and `vercel.json`)

- **Vercel Project Setup (Recommended — Single Unified Project):**
  - Root Directory: `.` (repository root)
  - Framework Preset: `Other` (handled explicitly by `vercel.json`)
  - Install Command: `npm install` (triggers `scripts/postinstall.js` to install `backend/` and `frontend/` dependencies including devDependencies)
  - Build Command: `npm run build` (runs `prebuild` + `vite build` inside `frontend/`)
  - Output Directory: `frontend/dist`
  - Node.js Version: `22.x` (matches verified local runtime `v22.21.0`; `package.json` has no `engines` constraint)

  *(Alternative — Separate Vercel Projects if you prefer independent deployments)*
  - **Frontend Project:**
    - Root Directory: `frontend`
    - Framework Preset: `Vite`
    - Install Command: `npm install`
    - Build Command: `npm run build`
    - Output Directory: `dist`
    - Node.js Version: `22.x`
  - **Backend Project:**
    - Root Directory: `.` (or wrap `backend/server.js` at `backend/api/index.js` if setting Root Directory to `backend`)
    - Framework Preset: `Other`
    - Install Command: `npm install`
    - Build Command: *(leave empty or `echo "No build step"`)*
    - Output Directory: *(leave empty)*
    - Node.js Version: `22.x`

- **Required Environment Variables:**

| KEY | Required/Optional | Where used (frontend/backend) | Description / Format |
| --- | --- | --- | --- |
| `GROQ_API_KEY` | Required (for AI features) | backend (`/api/chat`, `/api/parse-expense`) | Groq API key string. Without it, `/api/chat` and `/api/parse-expense` return HTTP `503`. |
| `VITE_API_URL` | Optional (leave unset for unified deployment) | frontend (`frontend/src/services/api.ts`) | Backend API base URL ending in `/api`. In production, defaults to relative `/api` when unset; set to `https://<backend-domain>/api` only if deploying frontend and backend separately. |
| `FRONTEND_URL` | Optional | backend (`backend/server.js`) | Allowed production frontend origin(s), comma-separated (e.g. `https://your-app.vercel.app`). Current Vercel URLs (`VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL`) are also automatically permitted. |
| `ALLOWED_ORIGINS` | Optional | backend (`backend/server.js`) | Additional allowed CORS origin(s), comma-separated (no trailing slash required; trailing slashes are stripped). |
| `CORS_ORIGIN` | Optional (legacy) | backend (`backend/server.js`) | Legacy single or comma-separated CORS origin env var retained for backward compatibility with local `.env`. |
| `PORT` | Optional (local only) | backend (`backend/server.js`) | Local dev HTTP port (defaults to `3001`). Not used by Vercel serverless functions. |

- **External Services & Hardcoded URLs to Update:**
  - **Firebase (Auth & Firestore):** Client SDK config is currently hardcoded directly in `frontend/src/lib/firebase.ts` (no `VITE_FIREBASE_*` env vars). After deploying, add your new Vercel production domain (and preview domains if needed) in **Firebase Console → Authentication → Settings → Authorized domains**. Review Firestore security rules if domain/referrer restrictions are configured.
  - **Groq API:** Ensure the `GROQ_API_KEY` environment variable is set in Vercel Project Settings (**Production**, and **Preview** if preview deployments need AI chat/parsing).
  - **Old `*.onrender.com` references:** Removed the `https://spendpilot-backend.onrender.com/api` example comment from `frontend/.env.example` and the Render hosting note from `backend/README.md`. No `*.onrender.com` URLs remain in application source code.
  - **Localhost defaults:** `frontend/src/services/api.ts` falls back to `http://localhost:3001/api` only when `import.meta.env.PROD` is false (local dev). `backend/server.js` allows `http://localhost:8080` and `http://localhost:5173` for local dev.
  - **Legacy Firebase Hosting config:** `firebase.json` still exists in the repo root (static hosting rewrite for `frontend/dist`). It does not affect Vercel deployments and was left intact.

- **Serverless Blockers / Limitations Found:**
  - **None blocking Vercel deployment.** No Python workers, Playwright/Puppeteer, Tesseract/OCR, LaTeX compilers, cron jobs, `setInterval`, persistent WebSockets, multer/file uploads, SQLite databases, or runtime filesystem writes were found.
  - **Resolved incompatibility:** `backend/server.js` previously called `app.listen()` unconditionally and served `frontend/dist` directly. It now exports `app`, guards `app.listen()` with `require.main === module && !process.env.VERCEL`, guards static file serving with `!process.env.VERCEL`, and is wrapped by `api/index.js`.
  - **Minor operational caveats:**
    - `backend/package.json` holds backend dependencies (`express`, `cors`, `dotenv`, `groq-sdk`) separately from root `package.json`. Root `postinstall` (`scripts/postinstall.js`) installs them into `backend/node_modules`, which Vercel must execute during install (`installCommand: "npm install"`). Also note that `prebuild` invokes `scripts/postinstall.js` a second time during `npm run build` (redundant but non-fatal).
    - `backend/routes/analytics.js` computes analytics using a hardcoded `monthlyBudget = 5000` (pre-existing app logic, unaffected by Vercel).
    - Vercel Hobby serverless execution timeout applies (10s default, configurable up to 60s on Fluid Compute); Groq `llama-3.1-8b-instant` responses with `max_tokens: 100–300` typically complete well within limits.
    - Frontend Vite bundle emits a non-fatal chunk-size warning (`> 500 kB`, ~1.4 MB minified / ~391 kB gzipped).

- **Files Modified / Added:**
  - **Added:** `api/index.js` — Vercel serverless function entrypoint exporting the Express app from `backend/server.js`.
  - **Added:** `vercel.json` — Configures `installCommand`, `buildCommand`, `outputDirectory`, `/api/(.*)` rewrite to `/api/index`, and SPA fallback `/((?!api/).*)` to `/index.html`.
  - **Added:** `.vercelignore` — Excludes `node_modules`, `frontend/dist`, `.env*`, logs, and editor/git metadata from CLI uploads.
  - **Added:** `VERCEL_DEPLOYMENT_INFO.md` — This deployment manifest.
  - **Modified:** `backend/server.js` — Added env-driven CORS allowlist (`ALLOWED_ORIGINS`, `FRONTEND_URL`, `CORS_ORIGIN`, plus Vercel deployment URL env vars and local dev origins), guarded static serving and `app.listen()`, and exported `app` (`module.exports = app`).
  - **Modified:** `.gitignore` — Added `.vercel`.
  - **Modified:** `frontend/.env.example` — Removed old `*.onrender.com` comment and documented unified vs. separate Vercel setup.
  - **Modified:** `backend/.env.example` — Added optional `FRONTEND_URL` and `ALLOWED_ORIGINS` placeholders.
  - **Modified:** `backend/README.md` — Updated CORS default port note, added `GET /api/health` and new env vars, and updated deployment section for Vercel.

- **Build & Test Verification Result:**
  - **Git ignore check (`git check-ignore`):** **PASS** — `backend/.env`, `frontend/.env.local`, `node_modules`, `frontend/dist`, `firebase-debug.log`, and `.vercel` are all properly ignored.
  - **Frontend production build (`npm --prefix frontend run build`):** **PASS** (`vite v5.4.19`, built in 24.44s; pre-existing chunk size warning > 500 kB).
  - **TypeScript typecheck (`tsc --noEmit -p tsconfig.app.json` and `tsconfig.node.json`):** **PASS** (0 errors).
  - **Frontend tests (`npm --prefix frontend test`):** **PASS** (`vitest run`: 1 test file passed, 1 test passed).
  - **Serverless handler & CORS smoke test (`VERCEL=1`, `require('./api/index.js')`):** **PASS** — Express app exported cleanly without starting a listener on import; `GET /api/health` returned `200 {"status":"ok"}` with matching CORS header for `FRONTEND_URL`; `POST /api/analytics` returned `200` with `totalSpending=500` and matching CORS header for `http://localhost:8080`; disallowed origin (`https://evil.example.com`) received no `Access-Control-Allow-Origin` header.
