import { CreateTaskRequestSchema, UpdateTaskRequestSchema, UuidSchema } from "@neuroease/contracts";
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware";
import { validateBody, validateParams } from "../../middleware/validation.middleware";
import { createTaskForUser, listTasksByUser, updateTaskForUser } from "../../services/database/tasks.db";
import { sendSuccess } from "../../utils/response";

const TaskParamsSchema = z.object({ id: UuidSchema });

export const tasksRouter = Router();

tasksRouter.use(requireAuth);

tasksRouter.get("/", async (req, res, next) => {
  try {
    const tasks = await listTasksByUser(req.user!.id);
    sendSuccess(req, res, tasks);
  } catch (err) {
    next(err);
  }
});

tasksRouter.post("/", validateBody(CreateTaskRequestSchema), async (req, res, next) => {
  try {
    const task = await createTaskForUser(req.user!.id, req.body);
    sendSuccess(req, res, task, 201);
  } catch (err) {
    next(err);
  }
});

tasksRouter.patch(
  "/:id",
  validateParams(TaskParamsSchema),
  validateBody(UpdateTaskRequestSchema),
  async (req, res, next) => {
    try {
      const updated = await updateTaskForUser(req.user!.id, String(req.params.id), req.body);
      sendSuccess(req, res, updated);
    } catch (err) {
      next(err);
    }
  },
);
