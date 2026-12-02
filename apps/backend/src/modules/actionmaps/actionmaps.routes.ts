import {
  CreateActionMapRequestSchema,
  ReviewActionMapRequestSchema,
  UpdateActionMapRequestSchema,
  UuidSchema,
  type CreateActionMapRequest,
  type ReviewActionMapRequest,
} from "@neuroease/contracts";
import { Router } from "express";
import { z } from "zod";
import { optionalAuth, requireAuth } from "../../middleware/auth.middleware";
import { validateBody, validateParams } from "../../middleware/validation.middleware";
import {
  createActionMapWithRequirements,
  getActionMapByIdForUser,
  listActionMapsByUser,
  reviewActionMapForUser,
  updateActionMapForUser,
} from "../../services/database/actionmaps.db";
import { sendSuccess } from "../../utils/response";
import { extractActionMapFromText } from "./actionmaps.service";

const ActionMapParamsSchema = z.object({ id: UuidSchema });

export const actionMapExtractRouter = Router();

/**
 * Stateless extraction endpoint for the Chrome Extension (POST /api/v1/action-map/extract).
 */
actionMapExtractRouter.post(
  "/extract",
  optionalAuth,
  validateBody(CreateActionMapRequestSchema),
  async (req, res, next) => {
    try {
      const { instructionsText } = req.body as CreateActionMapRequest;
      const extraction = await extractActionMapFromText(instructionsText);
      sendSuccess(req, res, extraction);
    } catch (err) {
      next(err);
    }
  },
);

export const actionmapsRouter = Router();

actionmapsRouter.use(requireAuth);

actionmapsRouter.post("/", validateBody(CreateActionMapRequestSchema), async (req, res, next) => {
  try {
    const { instructionsText, title, sourceUrl, courseId } = req.body as CreateActionMapRequest;
    const extraction = await extractActionMapFromText(instructionsText);

    const saved = await createActionMapWithRequirements(req.user!.id, {
      title: title || extraction.suggestedTitle,
      originalText: instructionsText,
      sourceUrl: sourceUrl ?? null,
      courseId: courseId ?? null,
      extraction,
    });

    sendSuccess(req, res, saved, 201);
  } catch (err) {
    next(err);
  }
});

actionmapsRouter.get("/", async (req, res, next) => {
  try {
    const items = await listActionMapsByUser(req.user!.id);
    sendSuccess(req, res, items);
  } catch (err) {
    next(err);
  }
});

actionmapsRouter.get("/:id", validateParams(ActionMapParamsSchema), async (req, res, next) => {
  try {
    const item = await getActionMapByIdForUser(req.user!.id, String(req.params.id));
    sendSuccess(req, res, item);
  } catch (err) {
    next(err);
  }
});

actionmapsRouter.patch(
  "/:id",
  validateParams(ActionMapParamsSchema),
  validateBody(UpdateActionMapRequestSchema),
  async (req, res, next) => {
    try {
      const updated = await updateActionMapForUser(req.user!.id, String(req.params.id), req.body);
      sendSuccess(req, res, updated);
    } catch (err) {
      next(err);
    }
  },
);

actionmapsRouter.post(
  "/:id/review",
  validateParams(ActionMapParamsSchema),
  validateBody(ReviewActionMapRequestSchema),
  async (req, res, next) => {
    try {
      const { requirements, generateTasks } = req.body as ReviewActionMapRequest;
      const result = await reviewActionMapForUser(
        req.user!.id,
        String(req.params.id),
        requirements,
        generateTasks,
      );
      sendSuccess(req, res, result);
    } catch (err) {
      next(err);
    }
  },
);
