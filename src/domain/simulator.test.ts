import { describe, expect, it } from "vitest";
import { DEFAULT_STRATEGY } from "./constants";
import { decisionApplicant } from "./decisionEngine";
import { generateApplicants } from "./applicantGenerator";
import { calculateApprovedLimit } from "./limitEngine";
import { calculatePortfolioMetrics } from "./metrics";
import { scoreApplicant } from "./scorecard";
import { simulatePortfolio } from "./simulator";
import type { BaseApplicant } from "./types";

const lowRiskApplicant: BaseApplicant = {
  applicantId: "APP-TEST-1",
  age: 34,
  monthlyIncome: 24000,
  occupation: "State-Owned Enterprise",
  employmentStability: "Very Stable",
  region: "Tier 1 Cities",
  channel: "Existing Customer",
  existingDebt: 3600,
  dti: 0.15,
  creditInquiryCount: 1,
  overdueCount: 0,
  maxOverdueDays12m: 0,
  isBlacklisted: false,
  assetTag: "Payroll Verified",
  requestedAmount: 120000,
};

describe("retail credit risk simulator", () => {
  it("generates the requested synthetic applicant count with required fields", () => {
    const applicants = generateApplicants(1000, 42);

    expect(applicants).toHaveLength(1000);
    expect(applicants[0].applicantId).toMatch(/^APP-/);
    expect(applicants[0].monthlyIncome).toBeGreaterThan(0);
    expect(applicants[0].requestedAmount).toBeGreaterThan(0);
  });

  it("hard rejects blacklisted applicants before review or limit rules", () => {
    const scored = scoreApplicant({
      ...lowRiskApplicant,
      isBlacklisted: true,
      dti: 0.44,
    });
    const decisioned = decisionApplicant(scored, DEFAULT_STRATEGY);

    expect(decisioned.decision).toBe("Rejected");
    expect(decisioned.reasonCodes[0]).toBe("R001");
    expect(decisioned.approvedLimit).toBe(0);
  });

  it("keeps approved limits within requested amount and income policy cap", () => {
    const scored = scoreApplicant(lowRiskApplicant);
    const limit = calculateApprovedLimit(scored, DEFAULT_STRATEGY, "Approved", false);

    expect(limit).toBeGreaterThan(0);
    expect(limit).toBeLessThanOrEqual(lowRiskApplicant.requestedAmount);
    expect(limit).toBeLessThanOrEqual(
      lowRiskApplicant.monthlyIncome * 12 * DEFAULT_STRATEGY.limitMultiplier,
    );
  });

  it("calculates portfolio rates from decision counts", () => {
    const simulation = simulatePortfolio(generateApplicants(120, 7), DEFAULT_STRATEGY);
    const metrics = calculatePortfolioMetrics(simulation.applicants);
    const counted =
      metrics.approvedCount + metrics.rejectedCount + metrics.manualReviewCount;

    expect(counted).toBe(120);
    expect(metrics.approvalRate + metrics.rejectRate + metrics.manualReviewRate).toBeCloseTo(1, 3);
    expect(metrics.expectedProfit).toBeTypeOf("number");
  });

  it("strategy tightening changes portfolio outcomes on the same applicant pool", () => {
    const applicants = generateApplicants(300, 99);
    const baseline = simulatePortfolio(applicants, DEFAULT_STRATEGY);
    const conservative = simulatePortfolio(applicants, {
      ...DEFAULT_STRATEGY,
      minApprovalScore: DEFAULT_STRATEGY.minApprovalScore + 70,
      maxDti: DEFAULT_STRATEGY.maxDti - 0.08,
    });

    expect(conservative.metrics.approvalRate).toBeLessThanOrEqual(baseline.metrics.approvalRate);
  });
});
