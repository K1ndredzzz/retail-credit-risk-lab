import { clamp, createRandom, normal, roundCurrency, weightedPick } from "./math";
import type {
  AssetTag,
  BaseApplicant,
  Channel,
  EmploymentStability,
  Occupation,
  Region,
} from "./types";

const occupationProfiles: Record<
  Occupation,
  { weight: number; incomeMean: number; incomeStd: number; stability: EmploymentStability }
> = {
  "Civil Service": {
    weight: 10,
    incomeMean: 11500,
    incomeStd: 2800,
    stability: "Very Stable",
  },
  "State-Owned Enterprise": {
    weight: 13,
    incomeMean: 12800,
    incomeStd: 3200,
    stability: "Very Stable",
  },
  "Large Private Enterprise": {
    weight: 21,
    incomeMean: 14500,
    incomeStd: 5200,
    stability: "Stable",
  },
  "SME Employee": {
    weight: 25,
    incomeMean: 8500,
    incomeStd: 3400,
    stability: "Moderate",
  },
  "Self-Employed": {
    weight: 12,
    incomeMean: 11000,
    incomeStd: 6500,
    stability: "Moderate",
  },
  Freelancer: {
    weight: 11,
    incomeMean: 7800,
    incomeStd: 4300,
    stability: "Weak",
  },
  "Student / Unstable": {
    weight: 8,
    incomeMean: 3900,
    incomeStd: 1800,
    stability: "Weak",
  },
};

const regionWeights: Array<{ value: Region; weight: number }> = [
  { value: "Tier 1 Cities", weight: 14 },
  { value: "New Tier 1 Cities", weight: 25 },
  { value: "Tier 2 Cities", weight: 28 },
  { value: "Tier 3-4 Cities", weight: 22 },
  { value: "County & Others", weight: 11 },
];

const channelWeights: Array<{ value: Channel; weight: number }> = [
  { value: "Bank App", weight: 28 },
  { value: "Branch", weight: 16 },
  { value: "Internet Partner", weight: 22 },
  { value: "Third-party Lead", weight: 18 },
  { value: "Existing Customer", weight: 16 },
];

const assetWeights: Array<{ value: AssetTag; weight: number }> = [
  { value: "Payroll Verified", weight: 34 },
  { value: "Housing Asset", weight: 16 },
  { value: "Vehicle Asset", weight: 18 },
  { value: "No Asset Tag", weight: 32 },
];

const regionIncomeMultiplier: Record<Region, number> = {
  "Tier 1 Cities": 1.24,
  "New Tier 1 Cities": 1.1,
  "Tier 2 Cities": 0.98,
  "Tier 3-4 Cities": 0.82,
  "County & Others": 0.72,
};

const channelRiskLift: Record<Channel, number> = {
  "Bank App": 0,
  Branch: -0.02,
  "Internet Partner": 0.03,
  "Third-party Lead": 0.09,
  "Existing Customer": -0.08,
};

const stabilityRiskLift: Record<EmploymentStability, number> = {
  "Very Stable": -0.08,
  Stable: -0.03,
  Moderate: 0.03,
  Weak: 0.12,
};

export function generateApplicants(count = 1000, seed = 20260618): BaseApplicant[] {
  const random = createRandom(seed);
  const occupations = Object.entries(occupationProfiles).map(([value, profile]) => ({
    value: value as Occupation,
    weight: profile.weight,
  }));

  return Array.from({ length: count }, (_, index) => {
    const occupation = weightedPick(random, occupations);
    const profile = occupationProfiles[occupation];
    const region = weightedPick(random, regionWeights);
    const channel = weightedPick(random, channelWeights);
    const assetTag = weightedPick(random, assetWeights);
    const age = Math.round(clamp(normal(random, 36, 9), 19, 66));
    const monthlyIncome = roundCurrency(
      clamp(
        normal(random, profile.incomeMean, profile.incomeStd) * regionIncomeMultiplier[region],
        1800,
        68000,
      ),
    );

    const riskBase =
      0.22 + channelRiskLift[channel] + stabilityRiskLift[profile.stability] + (random() - 0.5) * 0.12;
    const dti = clamp(normal(random, riskBase, 0.11), 0.04, 0.78);
    const existingDebt = roundCurrency(monthlyIncome * dti);
    const inquiryRisk = channel === "Third-party Lead" ? 2 : channel === "Internet Partner" ? 1 : 0;
    const creditInquiryCount = Math.max(
      0,
      Math.round(normal(random, 3.2 + inquiryRisk + dti * 6, 2.2)),
    );
    const overdueBase =
      profile.stability === "Weak" ? 0.95 : profile.stability === "Moderate" ? 0.55 : 0.24;
    const overdueCount = Math.max(0, Math.round(normal(random, overdueBase + dti * 2.1, 1.1)));
    const maxOverdueDays12m =
      overdueCount === 0 ? 0 : Math.max(1, Math.round(normal(random, overdueCount * 9 + dti * 22, 11)));
    const isBlacklisted = random() < 0.015 + (overdueCount > 4 ? 0.025 : 0);
    const requestMultiplier = clamp(normal(random, 8.5 + random() * 4, 3.8), 2.4, 22);
    const requestedAmount = roundCurrency(clamp(monthlyIncome * requestMultiplier, 5000, 320000));

    return {
      applicantId: `APP-${String(index + 1).padStart(5, "0")}`,
      age,
      monthlyIncome,
      occupation,
      employmentStability: profile.stability,
      region,
      channel,
      existingDebt,
      dti,
      creditInquiryCount,
      overdueCount,
      maxOverdueDays12m,
      isBlacklisted,
      assetTag,
      requestedAmount,
    };
  });
}
