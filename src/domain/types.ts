export type Occupation =
  | "Civil Service"
  | "State-Owned Enterprise"
  | "Large Private Enterprise"
  | "SME Employee"
  | "Self-Employed"
  | "Freelancer"
  | "Student / Unstable";

export type EmploymentStability = "Very Stable" | "Stable" | "Moderate" | "Weak";

export type Region =
  | "Tier 1 Cities"
  | "New Tier 1 Cities"
  | "Tier 2 Cities"
  | "Tier 3-4 Cities"
  | "County & Others";

export type Channel =
  | "Bank App"
  | "Branch"
  | "Internet Partner"
  | "Third-party Lead"
  | "Existing Customer";

export type AssetTag = "Payroll Verified" | "Housing Asset" | "Vehicle Asset" | "No Asset Tag";

export type RiskGrade = "A" | "B" | "C" | "D" | "E";

export type Decision = "Approved" | "Rejected" | "Manual Review" | "Reduced Approval";

export type RuleSeverity = "hard-reject" | "manual-review" | "limit-reduction" | "cap";

export interface BaseApplicant {
  applicantId: string;
  age: number;
  monthlyIncome: number;
  occupation: Occupation;
  employmentStability: EmploymentStability;
  region: Region;
  channel: Channel;
  existingDebt: number;
  dti: number;
  creditInquiryCount: number;
  overdueCount: number;
  maxOverdueDays12m: number;
  isBlacklisted: boolean;
  assetTag: AssetTag;
  requestedAmount: number;
}

export interface ScoreContribution {
  label: string;
  value: number;
  detail: string;
}

export interface ScoredApplicant extends BaseApplicant {
  score: number;
  riskGrade: RiskGrade;
  probabilityOfDefault: number;
  scoreContributions: ScoreContribution[];
}

export interface HitRule {
  code: string;
  label: string;
  severity: RuleSeverity;
}

export interface DecisionedApplicant extends ScoredApplicant {
  decision: Decision;
  approvedLimit: number;
  expectedRevenue: number;
  expectedLoss: number;
  expectedProfit: number;
  hitRules: HitRule[];
  reasonCodes: string[];
  primaryReason: string;
  explanationTags: string[];
}

export interface StrategyConfig {
  minAge: number;
  maxAge: number;
  minApprovalScore: number;
  maxDti: number;
  maxOverdueCount: number;
  maxOverdueDays12m: number;
  maxCreditInquiryCount: number;
  minMonthlyIncome: number;
  reviewScoreLowerBound: number;
  reviewScoreUpperBound: number;
  limitMultiplier: number;
  riskBasedInterestRate: number;
  lgd: number;
}

export interface PortfolioMetrics {
  totalApplicants: number;
  approvedCount: number;
  rejectedCount: number;
  manualReviewCount: number;
  reducedApprovalCount: number;
  approvalRate: number;
  rejectRate: number;
  manualReviewRate: number;
  badRate: number;
  exposure: number;
  expectedLoss: number;
  expectedRevenue: number;
  expectedProfit: number;
  averageApprovedLimit: number;
  riskGradeDistribution: DistributionPoint<RiskGrade>[];
  decisionDistribution: DistributionPoint<Decision>[];
  reasonCodeDistribution: DistributionPoint<string>[];
  channelPerformance: SegmentPerformance[];
  regionPerformance: SegmentPerformance[];
}

export interface DistributionPoint<TLabel extends string = string> {
  label: TLabel;
  count: number;
  share: number;
}

export interface SegmentPerformance {
  segment: string;
  applicants: number;
  approvalRate: number;
  badRate: number;
  exposure: number;
  expectedProfit: number;
}

export interface SimulationResult {
  strategy: StrategyConfig;
  applicants: DecisionedApplicant[];
  metrics: PortfolioMetrics;
}

export interface MetricDelta {
  value: number;
  delta: number;
  direction: "up" | "down" | "flat";
}

export interface MetricsComparison {
  approvalRate: MetricDelta;
  badRate: MetricDelta;
  expectedLoss: MetricDelta;
  expectedProfit: MetricDelta;
  exposure: MetricDelta;
  manualReviewRate: MetricDelta;
}
