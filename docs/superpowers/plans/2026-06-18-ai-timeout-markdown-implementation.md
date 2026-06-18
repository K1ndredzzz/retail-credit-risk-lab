# AI Timeout and Markdown Rendering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prevent normal 20-second AI responses from being aborted and safely render lightweight Markdown inside structured AI analysis fields.

**Architecture:** Keep the existing OpenAI-compatible provider and structured JSON contract. Move timeout policy into validated server environment configuration, and isolate model-authored text rendering in a small `MarkdownText` component that never enables raw HTML or external navigation.

**Tech Stack:** TypeScript, Node.js, Express, React 19, react-markdown, Vitest, Testing Library, Docker Compose

---

### Task 1: Configurable Provider Timeout

**Files:**
- Create: `server/config.test.ts`
- Modify: `server/config.ts`

- [ ] **Step 1: Write failing configuration tests**

Cover a 90,000 ms default, a valid `AI_TIMEOUT_MS` override, and fallback for non-numeric, sub-second, and over-five-minute values. Use a complete configured environment so `readAIConfig` returns a value.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- server/config.test.ts`

Expected: FAIL because the current timeout is always 20,000 ms.

- [ ] **Step 3: Implement bounded parsing**

Add constants for the 90,000 ms default and 1,000-300,000 ms range. Parse `AI_TIMEOUT_MS` only when it is a finite integer in range; otherwise return the default.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- server/config.test.ts`

Expected: all configuration tests pass.

### Task 2: Safe Markdown Renderer

**Files:**
- Create: `src/components/MarkdownText.tsx`
- Create: `src/components/MarkdownText.test.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Install the renderer dependency**

Run: `npm install react-markdown`

Expected: `react-markdown` is recorded as a production dependency.

- [ ] **Step 2: Write failing renderer tests**

Assert that `**重点**` produces a semantic `<strong>` element, while raw `<img onerror=...>` does not produce an image element. Assert that Markdown links preserve their visible label but do not produce an anchor.

- [ ] **Step 3: Run the focused test and verify RED**

Run: `npm test -- src/components/MarkdownText.test.tsx`

Expected: FAIL because `MarkdownText` does not exist.

- [ ] **Step 4: Implement the renderer**

Wrap `ReactMarkdown` in `MarkdownText`. Set `skipHtml`, disallow `a` and `img`, and unwrap disallowed elements so safe visible text remains. Accept `children` and an optional `className` only.

- [ ] **Step 5: Run the focused test and verify GREEN**

Run: `npm test -- src/components/MarkdownText.test.tsx`

Expected: all renderer tests pass.

### Task 3: Analysis Panel Integration

**Files:**
- Modify: `src/components/AIAnalysisPanel.test.tsx`
- Modify: `src/components/AIAnalysisPanel.tsx`
- Modify: `src/styles.css`
- Modify: `server/ai/prompt.ts`

- [ ] **Step 1: Write a failing panel integration test**

Change the fixture summary to include `**风险收益**` and assert the generated result contains a `<strong>` element with that text.

- [ ] **Step 2: Run the panel test and verify RED**

Run: `npm test -- src/components/AIAnalysisPanel.test.tsx`

Expected: FAIL because analysis strings are rendered as plain text.

- [ ] **Step 3: Render every model-authored field through MarkdownText**

Use `MarkdownText` for summary, list entries, recommendation title/rationale/direction, and disclaimer. Keep headings, generated time, model name, and empty states as application-owned plain text. Add compact Markdown spacing and inline footer/title styles without changing the panel layout.

- [ ] **Step 4: Permit Markdown inside JSON strings**

Keep the system prompt requirement for valid JSON without code fences. Replace the blanket Markdown prohibition with an explicit allowance for lightweight Markdown inside string values, excluding links, images, raw HTML, and headings.

- [ ] **Step 5: Run component and provider tests**

Run: `npm test -- src/components/AIAnalysisPanel.test.tsx src/components/MarkdownText.test.tsx server/ai/provider.test.ts`

Expected: all focused tests pass.

### Task 4: Deployment Configuration and Documentation

**Files:**
- Modify: `.env.example`
- Modify: `docker-compose.yml`
- Modify: `README.md`

- [ ] **Step 1: Expose the runtime setting**

Add `AI_TIMEOUT_MS=90000` to `.env.example` and pass `${AI_TIMEOUT_MS:-90000}` through Docker Compose.

- [ ] **Step 2: Document behavior**

Add the variable to both AI configuration examples and state that it defaults to 90 seconds with a valid range of 1-300 seconds. Mention safe lightweight Markdown rendering in the AI module description.

- [ ] **Step 3: Validate Compose configuration**

Run: `docker compose config --quiet`

Expected: exit code 0 without printing resolved secrets.

### Task 5: Full Verification

**Files:**
- Verify all modified files

- [ ] **Step 1: Run all tests**

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 2: Build the production application**

Run: `npm run build`

Expected: TypeScript and Vite build complete successfully.

- [ ] **Step 3: Check dependency security**

Run: `npm audit`

Expected: no known vulnerabilities.

- [ ] **Step 4: Verify the page in the running application**

Start or rebuild the local app, generate an analysis, and confirm no timeout occurs before the configured boundary and Markdown emphasis renders without links, images, or raw HTML.
