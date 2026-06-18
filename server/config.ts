export interface AIConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  timeoutMs: number;
}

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
    timeoutMs: 20_000,
  };
}
