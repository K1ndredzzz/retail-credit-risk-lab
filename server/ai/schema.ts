import { z } from "zod";

const strategySchema = z
  .object({
    minAge: z.number(),
    maxAge: z.number(),
    minApprovalScore: z.number(),
    maxDti: z.number(),
    maxOverdueCount: z.number(),
    maxOverdueDays12m: z.number(),
    maxCreditInquiryCount: z.number(),
    minMonthlyIncome: z.number(),
    reviewScoreLowerBound: z.number(),
    reviewScoreUpperBound: z.number(),
    limitMultiplier: z.number(),
    riskBasedInterestRate: z.number(),
    lgd: z.number(),
  })
  .strict();

const distributionSchema = z
  .object({
    label: z.string().min(1).max(80),
    count: z.number().nonnegative(),
    share: z.number().min(0).max(1),
  })
  .strict();

export const analysisRequestSchema = z
  .object({
    strategy: strategySchema,
    baselineComparison: z
      .object({
        approvalRateDelta: z.number(),
        badRateDelta: z.number(),
        expectedLossDelta: z.number(),
        expectedProfitDelta: z.number(),
        exposureDelta: z.number(),
        manualReviewRateDelta: z.number(),
      })
      .strict(),
    metrics: z
      .object({
        totalApplicants: z.number().int().positive(),
        approvalRate: z.number().min(0).max(1),
        badRate: z.number().min(0).max(1),
        expectedLoss: z.number(),
        expectedProfit: z.number(),
        exposure: z.number(),
        manualReviewRate: z.number().min(0).max(1),
      })
      .strict(),
    riskGrades: z.array(distributionSchema).max(10),
    topReasonCodes: z.array(distributionSchema).max(6),
    channelPerformance: z
      .array(
        z
          .object({
            segment: z.string().min(1).max(80),
            applicants: z.number().int().nonnegative(),
            approvalRate: z.number().min(0).max(1),
            badRate: z.number().min(0).max(1),
            exposure: z.number(),
            expectedProfit: z.number(),
          })
          .strict(),
      )
      .max(20),
  })
  .strict();

export const analysisSchema = z
  .object({
    summary: z.string().min(1).max(800),
    keyRisks: z.array(z.string().min(1).max(400)).max(5),
    tradeoffs: z.array(z.string().min(1).max(400)).max(5),
    recommendations: z
      .array(
        z
          .object({
            title: z.string().min(1).max(120),
            rationale: z.string().min(1).max(500),
            expectedDirection: z.string().min(1).max(300),
          })
          .strict(),
      )
      .max(3),
    disclaimer: z.string().min(1).max(300),
  })
  .strict();

export const providerResponseSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({ content: z.string().min(1) }),
      }),
    )
    .min(1),
});
