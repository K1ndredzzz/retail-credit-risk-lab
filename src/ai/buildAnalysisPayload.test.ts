import { describe, expect, it } from "vitest";
import { DEFAULT_STRATEGY } from "../domain/constants";
import { generateApplicants } from "../domain/applicantGenerator";
import { compareSimulation, simulatePortfolio } from "../domain/simulator";
import { buildAnalysisPayload } from "./buildAnalysisPayload";

describe("buildAnalysisPayload", () => {
  it("includes portfolio evidence without applicant-level records", () => {
    const applicants = generateApplicants(120, 18);
    const baseline = simulatePortfolio(applicants, DEFAULT_STRATEGY);
    const simulation = simulatePortfolio(applicants, {
      ...DEFAULT_STRATEGY,
      minApprovalScore: DEFAULT_STRATEGY.minApprovalScore + 30,
    });

    const payload = buildAnalysisPayload(
      simulation,
      compareSimulation(simulation, baseline),
    );
    const serialized = JSON.stringify(payload);

    expect(payload.metrics.totalApplicants).toBe(120);
    expect(payload.riskGrades).toHaveLength(5);
    expect(payload.topReasonCodes.length).toBeLessThanOrEqual(6);
    expect(payload.channelPerformance.length).toBeGreaterThan(0);
    expect(serialized).not.toContain("APP-");
    expect(serialized).not.toContain("monthlyIncome");
    expect(serialized).not.toContain("requestedAmount");
    expect(serialized).not.toContain("applicantId");
    expect(serialized).not.toContain("isBlacklisted");
  });
});
