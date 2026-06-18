// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { AIAnalysisRequest, AIAnalysisResponse } from "../ai/types";
import { AIAnalysisPanel } from "./AIAnalysisPanel";

const payload = {
  strategy: {},
  baselineComparison: {},
  metrics: {},
  riskGrades: [],
  topReasonCodes: [],
  channelPerformance: [],
} as unknown as AIAnalysisRequest;

const response: AIAnalysisResponse = {
  analysis: {
    summary: "**风险收益**平衡稳定。",
    keyRisks: ["第三方渠道坏账率偏高。"],
    tradeoffs: ["利润提升伴随风险暴露增加。"],
    recommendations: [
      {
        title: "收紧第三方渠道",
        rationale: "渠道坏账率高于组合水平。",
        expectedDirection: "预计降低坏账率。",
      },
    ],
    disclaimer: "仅用于模拟分析，不构成真实授信建议。",
  },
  generatedAt: "2026-06-18T02:00:00.000Z",
  model: "risk-model",
};

describe("AIAnalysisPanel", () => {
  it("generates analysis on demand and marks it stale after strategy changes", async () => {
    const user = userEvent.setup();
    const analyze = vi.fn(async () => response);
    const view = render(
      <AIAnalysisPanel
        payload={payload}
        strategyFingerprint="strategy-a"
        analyze={analyze}
      />,
    );

    expect(screen.getByText("尚未生成分析")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "生成 AI 分析" }));

    expect(await screen.findByText("风险收益")).toBeTruthy();
    expect(screen.getByText("风险收益").tagName).toBe("STRONG");
    expect(analyze).toHaveBeenCalledWith(payload);

    view.rerender(
      <AIAnalysisPanel
        payload={payload}
        strategyFingerprint="strategy-b"
        analyze={analyze}
      />,
    );
    expect(screen.getByText("数据已变化")).toBeTruthy();
  });
});
