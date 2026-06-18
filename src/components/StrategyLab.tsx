import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { buildAnalysisPayload } from "../ai/buildAnalysisPayload";
import { SensitivityChart } from "./Charts";
import { AIAnalysisPanel } from "./AIAnalysisPanel";
import { MetricCard } from "./MetricCard";
import { StrategyControls } from "./StrategyControls";
import { STRATEGY_TEMPLATES } from "../domain/constants";
import { runSensitivity } from "../domain/simulator";
import type {
  BaseApplicant,
  MetricsComparison,
  SimulationResult,
  StrategyConfig,
} from "../domain/types";
import { formatCurrencyWan, formatPercent } from "../ui/formatters";
import { useMemo } from "react";

interface StrategyLabProps {
  applicants: BaseApplicant[];
  simulation: SimulationResult;
  comparison: MetricsComparison;
  strategy: StrategyConfig;
  onStrategyChange: (next: Partial<StrategyConfig>) => void;
  onStrategyReplace: (next: StrategyConfig) => void;
  onReset: () => void;
}

export function StrategyLab({
  applicants,
  simulation,
  comparison,
  strategy,
  onStrategyChange,
  onStrategyReplace,
  onReset,
}: StrategyLabProps) {
  const minScoreSensitivity = useMemo(
    () =>
      runSensitivity(
        applicants,
        strategy,
        "minApprovalScore",
        [
          strategy.minApprovalScore - 60,
          strategy.minApprovalScore - 30,
          strategy.minApprovalScore,
          strategy.minApprovalScore + 30,
          strategy.minApprovalScore + 60,
        ].map((value) => Math.max(500, Math.min(760, value))),
      ),
    [applicants, strategy],
  );
  const maxDtiSensitivity = useMemo(
    () =>
      runSensitivity(applicants, strategy, "maxDti", [
        Math.max(0.3, strategy.maxDti - 0.08),
        Math.max(0.3, strategy.maxDti - 0.04),
        strategy.maxDti,
        Math.min(0.65, strategy.maxDti + 0.04),
        Math.min(0.65, strategy.maxDti + 0.08),
      ]),
    [applicants, strategy],
  );
  const limitSensitivity = useMemo(
    () =>
      runSensitivity(applicants, strategy, "limitMultiplier", [
        Math.max(0.7, strategy.limitMultiplier - 0.25),
        Math.max(0.7, strategy.limitMultiplier - 0.1),
        strategy.limitMultiplier,
        Math.min(1.8, strategy.limitMultiplier + 0.1),
        Math.min(1.8, strategy.limitMultiplier + 0.25),
      ]),
    [applicants, strategy],
  );
  const analysisPayload = useMemo(
    () => buildAnalysisPayload(simulation, comparison),
    [comparison, simulation],
  );
  const strategyFingerprint = useMemo(() => JSON.stringify(strategy), [strategy]);

  return (
    <div className="strategy-lab">
      <section className="panel strategy-lab__hero">
        <div>
          <h2>策略实验室</h2>
          <p>
            {simulation.metrics.totalApplicants.toLocaleString()} 个模拟申请人 · LGD{" "}
            {formatPercent(strategy.lgd, 0)}
          </p>
        </div>
        <div className="template-actions" aria-label="Strategy templates">
          {Object.entries(STRATEGY_TEMPLATES).map(([name, template]) => (
            <button
              className="segment-button"
              type="button"
              key={name}
              onClick={() => onStrategyReplace(template)}
            >
              {templateLabel(name)}
            </button>
          ))}
          <button className="icon-button" type="button" onClick={onReset} title="恢复基准策略">
            <RotateCcw size={17} />
          </button>
        </div>
      </section>

      <section className="metric-grid metric-grid--compact">
        <MetricCard
          label="通过率"
          value={formatPercent(simulation.metrics.approvalRate)}
          caption="当前策略 vs 基准策略"
          icon={SlidersHorizontal}
          tone="green"
          delta={comparison.approvalRate}
          deltaFormatter={(value) => formatPercent(value)}
        />
        <MetricCard
          label="预计坏账率"
          value={formatPercent(simulation.metrics.badRate)}
          caption="当前策略 vs 基准策略"
          icon={SlidersHorizontal}
          tone="red"
          delta={comparison.badRate}
          deltaFormatter={(value) => formatPercent(value)}
          invertGoodBad
        />
        <MetricCard
          label="预期利润"
          value={formatCurrencyWan(simulation.metrics.expectedProfit)}
          caption="当前策略 vs 基准策略"
          icon={SlidersHorizontal}
          tone="green"
          delta={comparison.expectedProfit}
          deltaFormatter={(value) => formatCurrencyWan(value)}
        />
        <MetricCard
          label="风险暴露"
          value={formatCurrencyWan(simulation.metrics.exposure)}
          caption="当前策略 vs 基准策略"
          icon={SlidersHorizontal}
          tone="blue"
          delta={comparison.exposure}
          deltaFormatter={(value) => formatCurrencyWan(value)}
        />
      </section>

      <AIAnalysisPanel
        payload={analysisPayload}
        strategyFingerprint={strategyFingerprint}
      />

      <div className="strategy-lab__grid">
        <section className="panel">
          <div className="panel__header">
            <h2>策略参数</h2>
            <span>实时重算</span>
          </div>
          <StrategyControls strategy={strategy} onChange={onStrategyChange} />
        </section>
        <SensitivityChart
          title="准入分敏感性"
          rows={minScoreSensitivity}
          xFormatter={(value) => String(Math.round(value))}
        />
        <SensitivityChart
          title="最大 DTI 敏感性"
          rows={maxDtiSensitivity}
          xFormatter={(value) => formatPercent(value, 0)}
        />
        <SensitivityChart
          title="额度系数敏感性"
          rows={limitSensitivity}
          xFormatter={(value) => `${value.toFixed(2)}x`}
        />
      </div>
    </div>
  );
}

function templateLabel(name: string): string {
  if (name === "Conservative") return "保守策略";
  if (name === "Balanced") return "平衡策略";
  if (name === "Growth") return "增长策略";
  return name;
}
