import { Router } from "express";
import { z } from "zod";
import { getSupabaseAdmin, getSupabaseAuth, isSupabaseConfigured } from "../../config/database";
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
    const admin = getSupabaseAdmin();
    const authClient = getSupabaseAuth();

    // Use admin.createUser with email_confirm: true to avoid Supabase's strict built-in email rate limit
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: displayName ? { display_name: displayName } : undefined,
    });

    if (createError) {
      if (createError.message.toLowerCase().includes("already been registered")) {
        throw new AppError(409, "VALIDATION_ERROR", "An account with this email already exists");
      }
      throw new AppError(400, "VALIDATION_ERROR", createError.message);
    }

    const { data: sessionData, error: loginError } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError || !sessionData.session) {
      throw new AppError(500, "INTERNAL_ERROR", loginError?.message ?? "User created, but session login failed");
    }

    sendSuccess(
      req,
      res,
      {
        user: { id: created.user.id, email: created.user.email },
        accessToken: sessionData.session.access_token,
        refreshToken: sessionData.session.refresh_token,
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