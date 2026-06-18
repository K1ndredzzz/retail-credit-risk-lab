import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createServer as createViteServer } from "vite";
import { createApiApp } from "./app";
import { readAIConfig } from "./config";

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isProduction =
  process.argv.includes("--production") || process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 5280;
const host = process.env.HOST?.trim() || "127.0.0.1";
const app = createApiApp({ config: readAIConfig() });

if (isProduction) {
  const distDirectory = path.join(rootDirectory, "dist");
  app.use(express.static(distDirectory));
  app.use((request, response, next) => {
    if (request.method !== "GET" || request.path.startsWith("/api/")) return next();
    return response.sendFile(path.join(distDirectory, "index.html"));
  });
} else {
  const vite = await createViteServer({
    root: rootDirectory,
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
}

app.listen(port, host, (error?: Error) => {
  if (error) {
    console.error(`无法启动服务：${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Retail Credit Risk Lab: http://${host}:${port}`);
});
