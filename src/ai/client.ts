import type {
  AIAnalysisRequest,
  AIAnalysisResponse,
  AIErrorCode,
  AIErrorResponse,
} from "./types";

type FetchImplementation = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

export class AIClientError extends Error {
  constructor(
    public readonly code: AIErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AIClientError";
  }
}

export async function requestAIAnalysis(
  payload: AIAnalysisRequest,
  fetchImpl: FetchImplementation = fetch,
): Promise<AIAnalysisResponse> {
  let response: Response;
  try {
    response = await fetchImpl("/api/ai/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new AIClientError("AI_UPSTREAM_ERROR", "无法连接 AI 分析服务");
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new AIClientError("AI_INVALID_RESPONSE", "AI 分析服务返回了无效结果");
  }

  if (!response.ok) {
    const error = body as Partial<AIErrorResponse>;
    const code = error.error?.code ?? "AI_UPSTREAM_ERROR";
    const message = error.error?.message ?? "AI 分析暂时不可用";
    throw new AIClientError(code, message);
  }

  return body as AIAnalysisResponse;
}
