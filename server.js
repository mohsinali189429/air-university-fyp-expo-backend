// server.js
// Air University FYP Expo 2026 — Main Express Server

import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import router from "./routes/index.js";

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use("/api", router);

// Health check (outside /api for load balancers)
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "AU FYP Expo 2026 API",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Internal server error",
    message:
      process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🚀  AU FYP Expo 2026 API running`);
    console.log(`    Local:   http://localhost:${PORT}`);
    console.log(`    Health:  http://localhost:${PORT}/health`);
    console.log(`    API:     http://localhost:${PORT}/api\n`);
  });
}

start();