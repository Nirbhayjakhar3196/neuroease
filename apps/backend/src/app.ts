import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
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
        if (env.corsOriginsList.includes(origin)) {
          callback(null, true);
          return;
        }
        if (origin.startsWith("chrome-extension://")) {
          const extId = origin.slice("chrome-extension://".length);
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
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: "256kb" }));

  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

