import { clamp, roundTo } from "./math";
import type { BaseApplicant, RiskGrade, ScoreContribution, ScoredApplicant } from "./types";

const occupationScore: Record<BaseApplicant["occupation"], number> = {
  "Civil Service": 38,
  "State-Owned Enterprise": 32,
  "Large Private Enterprise": 20,
  "SME Employee": 0,
  "Self-Employed": -8,
  Freelancer: -22,
  "Student / Unstable": -55,
};

const stabilityScore: Record<BaseApplicant["employmentStability"], number> = {
  "Very Stable": 34,
  Stable: 20,
  Moderate: 2,
  Weak: -34,
};

const regionScore: Record<BaseApplicant["region"], number> = {
  "Tier 1 Cities": 14,
  "New Tier 1 Cities": 8,
  "Tier 2 Cities": 2,
  "Tier 3-4 Cities": -8,
  "County & Others": -16,
};

const channelScore: Record<BaseApplicant["channel"], number> = {
  "Bank App": 8,
  Branch: 10,
  "Internet Partner": -8,
  "Third-party Lead": -24,
  "Existing Customer": 24,
};

const assetScore: Record<BaseApplicant["assetTag"], number> = {
  "Payroll Verified": 22,
  "Housing Asset": 28,
  "Vehicle Asset": 14,
  "No Asset Tag": -8,
};

const gradePdBase: Record<RiskGrade, number> = {
  A: 0.012,
  B: 0.028,
  C: 0.065,
  D: 0.14,
  E: 0.28,
};

export function scoreApplicant(applicant: BaseApplicant): ScoredApplicant {
  const contributions: ScoreContribution[] = [];
  const push = (label: string, value: number, detail: string) => {
    contributions.push({ label, value: Math.round(value), detail });
  };

  const incomeContribution = incomeScore(applicant.monthlyIncome);
  push("收入水平", incomeContribution, `月收入 ¥${applicant.monthlyIncome.toLocaleString()}`);
  push("职业类型", occupationScore[applicant.occupation], applicant.occupation);
  push("工作稳定性", stabilityScore[applicant.employmentStability], applicant.employmentStability);
  push("负债收入比 DTI", dtiScore(applicant.dti), `${Math.round(applicant.dti * 100)}% DTI`);
  push("历史逾期", -applicant.overdueCount * 28, `${applicant.overdueCount} 次历史逾期`);
  push(
    "近12个月最大逾期天数",
    -Math.min(86, applicant.maxOverdueDays12m * 1.9),
    `近12个月 ${applicant.maxOverdueDays12m} 天`,
  );
  push("征信查询次数", inquiryScore(applicant.creditInquiryCount), `${applicant.creditInquiryCount} 次查询`);
  push("地区层级", regionScore[applicant.region], applicant.region);
  push("申请渠道", channelScore[applicant.channel], applicant.channel);
  push("资产/稳定性标签", assetScore[applicant.assetTag], applicant.assetTag);

  if (applicant.isBlacklisted) {
    push("黑名单", -220, "硬拒绝负面信号");
  }

  const rawScore = 610 + contributions.reduce((sum, item) => sum + item.value, 0);
  const score = Math.round(clamp(rawScore, 300, 850));
  const riskGrade = gradeFromScore(score);
  const probabilityOfDefault = calculatePd(applicant, riskGrade);

  return {
    ...applicant,
    score,
    riskGrade,
    probabilityOfDefault,
    scoreContributions: contributions.sort((a, b) => Math.abs(b.value) - Math.abs(a.value)),
  };
}

export function gradeFromScore(score: number): RiskGrade {
  if (score >= 740) return "A";
  if (score >= 670) return "B";
  if (score >= 580) return "C";
  if (score >= 500) return "D";
  return "E";
}

function incomeScore(monthlyIncome: number): number {
  if (monthlyIncome >= 30000) return 58;
  if (monthlyIncome >= 18000) return 38;
  if (monthlyIncome >= 12000) return 22;
  if (monthlyIncome >= 7000) return 6;
  if (monthlyIncome >= 4000) return -18;
  return -54;
}

function dtiScore(dti: number): number {
  if (dti <= 0.18) return 58;
  if (dti <= 0.28) return 34;
  if (dti <= 0.38) return 4;
  if (dti <= 0.48) return -36;
  if (dti <= 0.6) return -78;
  return -120;
}

function inquiryScore(count: number): number {
  if (count <= 2) return 22;
  if (count <= 5) return 6;
  if (count <= 8) return -18;
  return -42 - (count - 8) * 5;
}

function calculatePd(applicant: BaseApplicant, riskGrade: RiskGrade): number {
  const base = gradePdBase[riskGrade];
  const dtiLift = Math.max(0, applicant.dti - 0.32) * 0.28;
  const overdueLift = applicant.overdueCount * 0.012 + applicant.maxOverdueDays12m * 0.0012;
  const inquiryLift = Math.max(0, applicant.creditInquiryCount - 5) * 0.004;
  const blacklistLift = applicant.isBlacklisted ? 0.18 : 0;

  return roundTo(clamp(base + dtiLift + overdueLift + inquiryLift + blacklistLift, 0.004, 0.48), 4);
}
