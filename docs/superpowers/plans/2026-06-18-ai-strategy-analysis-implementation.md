# AI Strategy Analysis Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a secure OpenAI-compatible strategy analysis service, an embedded Simplified Chinese analysis panel, consistent ten-thousand-yuan formatting, a branded product icon, and a GitHub repository tag.

**Architecture:** A small Express server owns AI credentials and serves both `/api/ai/analyze` and the Vite application. Shared request/response types and a pure portfolio summarizer keep applicant-level records out of AI requests; the React panel manages request, stale, and error states without modifying strategy decisions.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Express, Zod, Vitest, Supertest, lucide-react, SVG/Sharp icon generation.

---

## File Map

- Create `src/ai/types.ts`: shared AI request, response, recommendation, and error types.
- Create `src/ai/buildAnalysisPayload.ts`: reduce simulation data to approved aggregates.
- Create `src/ai/buildAnalysisPayload.test.ts`: prove no applicant records enter the payload.
- Create `src/ai/client.ts`: typed browser request and normalized client errors.
- Create `server/config.ts`: read server-only environment configuration.
- Create `server/ai/prompt.ts`: bounded Chinese system prompt and JSON payload message.
- Create `server/ai/provider.ts`: OpenAI-compatible request, timeout, and structured response validation.
- Create `server/routes/ai.ts`: validate requests and map provider failures to stable API errors.
- Create `server/app.ts`: build the testable Express API application.
- Create `server/index.ts`: host API plus Vite middleware in development or `dist` in production.
- Create `server/ai/provider.test.ts`: provider parsing and error classification tests.
- Create `server/routes/ai.test.ts`: route configuration and mocked upstream tests.
- Create `src/components/AIAnalysisPanel.tsx`: Strategy Lab analysis UI and state machine.
- Modify `src/components/StrategyLab.tsx`: build the payload and insert the full-width panel.
- Modify `src/App.tsx`: branded icon and GitHub repository tag.
- Create `public/retail-risk-lab-icon.svg`: deterministic shield and decision-path brand source.
- Create `scripts/generate-icons.mjs`: render PNG and favicon assets from the SVG.
- Create `src/ui/formatters.test.ts`: currency unit regression tests.
- Modify `src/ui/formatters.ts`: explicit yuan/month and ten-thousand-yuan formatters.
- Modify `src/components/Dashboard.tsx`, `src/components/StrategyLab.tsx`, `src/components/ApplicationReview.tsx`, and `src/components/Charts.tsx`: use explicit currency units.
- Modify `src/styles.css`: analysis panel, repository tag, brand asset, responsive states.
- Modify `index.html`, `package.json`, `tsconfig.node.json`, `.env.example`, and `README.md`: runtime, favicon, environment, and usage configuration.

### Task 1: Explicit Currency Units

**Files:**
- Create: `src/ui/formatters.test.ts`
- Modify: `src/ui/formatters.ts`
- Modify: `src/components/Dashboard.tsx`
- Modify: `src/components/StrategyLab.tsx`
- Modify: `src/components/ApplicationReview.tsx`
- Modify: `src/components/Charts.tsx`

- [ ] **Step 1: Write failing formatter tests**

```ts
import { describe, expect, it } from "vitest";
import { formatCurrencyWan, formatMonthlyIncome } from "./formatters";

describe("currency formatting", () => {
  it("keeps portfolio values in ten-thousand yuan", () => {
    expect(formatCurrencyWan(12_684_000)).toBe("¥1,268.4 万");
    expect(formatCurrencyWan(8_500)).toBe("¥0.85 万");
    expect(formatCurrencyWan(-350_000)).toBe("-¥35.0 万");
  });

  it("keeps monthly income in yuan per month", () => {
    expect(formatMonthlyIncome(8_500)).toBe("¥8,500/月");
  });
});
```

- [ ] **Step 2: Run `npm test -- src/ui/formatters.test.ts` and verify failure because the explicit functions do not exist**

- [ ] **Step 3: Implement the explicit formatters**

```ts
export function formatCurrencyWan(value: number): string {
  const amount = Math.abs(value) / 10_000;
  const digits = amount < 10 ? 2 : 1;
  const formatted = amount.toLocaleString("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${value < 0 ? "-" : ""}¥${formatted} 万`;
}

