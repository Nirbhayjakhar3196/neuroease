import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env, normalizeOrigin } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { requestIdMiddleware } from "./middleware/requestId.middleware";
import { apiRouter } from "./routes";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(requestIdMiddleware);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalizedOrigin = normalizeOrigin(origin);
        if (env.corsOriginsList.includes(normalizedOrigin)) {
          callback(null, true);
          return;
        }
        if (normalizedOrigin.startsWith("chrome-extension://")) {
          const extId = normalizedOrigin.slice("chrome-extension://".length);
          if (env.allowedExtensionIds.length > 0) {
            if (env.allowedExtensionIds.includes(extId)) {
              callback(null, true);
              return;
            }
          } else if (env.NODE_ENV !== "production") {
            callback(null, true);
            return;
          }
        }
        callback(null, false);
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
      optionsSuccessStatus: 204,
    }),
  );

  app.use(express.json({ limit: "256kb" }));

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

