require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const analyticsRouter = require("./routes/analytics");
const chatRouter = require("./routes/chat");
const parseRouter = require("./routes/parse");

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = [
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : []),
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",") : []),
  ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : []),
]
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const defaultDevOrigins = ["http://localhost:8080", "http://localhost:5173"];
const corsOrigins = new Set([...defaultDevOrigins, ...allowedOrigins]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (no Origin header)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (corsOrigins.has(normalized)) return callback(null, true);
      if (
        (process.env.VERCEL_URL && normalized === `https://${process.env.VERCEL_URL}`) ||
        (process.env.VERCEL_BRANCH_URL && normalized === `https://${process.env.VERCEL_BRANCH_URL}`) ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
          normalized === `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Routes
app.use("/api", analyticsRouter);
app.use("/api", chatRouter);
app.use("/api", parseRouter);

// Serve frontend static assets only when running outside Vercel serverless
if (!process.env.VERCEL) {
  const frontendDistPath = path.join(__dirname, "../frontend/dist");
  if (fs.existsSync(frontendDistPath)) {
    app.use(express.static(frontendDistPath));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        return next();
      }
      res.sendFile(path.join(frontendDistPath, "index.html"));
    });
  }
}

if (require.main === module && !process.env.VERCEL) {
  app.listen(PORT, () => console.log(`SpendPilot backend running on port ${PORT}`));
}

module.exports = app;
