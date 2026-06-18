import { describe, expect, it } from "vitest";
import {
  formatCurrencyWan,
  formatDelta,
  formatMonthlyIncome,
} from "./formatters";

describe("currency formatting", () => {
  it("keeps portfolio values in ten-thousand yuan", () => {
    expect(formatCurrencyWan(12_684_000)).toBe("¥1,268.4 万");
    expect(formatCurrencyWan(8_500)).toBe("¥0.85 万");
    expect(formatCurrencyWan(-350_000)).toBe("-¥35.0 万");
  });

  it("keeps monthly income in yuan per month", () => {
    expect(formatMonthlyIncome(8_500)).toBe("¥8,500/月");
  });

  it("formats metric deltas with the parent metric unit", () => {
    expect(
      formatDelta(
        { value: 12_684_000, delta: 350_000, direction: "up" },
        formatCurrencyWan,
      ),
    ).toBe("+¥35.0 万");
  });
});
