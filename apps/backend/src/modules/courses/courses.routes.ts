import { CreateCourseRequestSchema } from "@neuroease/contracts";
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validation.middleware";
import { createCourseForUser, listCoursesByUser } from "../../services/database/courses.db";
import { sendSuccess } from "../../utils/response";

export const coursesRouter = Router();

coursesRouter.use(requireAuth);

coursesRouter.get("/", async (req, res, next) => {
  try {
    const courses = await listCoursesByUser(req.user!.id);
    sendSuccess(req, res, courses);
  } catch (err) {
    next(err);
  }
});

coursesRouter.post("/", validateBody(CreateCourseRequestSchema), async (req, res, next) => {
  try {
    const course = await createCourseForUser(req.user!.id, req.body);
    sendSuccess(req, res, course, 201);
  } catch (err) {
    next(err);
  }
});
