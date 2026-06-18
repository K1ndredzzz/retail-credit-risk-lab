import type { Decision, RiskGrade, StrategyConfig } from "./types";

export const DEFAULT_STRATEGY: StrategyConfig = {
  minAge: 22,
  maxAge: 60,
  minApprovalScore: 620,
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
};

export const STRATEGY_TEMPLATES: Record<string, StrategyConfig> = {
  Conservative: {
    ...DEFAULT_STRATEGY,
    minApprovalScore: 675,
    maxDti: 0.38,
    maxOverdueCount: 1,
    maxOverdueDays12m: 15,
    maxCreditInquiryCount: 6,
    reviewScoreLowerBound: 625,
    reviewScoreUpperBound: 690,
    limitMultiplier: 0.95,
    riskBasedInterestRate: 0.145,
  },
  Balanced: DEFAULT_STRATEGY,
  Growth: {
    ...DEFAULT_STRATEGY,
    minApprovalScore: 585,
    maxDti: 0.52,
    maxOverdueCount: 3,
    maxOverdueDays12m: 45,
    maxCreditInquiryCount: 10,
    reviewScoreLowerBound: 545,
    reviewScoreUpperBound: 610,
    limitMultiplier: 1.45,
    riskBasedInterestRate: 0.165,
  },
};

export const RISK_GRADE_ORDER: RiskGrade[] = ["A", "B", "C", "D", "E"];

export const DECISION_ORDER: Decision[] = [
  "Approved",
  "Reduced Approval",
  "Manual Review",
  "Rejected",
];

export const SYNTHETIC_DATA_NOTICE =
  "数据来源：全量 synthetic data，仅用于教育和作品集模拟，不用于真实信贷审批。";
