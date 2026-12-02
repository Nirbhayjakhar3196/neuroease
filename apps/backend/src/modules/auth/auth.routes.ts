import { Router } from "express";
import { z } from "zod";
import { getSupabaseAuth, isSupabaseConfigured } from "../../config/database";
import { requireAuth } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validation.middleware";
import { AppError, unauthorizedError } from "../../utils/errors";
import { sendSuccess } from "../../utils/response";

const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  displayName: z.string().trim().min(1).max(100).optional(),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const authRouter = Router();

authRouter.post("/signup", validateBody(SignupSchema), async (req, res, next) => {
  try {
    if (!isSupabaseConfigured()) {
      throw new AppError(503, "INTERNAL_ERROR", "Supabase is not configured yet");
    }

    const { email, password, displayName } = req.body as z.infer<typeof SignupSchema>;
    const supabase = getSupabaseAuth();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: displayName ? { data: { display_name: displayName } } : undefined,
    });

    if (error) {
      throw new AppError(400, "VALIDATION_ERROR", error.message);
    }

    sendSuccess(
      req,
      res,
      {
        user: data.user ? { id: data.user.id, email: data.user.email } : null,
        accessToken: data.session?.access_token ?? null,
        refreshToken: data.session?.refresh_token ?? null,
      },
      201,
    );
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", validateBody(LoginSchema), async (req, res, next) => {
  try {
    if (!isSupabaseConfigured()) {
      throw new AppError(503, "INTERNAL_ERROR", "Supabase is not configured yet");
    }

    const { email, password } = req.body as z.infer<typeof LoginSchema>;
    const supabase = getSupabaseAuth();

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.session || !data.user) {
      throw unauthorizedError(error?.message ?? "Invalid email or password");
    }

    sendSuccess(req, res, {
      user: { id: data.user.id, email: data.user.email },
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, (req, res) => {
  sendSuccess(req, res, { user: req.user });
});
