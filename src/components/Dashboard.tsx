import {
  Activity,
  Banknote,
  CheckCircle2,
  CircleDollarSign,
  Eye,
  ShieldAlert,
} from "lucide-react";
import { gradeColors } from "./Charts";
import { BarList, DonutPanel, SegmentTable } from "./Charts";
import { MetricCard } from "./MetricCard";
import { StrategyControls } from "./StrategyControls";
import type { MetricsComparison, SimulationResult, StrategyConfig } from "../domain/types";
import { formatCurrencyWan, formatPercent } from "../ui/formatters";

interface DashboardProps {
  simulation: SimulationResult;
  comparison: MetricsComparison;
  strategy: StrategyConfig;
  onStrategyChange: (next: Partial<StrategyConfig>) => void;
}

export function Dashboard({
  simulation,
  comparison,
  strategy,
  onStrategyChange,
}: DashboardProps) {
  const { metrics } = simulation;

  return (
    <div className="view-grid view-grid--dashboard">
      <section className="metric-grid">
        <MetricCard
          label="通过率 Approval Rate"
          value={formatPercent(metrics.approvalRate)}
          caption="通过与降额通过客户 / 总申请客户"
          icon={CheckCircle2}
          tone="green"
          delta={comparison.approvalRate}
          deltaFormatter={(value) => formatPercent(value)}
        />
        <MetricCard
          label="预计坏账率 Bad Rate"
          value={formatPercent(metrics.badRate)}
          caption="通过客户中的预计违约占比"
          icon={ShieldAlert}
          tone="red"
          delta={comparison.badRate}
          deltaFormatter={(value) => formatPercent(value)}
          invertGoodBad
        />
        <MetricCard
          label="预期损失 Expected Loss"
          value={formatCurrencyWan(metrics.expectedLoss)}
          caption="建议额度 × PD × LGD"
          icon={Activity}
          tone="amber"
          delta={comparison.expectedLoss}
          deltaFormatter={(value) => formatCurrencyWan(value)}
          invertGoodBad
        />
        <MetricCard
          label="预期利润 Expected Profit"
          value={formatCurrencyWan(metrics.expectedProfit)}
          caption="风险定价收入减预期损失"
          icon={CircleDollarSign}
          tone="green"
          delta={comparison.expectedProfit}
          deltaFormatter={(value) => formatCurrencyWan(value)}
        />
        <MetricCard
          label="风险暴露 Exposure"
          value={formatCurrencyWan(metrics.exposure)}
          caption="当前策略下通过客户额度合计"
          icon={Banknote}
          tone="blue"
          delta={comparison.exposure}
          deltaFormatter={(value) => formatCurrencyWan(value)}
        />
        <MetricCard
          label="人工复核率"
          value={formatPercent(metrics.manualReviewRate)}
          caption="进入人工复核客户 / 总申请客户"
          icon={Eye}
          tone="amber"
          delta={comparison.manualReviewRate}
          deltaFormatter={(value) => formatPercent(value)}
        />
      </section>

      <div className="dashboard-main">
        <BarList
          title="风险等级分布"
          data={metrics.riskGradeDistribution}
          palette={gradeColors}
        />
        <DonutPanel title="审批结果分布" data={metrics.decisionDistribution} />
        <BarList
          title="原因码分布"
          data={metrics.reasonCodeDistribution}
          maxItems={8}
        />
        <SegmentTable
          title="渠道风险表现"
          rows={metrics.channelPerformance}
        />
      </div>

      <aside className="strategy-preview panel">
        <div className="panel__header">
          <h2>策略参数</h2>
          <span>当前策略</span>
        </div>
        <StrategyControls strategy={strategy} onChange={onStrategyChange} compact />
      </aside>
    </div>
  );
}
