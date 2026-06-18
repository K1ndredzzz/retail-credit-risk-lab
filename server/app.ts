import express from "express";
import type { AIConfig } from "./config";
import type { FetchImplementation } from "./ai/provider";
import { createAIRouter } from "./routes/ai";

interface ApiAppOptions {
  config: AIConfig | null;
  fetchImpl?: FetchImplementation;
  now?: () => Date;
}

export function createApiApp(options: ApiAppOptions) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));
  app.use("/api/ai", createAIRouter(options));
  return app;
}
