import "dotenv/config";
import { z } from "zod";

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://neuroease-f6tc-ten.vercel.app",
  "https://neuroease-f6tc-d9m1tkmea-jakharnirbhay0000-6642s-projects.vercel.app",
];

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  SUPABASE_ANON_KEY: z.string().optional().or(z.literal("")),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().or(z.literal("")),
  FRONTEND_URL: z.string().optional().or(z.literal("")),
  FRONTEND_PREVIEW_ORIGINS: z.string().optional().or(z.literal("")),
  CORS_ORIGINS: z.string().optional().or(z.literal("")),
  CORS_ORIGIN: z.string().optional().or(z.literal("")),
  ALLOWED_EXTENSION_IDS: z.string().optional().or(z.literal("")),
  AI_PROVIDER_API_KEY: z.string().optional().or(z.literal("")),
  AI_MODEL: z.string().optional().or(z.literal("")),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, "");
}

const configuredOrigins = [
  parsed.data.FRONTEND_URL,
  parsed.data.FRONTEND_PREVIEW_ORIGINS,
  parsed.data.CORS_ORIGINS,
  parsed.data.CORS_ORIGIN,
]
  .filter((value): value is string => Boolean(value && value.trim()))
  .flatMap((value) => value.split(","))
  .map(normalizeOrigin)
  .filter(Boolean);

export const env = {
  ...parsed.data,
  corsOriginsList: Array.from(new Set([...DEFAULT_ALLOWED_ORIGINS, ...configuredOrigins])),
  allowedExtensionIds: (parsed.data.ALLOWED_EXTENSION_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean),
};

