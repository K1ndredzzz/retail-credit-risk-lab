import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import type { AIAnalysisRequest } from "../../src/ai/types";
import { createApiApp } from "../app";

const validRequest: AIAnalysisRequest = {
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
    approvalRateDelta: 0,
    badRateDelta: 0,
    expectedLossDelta: 0,
    expectedProfitDelta: 0,
    exposureDelta: 0,
    manualReviewRateDelta: 0,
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
  riskGrades: [],
  topReasonCodes: [],
  channelPerformance: [],
};

const analysis = {
  summary: "组合风险收益总体稳定。",
  keyRisks: ["坏账率略有上升。"],
  tradeoffs: ["利润增加伴随风险暴露扩大。"],
  recommendations: [],
  disclaimer: "仅用于模拟分析，不构成真实授信建议。",
};

describe("POST /api/ai/analyze", () => {
  it("returns a clear status when server configuration is missing", async () => {
    const response = await request(createApiApp({ config: null })).post("/api/ai/analyze").send(validRequest);

    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe("AI_NOT_CONFIGURED");
  });

  it("rejects an invalid aggregate payload", async () => {
    const response = await request(createApiApp({ config: null })).post("/api/ai/analyze").send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("AI_INVALID_REQUEST");
  });

  it("returns structured provider analysis", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({ choices: [{ message: { content: JSON.stringify(analysis) } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    const app = createApiApp({
      config: {
        baseUrl: "https://provider.example/v1",
        apiKey: "secret",
        model: "risk-model",
        timeoutMs: 5000,
      },
      fetchImpl,
      now: () => new Date("2026-06-18T02:00:00.000Z"),
    });

    const response = await request(app).post("/api/ai/analyze").send(validRequest);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      analysis,
      generatedAt: "2026-06-18T02:00:00.000Z",
      model: "risk-model",
    });
  });
});
