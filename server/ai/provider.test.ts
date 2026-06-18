import { describe, expect, it, vi } from "vitest";
import type { AIAnalysisRequest } from "../../src/ai/types";
import { AIProviderError, analyzeWithProvider } from "./provider";

const request: AIAnalysisRequest = {
  strategy: {
    minAge: 22,
    maxAge: 60,
    minApprovalScore: 650,
    maxDti: 0.45,
    maxOverdueCount: 2,
    maxOverdueDays12m: 30,
    maxCreditInquiryCount: 8,
    minMonthlyIncome: 3500,
    reviewScoreLowerBound: 580,
    reviewScoreUpperBound: 650,
    limitMultiplier: 1.2,
    riskBasedInterestRate: 0.15,
    lgd: 0.55,
  },
  baselineComparison: {
    approvalRateDelta: 0.02,
    badRateDelta: 0.003,
    expectedLossDelta: 12000,
    expectedProfitDelta: 45000,
    exposureDelta: 300000,
    manualReviewRateDelta: -0.01,
  },
  metrics: {
    totalApplicants: 1000,
    approvalRate: 0.62,
    badRate: 0.038,
    expectedLoss: 220000,
    expectedProfit: 860000,
    exposure: 12680000,
    manualReviewRate: 0.12,
  },
  riskGrades: [{ label: "A", count: 240, share: 0.24 }],
  topReasonCodes: [{ label: "R003", count: 90, share: 0.09 }],
  channelPerformance: [
    {
      segment: "Third-party Lead",
      applicants: 180,
      approvalRate: 0.44,
      badRate: 0.068,
      exposure: 1900000,
      expectedProfit: 110000,
    },
  ],
};

const config = {
  baseUrl: "https://provider.example/v1/",
  apiKey: "server-secret",
  model: "risk-analyst",
  timeoutMs: 5000,
};

const analysis = {
  summary: "当前策略的收益提升伴随风险上升。",
  keyRisks: ["第三方渠道坏账率偏高。"],
  tradeoffs: ["通过率提升，同时预期损失增加。"],
  recommendations: [
    {
      title: "收紧第三方渠道",
      rationale: "该渠道坏账率高于组合水平。",
      expectedDirection: "预计降低坏账率并减少部分通过量。",
    },
  ],
  disclaimer: "仅用于模拟分析，不构成真实授信建议。",
};

describe("analyzeWithProvider", () => {
  it("returns validated structured analysis", async () => {
    const fetchImpl = vi.fn(
      async (_input: string | URL | Request, _init?: RequestInit) =>
        new Response(
          JSON.stringify({ choices: [{ message: { content: JSON.stringify(analysis) } }] }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    );

    const result = await analyzeWithProvider(request, config, fetchImpl);

    expect(result).toEqual(analysis);
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://provider.example/v1/chat/completions",
      expect.objectContaining({ method: "POST" }),
    );
    const authorization = (fetchImpl.mock.calls[0][1]?.headers as Record<string, string>)[
      "Authorization"
    ];
    expect(authorization).toBe("Bearer server-secret");
  });

  it("rejects malformed model output", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: "not-json" } }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(analyzeWithProvider(request, config, fetchImpl)).rejects.toMatchObject({
      code: "AI_INVALID_RESPONSE",
    });
  });

  it.each([
    [401, "AI_AUTH"],
    [429, "AI_RATE_LIMIT"],
    [500, "AI_UPSTREAM_ERROR"],
  ] as const)("maps provider status %s to %s", async (status, code) => {
    const fetchImpl = vi.fn(async () => new Response("upstream detail", { status }));

    await expect(analyzeWithProvider(request, config, fetchImpl)).rejects.toMatchObject({ code });
  });

  it("maps aborted requests to a timeout without leaking provider detail", async () => {
    const timeout = new Error("provider secret detail");
    timeout.name = "TimeoutError";
    const fetchImpl = vi.fn(async () => {
      throw timeout;
    });

    await expect(analyzeWithProvider(request, config, fetchImpl)).rejects.toEqual(
      new AIProviderError("AI_TIMEOUT", "AI 服务响应超时"),
    );
  });
});
