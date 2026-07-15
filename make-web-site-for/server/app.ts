import express from "express";

import { serverConfig } from "./config.js";
import { errorHandler } from "./middleware/error.js";
import { analyticsRouter } from "./routes/analytics.js";
import { healthRouter } from "./routes/health.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");

  app.use(express.json({ limit: "10mb" }));
  app.use("/api/health", healthRouter);
  app.use("/api/analytics", analyticsRouter);
  app.use("/api", (_request, response) => {
    response.status(404).json({
      error: "API route not found.",
    });
  });

  if (serverConfig.isProduction) {
    app.use(express.static(serverConfig.clientDistDir));
    app.get(/.*/, (_request, response) => {
      response.sendFile(serverConfig.indexHtmlPath);
    });
  } else {
    app.use((_request, response) => {
      response.status(404).json({
        error: "The API server is running. Open the Vite preview URL for the app.",
      });
    });
  }

  app.use(errorHandler);

  return app;
}
