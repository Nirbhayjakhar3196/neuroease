import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  SUPABASE_ANON_KEY: z.string().optional().or(z.literal("")),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().or(z.literal("")),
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

const rawCorsOrigins = [parsed.data.CORS_ORIGINS, parsed.data.CORS_ORIGIN]
  .filter((value): value is string => Boolean(value && value.trim()))
  .join(",");

export const env = {
  ...parsed.data,
  corsOriginsList: (rawCorsOrigins || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  allowedExtensionIds: (parsed.data.ALLOWED_EXTENSION_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean),
};

