import { Router } from "express";
import { isSupabaseConfigured } from "../config/database";
import { actionMapExtractRouter, actionmapsRouter } from "../modules/actionmaps/actionmaps.routes";
import { authRouter } from "../modules/auth/auth.routes";
import { coursesRouter } from "../modules/courses/courses.routes";
import { libraryRouter } from "../modules/library/library.routes";
import { preferencesRouter } from "../modules/preferences/preferences.routes";
import { tasksRouter } from "../modules/tasks/tasks.routes";
import { understandRouter } from "../modules/understand/understand.routes";
import { checkDatabaseHealth } from "../services/database/health.db";
import { sendError, sendSuccess } from "../utils/response";

export const apiRouter = Router();

apiRouter.get("/health", (req, res) => {
  sendSuccess(req, res, {
    status: "ok",
    service: "neuroease-backend",
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get("/health/db", async (req, res, next) => {
  try {
    const health = await checkDatabaseHealth();
    if (!health.connected) {
      sendError(req, res, 503, "INTERNAL_ERROR", health.detail ?? "Database connection failed");
      return;
    }
    sendSuccess(req, res, {
      status: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/preferences", preferencesRouter);
apiRouter.use("/tasks", tasksRouter);
apiRouter.use("/library", libraryRouter);
apiRouter.use("/courses", coursesRouter);
apiRouter.use("/actionmaps", actionmapsRouter);

// Versioned v1 endpoints for Chrome Extension & Dashboard handoff
apiRouter.use("/v1/understand", understandRouter);
apiRouter.use("/v1/action-map", actionMapExtractRouter);
apiRouter.use("/v1/actionmaps", actionmapsRouter);
apiRouter.use("/v1/library/items", libraryRouter);
