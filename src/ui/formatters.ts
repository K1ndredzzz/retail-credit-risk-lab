import type { MetricDelta } from "../domain/types";

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatCurrencyWan(value: number): string {
  const amount = Math.abs(value) / 10_000;
  const digits = amount < 10 ? 2 : 1;
  const formatted = amount.toLocaleString("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${value < 0 ? "-" : ""}¥${formatted} 万`;
}

export function formatMonthlyIncome(value: number): string {
  return `¥${Math.round(value).toLocaleString("zh-CN")}/月`;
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
