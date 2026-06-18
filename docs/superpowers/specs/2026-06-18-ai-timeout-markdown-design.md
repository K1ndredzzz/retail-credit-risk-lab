# AI Timeout and Markdown Rendering Design

## Problem

The AI provider request is aborted after a hard-coded 20 seconds. A provider response that finishes just after that boundary is billed and visible in provider logs, while the application reports a timeout. AI analysis strings are also rendered as plain text, and the prompt currently forbids Markdown.

## Design

- Read `AI_TIMEOUT_MS` on the Node server and default to 90,000 ms.
- Accept only finite integer values from 1,000 to 300,000 ms. Invalid values fall back to the default so a deployment typo does not disable AI analysis or create an unbounded request.
- Keep the provider request bounded with `AbortSignal.timeout` and preserve the existing normalized `AI_TIMEOUT` response.
- Keep the structured JSON response contract. Permit lightweight Markdown inside string fields while still requiring raw JSON rather than a Markdown code fence.
- Render model-authored strings with `react-markdown`. Do not enable raw HTML. Keep links disabled so model output cannot introduce navigation or untrusted external destinations.
- Preserve semantic list and recommendation layout; Markdown is limited to inline emphasis, code, paragraphs, and other safe text formatting supported by the renderer.

## Configuration

`AI_TIMEOUT_MS=90000` is documented in `.env.example`, `README.md`, and passed through by Docker Compose. The API key remains runtime-only.

## Tests

- Configuration tests cover the default, a valid override, and invalid or out-of-range values.
- Component tests prove Markdown emphasis is rendered as semantic HTML and raw HTML is escaped/ignored rather than executed.
- Existing provider, route, client, and application tests remain green.
