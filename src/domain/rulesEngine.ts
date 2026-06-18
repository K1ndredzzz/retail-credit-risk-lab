import type { HitRule, ScoredApplicant, StrategyConfig } from "./types";

export interface RuleEvaluation {
  hardRejects: HitRule[];
  manualReviews: HitRule[];
  limitReductions: HitRule[];
  caps: HitRule[];
}

export function evaluateRules(applicant: ScoredApplicant, strategy: StrategyConfig): RuleEvaluation {
  const hardRejects: HitRule[] = [];
  const manualReviews: HitRule[] = [];
  const limitReductions: HitRule[] = [];
  const caps: HitRule[] = [];

  const addHardReject = (code: string, label: string) =>
    hardRejects.push({ code, label, severity: "hard-reject" });
  const addManual = (code: string, label: string) =>
    manualReviews.push({ code, label, severity: "manual-review" });
  const addReduction = (code: string, label: string) =>
    limitReductions.push({ code, label, severity: "limit-reduction" });
  const addCap = (code: string, label: string) => caps.push({ code, label, severity: "cap" });

  if (applicant.isBlacklisted) addHardReject("R001", "命中黑名单");
  if (applicant.dti > strategy.maxDti) addHardReject("R002", "DTI 超过策略阈值");
  if (applicant.overdueCount > strategy.maxOverdueCount) addHardReject("R003", "历史逾期次数超过容忍阈值");
  if (applicant.maxOverdueDays12m > strategy.maxOverdueDays12m)
    addHardReject("R004", "近12个月存在严重逾期");
  if (applicant.creditInquiryCount > strategy.maxCreditInquiryCount)
    addHardReject("R005", "征信查询次数超过阈值");
  if (applicant.monthlyIncome < strategy.minMonthlyIncome)
    addHardReject("R006", "月收入低于最低准入要求");
  if (applicant.age < strategy.minAge || applicant.age > strategy.maxAge)
    addHardReject("R008", "年龄不在产品准入范围内");

  const inReviewBand =
    applicant.score >= strategy.reviewScoreLowerBound && applicant.score <= strategy.reviewScoreUpperBound;
  if (inReviewBand) addManual("M001", "评分处于人工复核区间");
  if (applicant.dti >= strategy.maxDti - 0.05 && applicant.dti <= strategy.maxDti)
    addManual("M002", "DTI 接近上限阈值");
  if (
    applicant.overdueCount > 0 &&
    applicant.overdueCount <= strategy.maxOverdueCount &&
    applicant.employmentStability !== "Weak"
  )
    addManual("M003", "轻微逾期但收入稳定");
  if (applicant.requestedAmount > applicant.monthlyIncome * 14 && applicant.score < strategy.minApprovalScore + 55)
    addManual("M004", "高申请金额且评分边界");
  if (applicant.channel === "Third-party Lead" && applicant.score < strategy.minApprovalScore + 45)
    addManual("M005", "高风险获客渠道且接近切分线");

  if (applicant.dti >= strategy.maxDti - 0.1 && applicant.dti <= strategy.maxDti)
    addReduction("L003", "DTI 触发降额");
  if (applicant.creditInquiryCount >= strategy.maxCreditInquiryCount - 2)
    addReduction("L004", "近期征信查询偏多触发降额");
  if (applicant.employmentStability === "Weak") addReduction("L005", "工作稳定性较弱");
  if (applicant.riskGrade === "C" || applicant.riskGrade === "D") addReduction("L001", "风险等级触发降额");
  if (applicant.requestedAmount > applicant.monthlyIncome * 12) addCap("L002", "申请金额超过收入倍数上限");

  return { hardRejects, manualReviews, limitReductions, caps };
}
