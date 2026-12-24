# SpendPilot Backend

Node.js + Express backend for SpendPilot AI.

## Setup

```bash
cd backend
npm install
cp .env.example .env
# Add your GROQ_API_KEY to .env
npm run dev
```

## Environment Variables

- `GROQ_API_KEY` - Your Groq API key
- `PORT` - Server port (default: 3001)
- `CORS_ORIGIN` - Frontend URL (default dev origins: http://localhost:8080, http://localhost:5173)
- `FRONTEND_URL` - Optional production frontend origin(s), comma-separated
- `ALLOWED_ORIGINS` - Optional additional allowed CORS origin(s), comma-separated

## Endpoints

- `GET /api/health` - Health check
- `POST /api/analytics` - Compute spending analytics
- `POST /api/parse-expense` - Parse natural language expense input
- `POST /api/chat` - AI-powered financial chat

## Deployment

Deployed on Vercel via the root `api/index.js` serverless entrypoint and `vercel.json`.
For separate frontend/backend deployments, set `VITE_API_URL` in your frontend to point to the deployed backend `/api` URL and configure `FRONTEND_URL` or `ALLOWED_ORIGINS` on the backend.
