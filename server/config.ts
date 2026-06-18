export interface AIConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutMs: number;
}

const DEFAULT_AI_TIMEOUT_MS = 90_000;
const MIN_AI_TIMEOUT_MS = 1_000;
const MAX_AI_TIMEOUT_MS = 300_000;

export function readAIConfig(
  environment: NodeJS.ProcessEnv = process.env,
): AIConfig | null {
  const baseUrl = environment.AI_BASE_URL?.trim();
  const apiKey = environment.AI_API_KEY?.trim();
  const model = environment.AI_MODEL?.trim();

  if (!baseUrl || !apiKey || !model) return null;

  return {
    baseUrl,
    apiKey,
    model,
    timeoutMs: readTimeoutMs(environment.AI_TIMEOUT_MS),
  };
}

function readTimeoutMs(value: string | undefined): number {
  if (!value?.trim()) return DEFAULT_AI_TIMEOUT_MS;

  const timeoutMs = Number(value);
  if (
    !Number.isInteger(timeoutMs) ||
    timeoutMs < MIN_AI_TIMEOUT_MS ||
    timeoutMs > MAX_AI_TIMEOUT_MS
  ) {
    return DEFAULT_AI_TIMEOUT_MS;
  }

  return timeoutMs;
}
