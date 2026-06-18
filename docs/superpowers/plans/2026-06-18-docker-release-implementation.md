# Docker Release Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish a tested single-container release that starts with `docker compose up -d`, then publish source to GitHub and image tags `1.0.0` and `latest` to Docker Hub.

**Architecture:** Express continues to serve the built React application and API from one Node 22 Alpine image. Compose pins the immutable Docker Hub tag, injects optional AI settings only at runtime, and checks a dedicated health endpoint.

**Tech Stack:** Node.js 22 Alpine, Express 5, React/Vite, Docker Engine 29, Docker Compose 5, Docker Hub, GitHub.

---

### Task 1: Health Endpoint and Container Bind Host

**Files:**
- Create: `server/app.test.ts`
- Modify: `server/app.ts`
- Modify: `server/index.ts`

- [ ] **Step 1: Write the failing health-route test**

```ts
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApiApp } from "./app";

describe("GET /api/health", () => {
  it("reports service health without AI configuration", async () => {
    const response = await request(createApiApp({ config: null })).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      service: "retail-credit-risk-lab",
    });
  });
});
```

- [ ] **Step 2: Run `npm test -- server/app.test.ts` and verify a 404 failure**

- [ ] **Step 3: Add the exact JSON health route before AI routes**

```ts
app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", service: "retail-credit-risk-lab" });
});
```

- [ ] **Step 4: Read `HOST` in `server/index.ts`, default to `127.0.0.1`, and pass it to `app.listen`**

- [ ] **Step 5: Run the full tests and build, then commit `feat: add container health endpoint`**

### Task 2: Container and Compose Definitions

**Files:**
- Create: `Dockerfile`
- Create: `.dockerignore`
- Create: `docker-compose.yml`
- Modify: `.env.example`

- [ ] **Step 1: Add the two-stage Node 22 Alpine Dockerfile**

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm test && npm run generate:icons && npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=5280
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/tsconfig.json /app/tsconfig.node.json ./
EXPOSE 5280
USER node
CMD ["npm", "start"]
```

- [ ] **Step 2: Add `.dockerignore` excluding `.git`, `.env*`, `node_modules`, `dist`, coverage, QA output, internal profile material, and local logs while retaining test files for the build stage**

- [ ] **Step 3: Add the one-service Compose definition**

```yaml
services:
  app:
    image: fuzhouxing/retail-credit-risk-lab:1.0.0
    restart: unless-stopped
    ports:
      - "${APP_PORT:-5280}:5280"
    environment:
      NODE_ENV: production
      HOST: 0.0.0.0
      PORT: 5280
      AI_BASE_URL: "${AI_BASE_URL:-}"
      AI_API_KEY: "${AI_API_KEY:-}"
      AI_MODEL: "${AI_MODEL:-}"
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:5280/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 3s
      retries: 5
      start_period: 10s
```

- [ ] **Step 4: Add `APP_PORT=5280` to `.env.example` and run `docker compose config`**

- [ ] **Step 5: Commit `feat: add single-container deployment`**

### Task 3: Local Image and Compose Verification

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Build `fuzhouxing/retail-credit-risk-lab:1.0.0` and tag the resulting image as `latest`**

- [ ] **Step 2: Stop the local Node listener on port 5280 and run `docker compose up -d`**

- [ ] **Step 3: Wait until Compose reports `healthy`, then verify `/`, `/api/health`, and the container logs**

- [ ] **Step 4: Document Compose deployment, image tags, environment variables, health checks, upgrades, and shutdown in `README.md`**

- [ ] **Step 5: Run tests, build, audit, Docker image inspection, and `git diff --check`; commit `docs: add Docker deployment guide`**

### Task 4: Merge and Publish

**Files:** None

- [ ] **Step 1: Merge `codex/docker-release` into local `main` and rerun tests**

- [ ] **Step 2: Push `main` to `origin` and verify GitHub reports the merge commit**

- [ ] **Step 3: Push Docker tags `1.0.0` and `latest` to Docker Hub**

- [ ] **Step 4: Stop Compose, remove the local immutable image tag, pull `1.0.0` from Docker Hub, and run `docker compose up -d` again**

- [ ] **Step 5: Verify the pulled image digest, healthy Compose status, home page, and health endpoint; leave the Compose deployment running**
