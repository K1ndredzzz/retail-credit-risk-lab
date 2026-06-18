# AI Strategy Analysis and Interface Polish Design

## Scope

This iteration adds four related improvements to the Retail Credit Risk Strategy Lab:

1. A server-backed AI analysis panel embedded in Strategy Lab.
2. Consistent Simplified Chinese currency units.
3. A distinct product icon based on a shield and decision path.
4. A visible link to `K1ndredzzz/retail-credit-risk-lab` in the application header.

The deterministic rules, scorecard, decision, and limit engines remain the source of truth. AI output is explanatory only and never changes strategy parameters or applicant decisions.

## AI Placement and User Flow

The AI analysis panel appears as a full-width band directly below the four Strategy Lab metric cards and above the strategy controls and sensitivity charts.

The workflow is:

1. The user chooses a strategy template or changes parameters.
2. The deterministic simulator recalculates the portfolio immediately.
3. The user clicks `生成 AI 分析`.
4. The client sends a bounded portfolio summary to the server.
5. The panel renders a structured Chinese analysis.
6. If parameters change afterward, the prior result remains visible but is marked `数据已变化`, with a clear action to regenerate it.

No applicant-level records are sent to the AI service. The request contains only strategy parameters, aggregate portfolio metrics, baseline deltas, risk-grade distribution, top reason codes, and channel-level performance.

## Server Architecture

Add a lightweight Node server that owns the AI credentials and exposes `POST /api/ai/analyze`. The same server hosts the Vite development middleware during development and the built static application in production. This keeps local and deployed routing consistent while ensuring the API key never reaches browser code.

Environment variables:

- `AI_BASE_URL`: base URL for an OpenAI-compatible provider.
- `AI_API_KEY`: server-only provider credential.
- `AI_MODEL`: model identifier sent to the provider.
- `PORT`: optional application port, defaulting to `5280`.

The server calls `${AI_BASE_URL}/chat/completions`. URL joining must avoid duplicate slashes and must support providers whose configured base URL already ends in `/v1`.

The upstream request uses a concise system prompt, a JSON user payload, low temperature, and a bounded output length. The server enforces a request timeout and returns normalized error responses without exposing credentials or raw upstream response bodies.

## API Contract

The client request contains:

```json
{
  "strategy": {},
  "baselineComparison": {},
  "metrics": {},
  "riskGrades": [],
  "topReasonCodes": [],
  "channelPerformance": []
}
```

The successful response contains:

```json
{
  "analysis": {
    "summary": "string",
    "keyRisks": ["string"],
    "tradeoffs": ["string"],
    "recommendations": [
      {
        "title": "string",
        "rationale": "string",
        "expectedDirection": "string"
      }
    ],
    "disclaimer": "string"
  },
  "generatedAt": "ISO-8601 timestamp",
  "model": "string"
}
```

The server validates both the client request and model output. Recommendations are limited to three. If the model returns invalid structured content, the server reports a recoverable analysis error rather than rendering partial or untrusted markup.

## Analysis Content

The AI response is rendered in five blocks:

- `执行摘要`: a short assessment of the current risk-return position.
- `关键风险`: material risk concentrations supported by supplied metrics.
- `收益权衡`: effects on approval rate, bad rate, expected loss, profit, and exposure.
- `参数建议`: up to three changes, each with rationale and expected direction.
- `免责声明`: AI output is for synthetic simulation and is not real credit advice.

The prompt explicitly prohibits unsupported precision, invented metrics, applicant-level judgments, and claims that a recommendation guarantees a result.

## States and Errors

The panel supports these states:

- `idle`: explains what the analysis covers and shows the generate action.
- `loading`: disables duplicate requests and shows progress.
- `success`: shows the structured result and generation metadata.
- `stale`: retains the result after strategy changes and prompts regeneration.
- `not-configured`: explains that the server environment variables are missing.
- `error`: shows a concise normalized message and retry action.

Timeout, malformed response, provider authentication failure, rate limiting, and generic upstream failure receive distinct server error codes. User-facing text remains in Simplified Chinese.

## Currency Formatting

Automatic switching between `万` and `百万` is removed.

- Credit limits, requested amounts, existing debt, expected revenue, expected loss, expected profit, and portfolio exposure use `万元` consistently, for example `¥1,268.4 万`.
- Monthly income uses yuan per month, for example `¥8,500/月`.
- Dedicated formatter functions make the unit explicit at each call site.
- Delta formatting uses the same unit as its parent metric.

This avoids mixed scales while keeping monthly income natural for Chinese users.

## Product Icon

The selected direction is `盾牌决策路径`:

- A dark navy square background matches the existing workbench.
- A white shield communicates risk control.
- A branching blue path communicates strategy decisions.
- Green, amber, and red nodes communicate approval, review, and rejection outcomes.
- The icon contains no text, robot, or generic AI sparkle motif.

Deliver a high-resolution PNG application icon and favicon assets. Replace the sidebar's generic shield icon with the branded asset while preserving a stable 38-pixel container.

## Repository Link

Add a compact GitHub repository tag to the topbar status area:

- Label: `K1ndredzzz/retail-credit-risk-lab`.
- URL: `https://github.com/K1ndredzzz/retail-credit-risk-lab`.
- Use the GitHub icon from `lucide-react`.
- Open in a new tab with `rel="noreferrer"`.
- On narrow screens, allow the status area to wrap without horizontal overflow.

## Testing and Verification

Automated coverage includes:

- Currency formatter tests for yuan, ten-thousand-yuan, negatives, and deltas.
- AI payload summarization tests to prove applicant-level data is excluded.
- AI prompt and response validation tests.
- Server route tests with mocked provider success, missing configuration, timeout, and malformed output.
- Existing simulator regression tests.

Verification includes a production build and browser checks at desktop and mobile widths for:

- AI idle, loading, success, stale, not-configured, and error states.
- Currency consistency and removal of `百万`.
- Product icon visibility at sidebar and favicon sizes.
- Repository link target and wrapping behavior.
- No console errors, content overlap, or horizontal document overflow.

## Out of Scope

- AI-driven automatic parameter changes.
- AI participation in individual application decisions.
- Sending applicant-level records to an external model.
- Conversation history or a general-purpose chat assistant.
- Persisting AI reports across browser sessions.
