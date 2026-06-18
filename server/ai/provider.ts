import type { AIAnalysis, AIAnalysisRequest, AIErrorCode } from "../../src/ai/types";
import type { AIConfig } from "../config";
import { buildProviderMessages } from "./prompt";
import { analysisSchema, providerResponseSchema } from "./schema";

export type FetchImplementation = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

export class AIProviderError extends Error {
  constructor(
    public readonly code: AIErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AIProviderError";
  }
}

export async function analyzeWithProvider(
  request: AIAnalysisRequest,
  config: AIConfig,
  fetchImpl: FetchImplementation = fetch,
): Promise<AIAnalysis> {
  const endpoint = `${config.baseUrl.replace(/\/$/, "")}/chat/completions`;

  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: "POST",
      signal: AbortSignal.timeout(config.timeoutMs),
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.2,
        messages: buildProviderMessages(request),
      }),
    });
  } catch (error) {
    if (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name)) {
      throw new AIProviderError("AI_TIMEOUT", "AI 服务响应超时");
    }
    throw new AIProviderError("AI_UPSTREAM_ERROR", "AI 服务暂时不可用");
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AIProviderError("AI_AUTH", "AI 服务认证失败");
    }
    if (response.status === 429) {
      throw new AIProviderError("AI_RATE_LIMIT", "AI 服务请求过于频繁");
    }
    throw new AIProviderError("AI_UPSTREAM_ERROR", "AI 服务暂时不可用");
  }

  try {
    const providerPayload = providerResponseSchema.parse(await response.json());
    const parsedContent: unknown = JSON.parse(providerPayload.choices[0].message.content);
    return analysisSchema.parse(parsedContent);
  } catch {
    throw new AIProviderError("AI_INVALID_RESPONSE", "AI 服务返回了无法解析的结果");
  }
}
