import type { CSSProperties } from "react";
import type { DistributionPoint, SegmentPerformance } from "../domain/types";
import { formatCurrencyWan, formatNumber, formatPercent } from "../ui/formatters";
import { decisionLabel, segmentLabel } from "../ui/labels";

const gradeColors: Record<string, string> = {
  A: "#138a62",
  B: "#2aa889",
  C: "#2f7ed8",
  D: "#f59e0b",
  E: "#df4c43",
};

const decisionColors: Record<string, string> = {
  Approved: "#138a62",
  "Reduced Approval": "#2f7ed8",
  "Manual Review": "#f59e0b",
  Rejected: "#df4c43",
};

interface BarListProps {
  title: string;
  data: DistributionPoint[];
  palette?: Record<string, string>;
  maxItems?: number;
  labelFormatter?: (label: string) => string;
}

export function BarList({ title, data, palette = {}, maxItems, labelFormatter }: BarListProps) {
  const rows = maxItems ? data.slice(0, maxItems) : data;

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>{title}</h2>
      </div>
      <div className="bar-list">
        {rows.map((item) => (
          <div className="bar-row" key={item.label}>
            <div className="bar-row__meta">
              <span>{labelFormatter ? labelFormatter(item.label) : item.label}</span>
              <strong>{formatNumber(item.count)}</strong>
            </div>
            <div className="bar-row__track" aria-hidden="true">
              <span
                className="bar-row__fill"
                style={
                  {
                    width: `${Math.max(2, item.share * 100)}%`,
                    backgroundColor: palette[item.label] ?? "#2f7ed8",
                  } as CSSProperties
                }
              />
            </div>
            <span className="bar-row__share">{formatPercent(item.share)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DonutPanel({ title, data }: { title: string; data: DistributionPoint[] }) {
  let cursor = 0;
  const stops = data
    .map((item) => {
      const start = cursor;
      cursor += item.share * 100;
      return `${decisionColors[item.label] ?? "#64748b"} ${start}% ${cursor}%`;
    })
    .join(", ");

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>{title}</h2>
      </div>
      <div className="donut-layout">
        <div
          className="donut"
          style={{ background: `conic-gradient(${stops})` }}
          role="img"
          aria-label={title}
        >
          <span>{formatPercent(data[0]?.share ?? 0, 0)}</span>
        </div>
        <div className="legend-list">
          {data.map((item) => (
            <div className="legend-row" key={item.label}>
              <span
                className="legend-dot"
                style={{ backgroundColor: decisionColors[item.label] ?? "#64748b" }}
              />
          <span>{decisionLabel[item.label as keyof typeof decisionLabel] ?? item.label}</span>
          <strong>{formatPercent(item.share)}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SegmentTable({
  title,
  rows,
}: {
  title: string;
  rows: SegmentPerformance[];
}) {
  return (
    <section className="panel panel--wide">
      <div className="panel__header">
        <h2>{title}</h2>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>分组</th>
              <th>申请数</th>
              <th>通过率</th>
              <th>预计坏账率</th>
              <th>风险暴露</th>
              <th>预期利润</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.segment}>
                <td>{segmentLabel(row.segment)}</td>
                <td>{formatNumber(row.applicants)}</td>
                <td>{formatPercent(row.approvalRate)}</td>
                <td>{formatPercent(row.badRate)}</td>
                <td>{formatCurrencyWan(row.exposure)}</td>
                <td>{formatCurrencyWan(row.expectedProfit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function SensitivityChart({
  title,
  rows,
  xFormatter,
}: {
  title: string;
  rows: Array<{
    value: number;
    approvalRate: number;
    badRate: number;
    expectedProfit: number;
  }>;
  xFormatter: (value: number) => string;
}) {
  const maxProfit = Math.max(...rows.map((row) => row.expectedProfit), 1);
  const minProfit = Math.min(...rows.map((row) => row.expectedProfit), 0);
  const span = Math.max(maxProfit - minProfit, 1);

  const points = rows
    .map((row, index) => {
      const x = (index / Math.max(rows.length - 1, 1)) * 100;
      const y = 88 - ((row.expectedProfit - minProfit) / span) * 70;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>{title}</h2>
      </div>
      <svg className="sensitivity-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline points={points} fill="none" stroke="#138a62" strokeWidth="3" />
        {rows.map((row, index) => {
          const x = (index / Math.max(rows.length - 1, 1)) * 100;
          const y = 88 - ((row.expectedProfit - minProfit) / span) * 70;
          return <circle key={row.value} cx={x} cy={y} r="2.2" fill="#0f766e" />;
        })}
      </svg>
      <div className="sensitivity-axis">
        <span>{xFormatter(rows[0].value)}</span>
        <span>{xFormatter(rows[rows.length - 1].value)}</span>
      </div>
      <div className="sensitivity-summary">
        {rows.map((row) => (
          <span key={row.value}>
            {xFormatter(row.value)} · {formatPercent(row.approvalRate, 0)} ·{" "}
            {formatPercent(row.badRate, 1)}
          </span>
        ))}
      </div>
    </section>
  );
}

export { decisionColors, gradeColors };
