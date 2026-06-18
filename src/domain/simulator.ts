import { DEFAULT_STRATEGY } from "./constants";
import { decisionApplicant } from "./decisionEngine";
import { calculatePortfolioMetrics, compareMetrics } from "./metrics";
import { scoreApplicant } from "./scorecard";
import type {
  BaseApplicant,
  MetricsComparison,
  SimulationResult,
  StrategyConfig,
} from "./types";

export function simulatePortfolio(
  applicants: BaseApplicant[],
  strategy: StrategyConfig = DEFAULT_STRATEGY,
): SimulationResult {
  const decisionedApplicants = applicants.map((applicant) =>
    decisionApplicant(scoreApplicant(applicant), strategy),
  );

  return {
    strategy,
    applicants: decisionedApplicants,
    metrics: calculatePortfolioMetrics(decisionedApplicants),
  };
}

export function compareSimulation(
  current: SimulationResult,
  baseline: SimulationResult,
): MetricsComparison {
  return compareMetrics(current.metrics, baseline.metrics);
}

export function runSensitivity(
  applicants: BaseApplicant[],
  strategy: StrategyConfig,
  field: keyof Pick<StrategyConfig, "minApprovalScore" | "maxDti" | "limitMultiplier">,
  values: number[],
) {
  return values.map((value) => {
    const simulation = simulatePortfolio(applicants, {
      ...strategy,
      [field]: value,
    });

    return {
      value,
      approvalRate: simulation.metrics.approvalRate,
      badRate: simulation.metrics.badRate,
      expectedProfit: simulation.metrics.expectedProfit,
      exposure: simulation.metrics.exposure,
    };
  });
}
