import { calculateApprovedLimit } from "./limitEngine";
import { roundTo } from "./math";
import { evaluateRules } from "./rulesEngine";
import type { Decision, DecisionedApplicant, ScoredApplicant, StrategyConfig } from "./types";

export function decisionApplicant(
  applicant: ScoredApplicant,
  strategy: StrategyConfig,
): DecisionedApplicant {
  const rules = evaluateRules(applicant, strategy);
  const hasHardReject = rules.hardRejects.length > 0;
  const belowApprovalScore = applicant.score < strategy.minApprovalScore;
  const inReviewBand =
    applicant.score >= strategy.reviewScoreLowerBound && applicant.score <= strategy.reviewScoreUpperBound;

  let decision: Decision;
  if (hasHardReject) {
    decision = "Rejected";
  } else if (belowApprovalScore && !inReviewBand) {
    decision = "Rejected";
  } else if (inReviewBand || rules.manualReviews.length > 0) {
    decision = "Manual Review";
  } else if (rules.limitReductions.length > 0) {
    decision = "Reduced Approval";
  } else if (applicant.score >= strategy.minApprovalScore) {
    decision = "Approved";
  } else {
    decision = "Rejected";
  }

  const lowScoreRule =
    decision === "Rejected" && !hasHardReject
      ? [{ code: "R007", label: "评分低于最低准入分", severity: "hard-reject" as const }]
      : [];
  const hitRules = [
    ...rules.hardRejects,
    ...lowScoreRule,
    ...rules.manualReviews,
    ...rules.limitReductions,
    ...rules.caps,
  ];
  const approvedLimit = calculateApprovedLimit(
    applicant,
    strategy,
    decision,
    rules.limitReductions.length > 0,
  );
  const contributesToPortfolio = decision === "Approved" || decision === "Reduced Approval";
  const expectedRevenue = contributesToPortfolio ? approvedLimit * strategy.riskBasedInterestRate : 0;
  const expectedLoss = contributesToPortfolio ? approvedLimit * applicant.probabilityOfDefault * strategy.lgd : 0;
  const expectedProfit = expectedRevenue - expectedLoss;
  const primaryReason = hitRules[0]?.label ?? "符合评分和策略阈值";

  return {
    ...applicant,
    decision,
    approvedLimit,
    expectedRevenue: roundTo(expectedRevenue, 2),
    expectedLoss: roundTo(expectedLoss, 2),
    expectedProfit: roundTo(expectedProfit, 2),
    hitRules,
    reasonCodes: hitRules.map((rule) => rule.code),
    primaryReason,
    explanationTags: buildExplanationTags(applicant, decision, primaryReason),
  };
}

function buildExplanationTags(
  applicant: ScoredApplicant,
  decision: Decision,
  primaryReason: string,
): string[] {
  const tags = [
    `风险等级 ${applicant.riskGrade}`,
    `PD ${(applicant.probabilityOfDefault * 100).toFixed(1)}%`,
    `${Math.round(applicant.dti * 100)}% DTI`,
    primaryReason,
  ];

  if (decision === "Reduced Approval") tags.unshift("降额通过");
  if (decision === "Manual Review") tags.unshift("边界客户");
  if (decision === "Rejected") tags.unshift("策略拒绝");

  return tags;
}
