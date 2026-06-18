import { Router } from "express";
import type { AIErrorCode, AIErrorResponse } from "../../src/ai/types";
import type { AIConfig } from "../config";
import {
  AIProviderError,
  analyzeWithProvider,
  type FetchImplementation,
} from "../ai/provider";
import { analysisRequestSchema } from "../ai/schema";

interface AIRouterOptions {
  config: AIConfig | null;
  fetchImpl?: FetchImplementation;
  now?: () => Date;
}

const errorStatus: Record<AIErrorCode, number> = {
  AI_NOT_CONFIGURED: 503,
  AI_INVALID_REQUEST: 400,
  AI_TIMEOUT: 504,
  AI_AUTH: 502,
  AI_RATE_LIMIT: 429,
  AI_INVALID_RESPONSE: 502,
  AI_UPSTREAM_ERROR: 502,
};

export function createAIRouter({
  config,
  fetchImpl,
  now = () => new Date(),
}: AIRouterOptions) {
  const router = Router();

  router.post("/analyze", async (request, response) => {
    const parsedRequest = analysisRequestSchema.safeParse(request.body);
    if (!parsedRequest.success) {
      return sendError(response, "AI_INVALID_REQUEST", "分析请求格式不正确");
    }

    if (!config) {
      return sendError(response, "AI_NOT_CONFIGURED", "服务端尚未配置 AI 服务");
    }

    try {
      const analysis = await analyzeWithProvider(parsedRequest.data, config, fetchImpl);
      return response.json({
        analysis,
        generatedAt: now().toISOString(),
        model: config.model,
      });
    } catch (error) {
      if (error instanceof AIProviderError) {
        return sendError(response, error.code, error.message);
      }
      return sendError(response, "AI_UPSTREAM_ERROR", "AI 服务暂时不可用");
    }
  });

  return router;
}

function sendError(
  response: import("express").Response,
  code: AIErrorCode,
  message: string,
) {
  const body: AIErrorResponse = { error: { code, message } };
  return response.status(errorStatus[code]).json(body);
}
