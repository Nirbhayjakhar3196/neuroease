import { CreateLibraryItemRequestSchema, UuidSchema } from "@neuroease/contracts";
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../../middleware/auth.middleware";
import { validateBody, validateParams } from "../../middleware/validation.middleware";
import {
  createLibraryItemForUser,
  deleteLibraryItemForUser,
  getLibraryItemByIdForUser,
  listLibraryItemsByUser,
} from "../../services/database/library.db";
import { sendSuccess } from "../../utils/response";

const LibraryParamsSchema = z.object({ id: UuidSchema });

export const libraryRouter = Router();

libraryRouter.use(requireAuth);

libraryRouter.get("/", async (req, res, next) => {
  try {
    const items = await listLibraryItemsByUser(req.user!.id);
    sendSuccess(req, res, items);
  } catch (err) {
    next(err);
  }
});

libraryRouter.get("/:id", validateParams(LibraryParamsSchema), async (req, res, next) => {
  try {
    const item = await getLibraryItemByIdForUser(req.user!.id, String(req.params.id));
    sendSuccess(req, res, item);
  } catch (err) {
    next(err);
  }
});

libraryRouter.post("/", validateBody(CreateLibraryItemRequestSchema), async (req, res, next) => {
  try {
    const item = await createLibraryItemForUser(req.user!.id, req.body);
    sendSuccess(req, res, item, 201);
  } catch (err) {
    next(err);
  }
});

libraryRouter.delete("/:id", validateParams(LibraryParamsSchema), async (req, res, next) => {
  try {
    const deletedId = await deleteLibraryItemForUser(req.user!.id, String(req.params.id));
    sendSuccess(req, res, { deletedId });
  } catch (err) {
    next(err);
  }
});
