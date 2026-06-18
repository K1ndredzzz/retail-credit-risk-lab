import type { StrategyConfig } from "../domain/types";
import { formatPercent } from "../ui/formatters";

interface StrategyControlsProps {
  strategy: StrategyConfig;
  onChange: (next: Partial<StrategyConfig>) => void;
  compact?: boolean;
}

export function StrategyControls({ strategy, onChange, compact = false }: StrategyControlsProps) {
  return (
    <div className={compact ? "strategy-controls strategy-controls--compact" : "strategy-controls"}>
      <SliderControl
        label="最低准入分"
        value={strategy.minApprovalScore}
        min={500}
        max={760}
        step={5}
        display={String(strategy.minApprovalScore)}
        onChange={(value) => onChange({ minApprovalScore: value })}
      />
      <SliderControl
        label="最大 DTI"
        value={strategy.maxDti}
        min={0.3}
        max={0.65}
        step={0.01}
        display={formatPercent(strategy.maxDti, 0)}
        onChange={(value) => onChange({ maxDti: value })}
      />
      <NumberControl
        label="历史逾期次数"
        value={strategy.maxOverdueCount}
        min={0}
        max={6}
        step={1}
        onChange={(value) => onChange({ maxOverdueCount: value })}
      />
      <NumberControl
        label="近12个月逾期天数"
        value={strategy.maxOverdueDays12m}
        min={0}
        max={90}
        step={5}
        onChange={(value) => onChange({ maxOverdueDays12m: value })}
      />
      <NumberControl
        label="征信查询次数"
        value={strategy.maxCreditInquiryCount}
        min={2}
        max={14}
        step={1}
        onChange={(value) => onChange({ maxCreditInquiryCount: value })}
      />
      {!compact ? (
        <NumberControl
          label="最低月收入"
          value={strategy.minMonthlyIncome}
          min={2000}
          max={9000}
          step={500}
          onChange={(value) => onChange({ minMonthlyIncome: value })}
        />
      ) : null}
      <div className="review-band">
        <span>人工复核区间</span>
        <div>
          <input
            aria-label="人工复核分数下限"
            type="number"
            value={strategy.reviewScoreLowerBound}
            min={460}
            max={strategy.reviewScoreUpperBound - 5}
            step={5}
            onChange={(event) =>
              onChange({ reviewScoreLowerBound: Number(event.currentTarget.value) })
            }
          />
          <input
            aria-label="人工复核分数上限"
            type="number"
            value={strategy.reviewScoreUpperBound}
            min={strategy.reviewScoreLowerBound + 5}
            max={760}
            step={5}
            onChange={(event) =>
              onChange({ reviewScoreUpperBound: Number(event.currentTarget.value) })
            }
          />
        </div>
      </div>
      <SliderControl
        label="授信额度系数"
        value={strategy.limitMultiplier}
        min={0.7}
        max={1.8}
        step={0.05}
        display={`${strategy.limitMultiplier.toFixed(2)}x`}
        onChange={(value) => onChange({ limitMultiplier: value })}
      />
      <SliderControl
        label="风险定价利率"
        value={strategy.riskBasedInterestRate}
        min={0.08}
        max={0.24}
        step={0.005}
        display={formatPercent(strategy.riskBasedInterestRate, 1)}
        onChange={(value) => onChange({ riskBasedInterestRate: value })}
      />
    </div>
  );
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="control">
      <span>
        {label}
        <strong>{display}</strong>
      </span>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </label>
  );
}

function NumberControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="number-control">
      <span>{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </label>
  );
}