export function formatMonthlyIncome(value: number): string {
  return `¥${Math.round(value).toLocaleString("zh-CN")}/月`;
}
```

- [ ] **Step 4: Replace all ambiguous `formatCurrency` call sites with the correct explicit formatter and run the full test suite**

- [ ] **Step 5: Commit with `git commit -m "fix: standardize Chinese currency units"`**

### Task 2: Shared AI Contract and Safe Portfolio Summary

**Files:**
- Create: `src/ai/types.ts`
- Create: `src/ai/buildAnalysisPayload.ts`
- Create: `src/ai/buildAnalysisPayload.test.ts`

- [ ] **Step 1: Write a failing payload safety test**

```ts
const payload = buildAnalysisPayload(simulation, comparison);
expect(JSON.stringify(payload)).not.toContain("APP-");
expect(payload.channelPerformance.length).toBeGreaterThan(0);
expect(payload.topReasonCodes.length).toBeLessThanOrEqual(6);
```

- [ ] **Step 2: Run `npm test -- src/ai/buildAnalysisPayload.test.ts` and verify the missing module failure**

- [ ] **Step 3: Define `AIAnalysisRequest`, `AIAnalysis`, `AIAnalysisResponse`, and `AIErrorResponse` with only aggregate fields**

- [ ] **Step 4: Implement `buildAnalysisPayload(simulation, comparison)` using strategy, metrics, risk grades, six reason codes, and channel performance; do not spread or serialize `simulation.applicants`**

- [ ] **Step 5: Run the payload test and commit with `git commit -m "feat: add safe AI analysis contract"`**

### Task 3: Server-Side OpenAI-Compatible Analysis Route

**Files:**
- Create: `server/config.ts`
- Create: `server/ai/prompt.ts`
- Create: `server/ai/provider.ts`
- Create: `server/ai/provider.test.ts`
- Create: `server/routes/ai.ts`
- Create: `server/routes/ai.test.ts`
- Create: `server/app.ts`
- Create: `server/index.ts`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `tsconfig.node.json`
- Create: `.env.example`

- [ ] **Step 1: Install Express, Zod, tsx, Supertest, Node/Express/Supertest types, and Sharp**

Run: `npm install express zod tsx && npm install --save-dev @types/express @types/node supertest @types/supertest sharp`

- [ ] **Step 2: Write provider tests for valid JSON, malformed model output, provider authentication failure, rate limiting, and timeout**

- [ ] **Step 3: Write route tests asserting `503 AI_NOT_CONFIGURED`, `200` structured analysis, and normalized upstream errors**

- [ ] **Step 4: Run `npm test -- server` and verify missing implementation failures**

- [ ] **Step 5: Implement configuration and the bounded prompt**

The system prompt must require Simplified Chinese, supplied-metric evidence, at most three recommendations, JSON-only output, and no applicant decisions or invented precision.

- [ ] **Step 6: Implement the provider client**

```ts
const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
  method: "POST",
  signal: AbortSignal.timeout(timeoutMs),
  headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
  body: JSON.stringify({ model, temperature: 0.2, messages }),
});
```

Parse `choices[0].message.content`, validate it with Zod, and never include the upstream body or credential in thrown public errors.

- [ ] **Step 7: Implement the Express route and single development/production entry point**

- [ ] **Step 8: Add the explicit `.env.example` contract**

```dotenv
AI_BASE_URL=https://api.example.com/v1
AI_API_KEY=replace-with-server-key
AI_MODEL=replace-with-model-id
PORT=5180
```

- [ ] **Step 9: Run server tests and `npm run build`; commit with `git commit -m "feat: add secure AI analysis service"`**

### Task 4: Strategy Lab AI Analysis Panel

**Files:**
- Create: `src/ai/client.ts`
- Create: `src/components/AIAnalysisPanel.tsx`
- Modify: `src/components/StrategyLab.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Implement a typed client that posts to `/api/ai/analyze` and maps stable error codes to Simplified Chinese messages**

- [ ] **Step 2: Implement the panel states `idle`, `loading`, `success`, `stale`, `not-configured`, and `error`**

The panel accepts `payload` and `strategyFingerprint`. It stores the fingerprint used for the last successful response; a mismatch marks the result stale without deleting it.

- [ ] **Step 3: Render execution summary, key risks, tradeoffs, up to three recommendations, generation metadata, and the fixed synthetic-data disclaimer as text only**

- [ ] **Step 4: Insert the full-width panel below Strategy Lab metrics and above `.strategy-lab__grid`**

- [ ] **Step 5: Add responsive styles with stable button dimensions, wrapped metadata, and one-column mobile content**

- [ ] **Step 6: Run tests and build; commit with `git commit -m "feat: embed AI strategy analysis panel"`**

### Task 5: Product Icon and Repository Tag

**Files:**
- Create: `public/retail-risk-lab-icon.svg`
- Create: `scripts/generate-icons.mjs`
- Generate: `public/retail-risk-lab-icon-512.png`
- Generate: `public/favicon-64.png`
- Modify: `index.html`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Create the selected navy shield, blue branch, and green/amber/red decision-node SVG without text**

- [ ] **Step 2: Add a Sharp script that renders the SVG to 512-pixel and 64-pixel PNG assets, then run `npm run generate:icons`**

- [ ] **Step 3: Replace the generic sidebar shield with the branded image and set the favicon link in `index.html`**

- [ ] **Step 4: Add a topbar link using Lucide `Github`, exact label `K1ndredzzz/retail-credit-risk-lab`, `target="_blank"`, and `rel="noreferrer"`**

- [ ] **Step 5: Verify keyboard focus, hover state, compact wrapping, and fixed icon dimensions; commit with `git commit -m "feat: add product identity and repository link"`**

### Task 6: Documentation and End-to-End Verification

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Document environment setup, `npm run dev`, `npm run build`, `npm start`, AI data boundaries, and the analysis disclaimer**

- [ ] **Step 2: Run `npm test` and expect all Vitest files to pass**

- [ ] **Step 3: Run `npm run build` and expect successful TypeScript and Vite production output**

- [ ] **Step 4: Run `npm audit` and address any production vulnerability introduced by new packages**

- [ ] **Step 5: Start the application with no AI environment variables and verify the non-blocking `服务未配置` state**

- [ ] **Step 6: Use a local mocked OpenAI-compatible endpoint to verify loading, success, stale, malformed-response, and retry states without requiring a real API key**

- [ ] **Step 7: Verify desktop and mobile screenshots, no horizontal document overflow, no console errors, no `百万` text, icon visibility, and the GitHub href**

- [ ] **Step 8: Run `git diff --check`, review the final diff, and commit with `git commit -m "docs: document AI analysis setup"`**
