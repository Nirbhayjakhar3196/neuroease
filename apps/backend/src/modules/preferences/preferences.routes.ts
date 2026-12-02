import { UpdatePreferencesRequestSchema } from "@neuroease/contracts";
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validation.middleware";
import { getPreferencesByUserId, updatePreferencesForUser } from "../../services/database/preferences.db";
import { sendSuccess } from "../../utils/response";

export const preferencesRouter = Router();

preferencesRouter.use(requireAuth);

preferencesRouter.get("/", async (req, res, next) => {
  try {
    const prefs = await getPreferencesByUserId(req.user!.id);
    sendSuccess(req, res, prefs);
  } catch (err) {
    next(err);
  }
});

preferencesRouter.put("/", validateBody(UpdatePreferencesRequestSchema), async (req, res, next) => {
  try {
    const updated = await updatePreferencesForUser(req.user!.id, req.body);
    sendSuccess(req, res, updated);
  } catch (err) {
    next(err);
  }
});
