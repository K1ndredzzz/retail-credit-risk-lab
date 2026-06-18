import { clamp, roundCurrency } from "./math";
import type { Decision, ScoredApplicant, StrategyConfig } from "./types";

const gradeLimitFactor: Record<ScoredApplicant["riskGrade"], number> = {
  A: 1,
  B: 0.86,
  C: 0.66,
  D: 0.42,
  E: 0.2,
};

const assetLimitFactor: Record<ScoredApplicant["assetTag"], number> = {
  "Payroll Verified": 1.05,
  "Housing Asset": 1.12,
  "Vehicle Asset": 1.02,
  "No Asset Tag": 0.92,
};

export function calculateApprovedLimit(
  applicant: ScoredApplicant,
  strategy: StrategyConfig,
  decision: Decision,
  hasLimitReduction: boolean,
): number {
  if (decision === "Rejected") {
    return 0;
  }

  const incomeCap = applicant.monthlyIncome * 12 * strategy.limitMultiplier;
  const base = Math.min(applicant.requestedAmount, incomeCap);
  const dtiFactor = clamp(1 - Math.max(0, applicant.dti - 0.24) * 1.25, 0.48, 1);
  const reductionFactor = hasLimitReduction || decision === "Reduced Approval" ? 0.68 : 1;
  const reviewFactor = decision === "Manual Review" ? 0.9 : 1;

  return roundCurrency(
    clamp(
      base * gradeLimitFactor[applicant.riskGrade] * assetLimitFactor[applicant.assetTag] * dtiFactor * reductionFactor * reviewFactor,
      decision === "Manual Review" ? 3000 : 0,
      applicant.requestedAmount,
    ),
  );
}
