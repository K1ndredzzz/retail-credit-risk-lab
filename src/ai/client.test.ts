import { describe, expect, it, vi } from "vitest";
import type { AIAnalysisRequest, AIAnalysisResponse } from "./types";
import { AIClientError, requestAIAnalysis } from "./client";

const payload = {
  strategy: {},
  baselineComparison: {},
  metrics: {},
  riskGrades: [],
  topReasonCodes: [],
  channelPerformance: [],
} as unknown as AIAnalysisRequest;

const responseBody: AIAnalysisResponse = {
  analysis: {
    summary: "当前策略风险收益总体稳定。",
    keyRisks: ["第三方渠道风险偏高。"],
    tradeoffs: ["利润提升伴随风险暴露增加。"],
    recommendations: [],
    disclaimer: "仅用于模拟分析。",
  },
  generatedAt: "2026-06-18T02:00:00.000Z",
  model: "risk-model",
};

describe("requestAIAnalysis", () => {
  it("returns a structured analysis response", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify(responseBody), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(requestAIAnalysis(payload, fetchImpl)).resolves.toEqual(responseBody);
    expect(fetchImpl).toHaveBeenCalledWith(
      "/api/ai/analyze",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("preserves the stable server error code", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          error: { code: "AI_NOT_CONFIGURED", message: "服务端尚未配置 AI 服务" },
        }),
        { status: 503, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(requestAIAnalysis(payload, fetchImpl)).rejects.toEqual(
      new AIClientError("AI_NOT_CONFIGURED", "服务端尚未配置 AI 服务"),
    );
  });
});
