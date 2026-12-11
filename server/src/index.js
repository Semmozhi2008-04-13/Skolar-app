import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { createAuthRouter } from "./routes/auth.js";
import { createConceptsRouter } from "./routes/concepts.js";
import { createCoursesRouter } from "./routes/courses.js";
import { createProgressRouter } from "./routes/progress.js";
import { DEFAULT_DB_PATH, createStorage } from "./storage.js";

export function createApp(options = {}) {
  const storage =
    options.storage ?? createStorage(options.dbPath ?? DEFAULT_DB_PATH);
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    const storageStatus = storage.checkHealth();
    res.status(storageStatus.ok ? 200 : 503).json({
      ok: storageStatus.ok,
      service: "skolarx-server",
      uptimeSeconds: Number(process.uptime().toFixed(1)),
      timestamp: new Date().toISOString(),
      storage: storageStatus,
    });
  });

  app.get("/api/health/storage", (_req, res) => {
    const storageStatus = storage.checkHealth();
    res.status(storageStatus.ok ? 200 : 503).json(storageStatus);
  });

  app.get("/api/state", (_req, res) => {
    res.json(storage.getState());
  });

  app.use("/api/auth", createAuthRouter(storage));
  app.use("/api/courses", createCoursesRouter(storage));
  app.use("/api/concepts", createConceptsRouter(storage));
  app.use("/api/progress", createProgressRouter(storage));

  app.use((err, _req, res, _next) => {
    console.error("[skolarx-server] Unhandled error:", err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}

const isEntrypoint =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const port = Number(process.env.PORT ?? 4000);
  const app = createApp();
  app.listen(port, () => {
    console.log(`[skolarx-server] running at http://localhost:${port}`);
    console.log(`[skolarx-server] file storage at ${DEFAULT_DB_PATH}`);
  });
}
