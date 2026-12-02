import { UnderstandTextRequestSchema, type UnderstandTextRequest } from "@neuroease/contracts";
import { Router } from "express";
import { optionalAuth } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validation.middleware";
import { sendSuccess } from "../../utils/response";
import {
  explainSelectedText,
  explainVocabularyFromText,
  simplifySelectedText,
} from "./understand.service";

export const understandRouter = Router();

understandRouter.use(optionalAuth);

understandRouter.post("/explain", validateBody(UnderstandTextRequestSchema), async (req, res, next) => {
  try {
    const { selectedText, context } = req.body as UnderstandTextRequest;
    const data = await explainSelectedText(selectedText, context);
    sendSuccess(req, res, data);
  } catch (err) {
    next(err);
  }
});

understandRouter.post("/simplify", validateBody(UnderstandTextRequestSchema), async (req, res, next) => {
  try {
    const { selectedText, context } = req.body as UnderstandTextRequest;
    const data = await simplifySelectedText(selectedText, context);
    sendSuccess(req, res, data);
  } catch (err) {
    next(err);
  }
});

understandRouter.post("/vocabulary", validateBody(UnderstandTextRequestSchema), async (req, res, next) => {
  try {
    const { selectedText, context } = req.body as UnderstandTextRequest;
    const data = await explainVocabularyFromText(selectedText, context);
    sendSuccess(req, res, data);
  } catch (err) {
    next(err);
  }
});
