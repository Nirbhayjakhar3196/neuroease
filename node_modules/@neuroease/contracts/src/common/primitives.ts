import { z } from "zod";

export const UuidSchema = z.string().uuid();

export const IsoDateTimeSchema = z.string().datetime({ offset: true }).or(z.string().datetime());

/**
 * Only allow http/https URLs to prevent javascript: or data: injection (TRD 10.4).
 */
export const SafeUrlSchema = z
  .string()
  .url()
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must use http or https protocol" },
  );
