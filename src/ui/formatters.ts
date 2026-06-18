import type { MetricDelta } from "../domain/types";

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatCurrency(value: number): string {
  const absolute = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (absolute >= 1_000_000) {
    return `${sign}¥${(absolute / 1_000_000).toFixed(2)}百万`;
  }
  if (absolute >= 10_000) {
    return `${sign}¥${(absolute / 10_000).toFixed(1)}万`;
  }
  return `${sign}¥${Math.round(absolute).toLocaleString()}`;
}

export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString();
}

export function formatDelta(
  metric: MetricDelta,
  formatter: (value: number) => string,
): string {
  if (metric.delta === 0) return "无变化";
  const sign = metric.delta > 0 ? "+" : "";
  return `${sign}${formatter(metric.delta)}`;
}
