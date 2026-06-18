import type { LucideIcon } from "lucide-react";
import type { MetricDelta } from "../domain/types";
import { formatDelta } from "../ui/formatters";

interface MetricCardProps {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  tone?: "blue" | "green" | "amber" | "red" | "slate";
  delta?: MetricDelta;
  deltaFormatter?: (value: number) => string;
  invertGoodBad?: boolean;
}

export function MetricCard({
  label,
  value,
  caption,
  icon: Icon,
  tone = "slate",
  delta,
  deltaFormatter,
  invertGoodBad = false,
}: MetricCardProps) {
  const trendTone = delta
    ? delta.direction === "flat"
      ? "flat"
      : delta.direction === "up" !== invertGoodBad
        ? "up"
        : "down"
    : "flat";

  return (
    <section className={`metric-card metric-card--${tone}`}>
      <div className="metric-card__top">
        <span className="metric-card__icon">
          <Icon size={18} />
        </span>
        {delta && deltaFormatter ? (
          <span className={`metric-card__delta metric-card__delta--${trendTone}`}>
            {formatDelta(delta, deltaFormatter)}
          </span>
        ) : null}
      </div>
      <div>
        <p className="metric-card__label">{label}</p>
        <strong className="metric-card__value">{value}</strong>
        <p className="metric-card__caption">{caption}</p>
      </div>
    </section>
  );
}
