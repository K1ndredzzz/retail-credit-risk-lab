import type { MetricsComparison, SimulationResult } from "../domain/types";
import type { AIAnalysisRequest } from "./types";

export function buildAnalysisPayload(
  simulation: SimulationResult,
  comparison: MetricsComparison,
): AIAnalysisRequest {
  const { metrics, strategy } = simulation;

  return {
    strategy: { ...strategy },
    baselineComparison: {
      approvalRateDelta: comparison.approvalRate.delta,
      badRateDelta: comparison.badRate.delta,
      expectedLossDelta: comparison.expectedLoss.delta,
      expectedProfitDelta: comparison.expectedProfit.delta,
      exposureDelta: comparison.exposure.delta,
      manualReviewRateDelta: comparison.manualReviewRate.delta,
    },
    metrics: {
      totalApplicants: metrics.totalApplicants,
      approvalRate: metrics.approvalRate,
      badRate: metrics.badRate,
      expectedLoss: metrics.expectedLoss,
      expectedProfit: metrics.expectedProfit,
      exposure: metrics.exposure,
      manualReviewRate: metrics.manualReviewRate,
    },
    riskGrades: metrics.riskGradeDistribution.map(({ label, count, share }) => ({
      label,
      count,
      share,
    })),
    topReasonCodes: metrics.reasonCodeDistribution
      .slice(0, 6)
      .map(({ label, count, share }) => ({ label, count, share })),
    channelPerformance: metrics.channelPerformance.map(
      ({ segment, applicants, approvalRate, badRate, exposure, expectedProfit }) => ({
        segment,
        applicants,
        approvalRate,
        badRate,
        exposure,
        expectedProfit,
      }),
    ),
  };
}
