import { DECISION_ORDER, RISK_GRADE_ORDER } from "./constants";
import { roundTo } from "./math";
import type {
  Channel,
  Decision,
  DecisionedApplicant,
  DistributionPoint,
  MetricsComparison,
  PortfolioMetrics,
  Region,
  SegmentPerformance,
} from "./types";

const portfolioDecisions = new Set<Decision>(["Approved", "Reduced Approval"]);

export function calculatePortfolioMetrics(applicants: DecisionedApplicant[]): PortfolioMetrics {
  const totalApplicants = applicants.length;
  const approved = applicants.filter((applicant) => portfolioDecisions.has(applicant.decision));
  const rejectedCount = applicants.filter((applicant) => applicant.decision === "Rejected").length;
  const manualReviewCount = applicants.filter((applicant) => applicant.decision === "Manual Review").length;
  const reducedApprovalCount = applicants.filter((applicant) => applicant.decision === "Reduced Approval").length;
  const expectedLoss = sum(approved, (item) => item.expectedLoss);
  const expectedRevenue = sum(approved, (item) => item.expectedRevenue);
  const expectedProfit = sum(approved, (item) => item.expectedProfit);
  const exposure = sum(approved, (item) => item.approvedLimit);
  const expectedBadCount = sum(approved, (item) => item.probabilityOfDefault);
  const approvedCount = approved.length;

  return {
    totalApplicants,
    approvedCount,
    rejectedCount,
    manualReviewCount,
    reducedApprovalCount,
    approvalRate: ratio(approvedCount, totalApplicants),
    rejectRate: ratio(rejectedCount, totalApplicants),
    manualReviewRate: ratio(manualReviewCount, totalApplicants),
    badRate: approvedCount > 0 ? roundTo(expectedBadCount / approvedCount, 4) : 0,
    exposure: roundTo(exposure, 2),
    expectedLoss: roundTo(expectedLoss, 2),
    expectedRevenue: roundTo(expectedRevenue, 2),
    expectedProfit: roundTo(expectedProfit, 2),
    averageApprovedLimit: approvedCount > 0 ? roundTo(exposure / approvedCount, 2) : 0,
    riskGradeDistribution: distribution(applicants, (item) => item.riskGrade, RISK_GRADE_ORDER),
    decisionDistribution: distribution(applicants, (item) => item.decision, DECISION_ORDER),
    reasonCodeDistribution: topReasonDistribution(applicants),
    channelPerformance: segmentPerformance(applicants, (item) => item.channel),
    regionPerformance: segmentPerformance(applicants, (item) => item.region),
  };
}

export function compareMetrics(current: PortfolioMetrics, baseline: PortfolioMetrics): MetricsComparison {
  return {
    approvalRate: delta(current.approvalRate, baseline.approvalRate),
    badRate: delta(current.badRate, baseline.badRate),
    expectedLoss: delta(current.expectedLoss, baseline.expectedLoss),
    expectedProfit: delta(current.expectedProfit, baseline.expectedProfit),
    exposure: delta(current.exposure, baseline.exposure),
    manualReviewRate: delta(current.manualReviewRate, baseline.manualReviewRate),
  };
}

function ratio(count: number, total: number): number {
  return total > 0 ? roundTo(count / total, 4) : 0;
}

function sum<T>(items: T[], picker: (item: T) => number): number {
  return items.reduce((total, item) => total + picker(item), 0);
}

function delta(value: number, baseline: number) {
  const raw = roundTo(value - baseline, 4);
  return {
    value,
    delta: raw,
    direction: raw > 0 ? "up" : raw < 0 ? "down" : "flat",
  } as const;
}

function distribution<TLabel extends string>(
  items: DecisionedApplicant[],
  picker: (item: DecisionedApplicant) => TLabel,
  order: TLabel[],
): DistributionPoint<TLabel>[] {
  const counts = new Map<TLabel, number>();
  for (const label of order) counts.set(label, 0);
  for (const item of items) counts.set(picker(item), (counts.get(picker(item)) ?? 0) + 1);

  return Array.from(counts.entries()).map(([label, count]) => ({
    label,
    count,
    share: ratio(count, items.length),
  }));
}

function topReasonDistribution(applicants: DecisionedApplicant[]): DistributionPoint<string>[] {
  const counts = new Map<string, number>();
  for (const applicant of applicants) {
    const code = applicant.reasonCodes[0] ?? "PASS";
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count, share: ratio(count, applicants.length) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

function segmentPerformance<TSegment extends Channel | Region>(
  applicants: DecisionedApplicant[],
  picker: (item: DecisionedApplicant) => TSegment,
): SegmentPerformance[] {
  const groups = new Map<TSegment, DecisionedApplicant[]>();
  for (const applicant of applicants) {
    const key = picker(applicant);
    groups.set(key, [...(groups.get(key) ?? []), applicant]);
  }

  return Array.from(groups.entries())
    .map(([segment, segmentApplicants]) => {
      const approved = segmentApplicants.filter((item) => portfolioDecisions.has(item.decision));
      const exposure = sum(approved, (item) => item.approvedLimit);
      const expectedBadCount = sum(approved, (item) => item.probabilityOfDefault);

      return {
        segment,
        applicants: segmentApplicants.length,
        approvalRate: ratio(approved.length, segmentApplicants.length),
        badRate: approved.length > 0 ? roundTo(expectedBadCount / approved.length, 4) : 0,
        exposure: roundTo(exposure, 2),
        expectedProfit: roundTo(sum(approved, (item) => item.expectedProfit), 2),
      };
    })
    .sort((a, b) => b.applicants - a.applicants);
}
