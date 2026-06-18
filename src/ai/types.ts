import type { StrategyConfig } from "../domain/types";

export interface AIAnalysisRequest {
  strategy: StrategyConfig;
  baselineComparison: {
    approvalRateDelta: number;
    badRateDelta: number;
    expectedLossDelta: number;
    expectedProfitDelta: number;
    exposureDelta: number;
    manualReviewRateDelta: number;
  };
  metrics: {
    totalApplicants: number;
    approvalRate: number;
    badRate: number;
    expectedLoss: number;
    expectedProfit: number;
    exposure: number;
    manualReviewRate: number;
  };
  riskGrades: Array<{
    label: string;
    count: number;
    share: number;
  }>;
  topReasonCodes: Array<{
    label: string;
    count: number;
    share: number;
  }>;
  channelPerformance: Array<{
    segment: string;
    applicants: number;
    approvalRate: number;
    badRate: number;
    exposure: number;
    expectedProfit: number;
  }>;
}

export interface AIRecommendation {
  title: string;
  rationale: string;
  expectedDirection: string;
}

export interface AIAnalysis {
  summary: string;
  keyRisks: string[];
  tradeoffs: string[];
  recommendations: AIRecommendation[];
  disclaimer: string;
}

export interface AIAnalysisResponse {
  analysis: AIAnalysis;
  generatedAt: string;
  model: string;
}

export type AIErrorCode =
  | "AI_NOT_CONFIGURED"
  | "AI_INVALID_REQUEST"
  | "AI_TIMEOUT"
  | "AI_AUTH"
  | "AI_RATE_LIMIT"
  | "AI_INVALID_RESPONSE"
  | "AI_UPSTREAM_ERROR";

export interface AIErrorResponse {
  error: {
    code: AIErrorCode;
    message: string;
  };
}
