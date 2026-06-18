import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Decision, DecisionedApplicant, SimulationResult } from "../domain/types";
import {
  formatCurrencyWan,
  formatMonthlyIncome,
  formatNumber,
  formatPercent,
} from "../ui/formatters";
import {
  assetTagLabel,
  channelLabel,
  decisionLabel,
  occupationLabel,
  regionLabel,
} from "../ui/labels";

interface ApplicationReviewProps {
  simulation: SimulationResult;
  selectedApplicant: DecisionedApplicant;
  onSelectApplicant: (applicantId: string) => void;
}

const decisionFilters: Array<Decision | "All"> = [
  "All",
  "Approved",
  "Reduced Approval",
  "Manual Review",
  "Rejected",
];

export function ApplicationReview({
  simulation,
  selectedApplicant,
  onSelectApplicant,
}: ApplicationReviewProps) {
  const [query, setQuery] = useState("");
  const [decisionFilter, setDecisionFilter] = useState<Decision | "All">("All");

  const filteredApplicants = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return simulation.applicants
      .filter((applicant) =>
        decisionFilter === "All" ? true : applicant.decision === decisionFilter,
      )
      .filter((applicant) =>
        normalized
          ? [
              applicant.applicantId,
              regionLabel[applicant.region],
              channelLabel[applicant.channel],
              occupationLabel[applicant.occupation],
              applicant.riskGrade,
              applicant.decision,
              applicant.primaryReason,
            ]
              .join(" ")
              .toLowerCase()
              .includes(normalized)
          : true,
      )
      .slice(0, 80);
  }, [decisionFilter, query, simulation.applicants]);

  return (
    <div className="review-layout">
      <section className="panel review-list">
        <div className="review-toolbar">
          <label className="search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="搜索申请人、地区、渠道"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
          </label>
          <div className="template-actions" aria-label="Decision filter">
            {decisionFilters.map((filter) => (
              <button
                className={filter === decisionFilter ? "segment-button is-active" : "segment-button"}
                type="button"
                key={filter}
                onClick={() => setDecisionFilter(filter)}
              >
                {filter === "All" ? "全部" : decisionLabel[filter]}
              </button>
            ))}
          </div>
        </div>
        <div className="table-wrap review-table-wrap">
          <table className="data-table data-table--interactive">
            <thead>
              <tr>
                <th>申请人 ID</th>
                <th>月收入</th>
                <th>DTI</th>
                <th>评分</th>
                <th>等级</th>
                <th>审批结果</th>
                <th>建议额度</th>
                <th>原因码</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplicants.map((applicant) => (
                <tr
                  key={applicant.applicantId}
                  className={applicant.applicantId === selectedApplicant.applicantId ? "is-selected" : ""}
                  onClick={() => onSelectApplicant(applicant.applicantId)}
                >
                  <td>{applicant.applicantId}</td>
                  <td>{formatMonthlyIncome(applicant.monthlyIncome)}</td>
                  <td>{formatPercent(applicant.dti, 0)}</td>
                  <td>{applicant.score}</td>
                  <td>{applicant.riskGrade}</td>
                  <td>
                    <span className={`decision-badge decision-badge--${slug(applicant.decision)}`}>
                      {decisionLabel[applicant.decision]}
                    </span>
                  </td>
                  <td>{formatCurrencyWan(applicant.approvedLimit)}</td>
                  <td>{applicant.reasonCodes[0] ?? "PASS"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ApplicantDetail applicant={selectedApplicant} />
    </div>
  );
}

function ApplicantDetail({ applicant }: { applicant: DecisionedApplicant }) {
  return (
    <aside className="panel applicant-detail">
      <div className="applicant-detail__header">
        <div>
          <h2>{applicant.applicantId}</h2>
          <p>
            {channelLabel[applicant.channel]} · {regionLabel[applicant.region]}
          </p>
        </div>
        <span className={`decision-badge decision-badge--${slug(applicant.decision)}`}>
          {decisionLabel[applicant.decision]}
        </span>
      </div>

      <div className="detail-kpis">
        <DetailKpi label="评分" value={String(applicant.score)} />
        <DetailKpi label="风险等级" value={applicant.riskGrade} />
        <DetailKpi label="PD" value={formatPercent(applicant.probabilityOfDefault)} />
        <DetailKpi label="建议额度" value={formatCurrencyWan(applicant.approvedLimit)} />
      </div>

      <section className="detail-section">
        <h3>基础信息</h3>
        <dl className="definition-grid">
          <div>
            <dt>年龄</dt>
            <dd>{applicant.age}</dd>
          </div>
          <div>
            <dt>职业类型</dt>
            <dd>{occupationLabel[applicant.occupation]}</dd>
          </div>
          <div>
            <dt>月收入</dt>
            <dd>{formatMonthlyIncome(applicant.monthlyIncome)}</dd>
          </div>
          <div>
            <dt>申请金额</dt>
            <dd>{formatCurrencyWan(applicant.requestedAmount)}</dd>
          </div>
          <div>
            <dt>资产标签</dt>
            <dd>{assetTagLabel[applicant.assetTag]}</dd>
          </div>
          <div>
            <dt>现有月负债</dt>
            <dd>{formatCurrencyWan(applicant.existingDebt)}</dd>
          </div>
        </dl>
      </section>

      <section className="detail-section">
        <h3>命中规则与原因码</h3>
        <div className="rule-list">
          {applicant.hitRules.length > 0 ? (
            applicant.hitRules.map((rule) => (
              <span className="rule-chip" key={`${rule.code}-${rule.label}`}>
                {rule.code} · {rule.label}
              </span>
            ))
          ) : (
            <span className="rule-chip">PASS · 符合评分和策略阈值</span>
          )}
        </div>
      </section>

      <section className="detail-section">
        <h3>评分贡献</h3>
        <div className="contribution-list">
          {applicant.scoreContributions.slice(0, 7).map((item) => (
            <div className="contribution-row" key={`${item.label}-${item.detail}`}>
              <span>{item.label}</span>
              <strong className={item.value >= 0 ? "positive" : "negative"}>
                {item.value >= 0 ? "+" : ""}
                {item.value}
              </strong>
            </div>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <h3>预期收益与风险</h3>
        <dl className="definition-grid">
          <div>
            <dt>预期收入</dt>
            <dd>{formatCurrencyWan(applicant.expectedRevenue)}</dd>
          </div>
          <div>
            <dt>预期损失</dt>
            <dd>{formatCurrencyWan(applicant.expectedLoss)}</dd>
          </div>
          <div>
            <dt>预期利润</dt>
            <dd>{formatCurrencyWan(applicant.expectedProfit)}</dd>
          </div>
          <div>
            <dt>征信查询次数</dt>
            <dd>{formatNumber(applicant.creditInquiryCount)}</dd>
          </div>
          <div>
            <dt>历史逾期次数</dt>
            <dd>{formatNumber(applicant.overdueCount)}</dd>
          </div>
          <div>
            <dt>近12个月最大逾期天数</dt>
            <dd>{formatNumber(applicant.maxOverdueDays12m)}</dd>
          </div>
        </dl>
      </section>
    </aside>
  );
}

function DetailKpi({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function slug(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "-");
}
