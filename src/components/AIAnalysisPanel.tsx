import { AlertCircle, BrainCircuit, RefreshCw } from "lucide-react";
import { useState } from "react";
import {
  AIClientError,
  requestAIAnalysis,
} from "../ai/client";
import type { AIAnalysisRequest, AIAnalysisResponse } from "../ai/types";
import { MarkdownText } from "./MarkdownText";

interface AIAnalysisPanelProps {
  payload: AIAnalysisRequest;
  strategyFingerprint: string;
  analyze?: (payload: AIAnalysisRequest) => Promise<AIAnalysisResponse>;
}

type PanelStatus = "idle" | "loading" | "success" | "not-configured" | "error";

export function AIAnalysisPanel({
  payload,
  strategyFingerprint,
  analyze = requestAIAnalysis,
}: AIAnalysisPanelProps) {
  const [status, setStatus] = useState<PanelStatus>("idle");
  const [response, setResponse] = useState<AIAnalysisResponse | null>(null);
  const [lastFingerprint, setLastFingerprint] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const isStale = response !== null && lastFingerprint !== strategyFingerprint;

  const handleGenerate = async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const nextResponse = await analyze(payload);
      setResponse(nextResponse);
      setLastFingerprint(strategyFingerprint);
      setStatus("success");
    } catch (error) {
      if (error instanceof AIClientError && error.code === "AI_NOT_CONFIGURED") {
        setStatus("not-configured");
      } else {
        setStatus("error");
      }
      setErrorMessage(error instanceof Error ? error.message : "AI 分析暂时不可用");
    }
  };

  return (
    <section className="panel ai-analysis" aria-labelledby="ai-analysis-title">
      <div className="ai-analysis__header">
        <div className="ai-analysis__title">
          <span className="ai-analysis__icon" aria-hidden="true">
            <BrainCircuit size={19} />
          </span>
          <div>
            <h2 id="ai-analysis-title">AI 策略分析</h2>
            <p>基于当前组合指标与基准差异生成，不包含逐笔申请数据</p>
          </div>
        </div>
        <div className="ai-analysis__actions">
          {isStale ? <span className="ai-analysis__stale">数据已变化</span> : null}
          <button
            className="ai-analysis__button"
            type="button"
            onClick={handleGenerate}
            disabled={status === "loading"}
          >
            <RefreshCw size={15} className={status === "loading" ? "is-spinning" : ""} />
            {status === "loading"
              ? "正在分析"
              : response
                ? "重新生成"
                : "生成 AI 分析"}
          </button>
        </div>
      </div>

      {status === "not-configured" ? (
        <StatusMessage
          title="AI 服务未配置"
          message={errorMessage || "请在服务端配置 AI_BASE_URL、AI_API_KEY 和 AI_MODEL。"}
        />
      ) : null}
      {status === "error" ? (
        <StatusMessage title="分析生成失败" message={errorMessage} />
      ) : null}
      {!response && status === "idle" ? (
        <div className="ai-analysis__empty">
          <strong>尚未生成分析</strong>
          <span>AI 将解释风险收益权衡、风险集中度，并给出最多 3 条参数建议。</span>
        </div>
      ) : null}
      {!response && status === "loading" ? (
        <div className="ai-analysis__empty" role="status">
          <strong>正在分析当前策略</strong>
          <span>正在整理组合指标、基准差异与渠道表现。</span>
        </div>
      ) : null}
      {response ? <AnalysisResult response={response} /> : null}
    </section>
  );
}

function AnalysisResult({ response }: { response: AIAnalysisResponse }) {
  const { analysis } = response;
  return (
    <>
      <div className="ai-analysis__grid">
        <div className="ai-analysis__section">
          <h3>执行摘要</h3>
          <MarkdownText className="ai-analysis__markdown" children={analysis.summary} />
        </div>
        <div className="ai-analysis__section">
          <h3>关键风险</h3>
          <TextList items={analysis.keyRisks} emptyText="未识别到显著风险集中。" />
          <h3 className="ai-analysis__subheading">收益权衡</h3>
          <TextList items={analysis.tradeoffs} emptyText="未识别到显著权衡变化。" />
        </div>
        <div className="ai-analysis__section">
          <h3>参数建议</h3>
          {analysis.recommendations.length > 0 ? (
            <div className="ai-analysis__recommendations">
              {analysis.recommendations.map((recommendation) => (
                <div key={`${recommendation.title}-${recommendation.expectedDirection}`}>
                  <MarkdownText
                    className="ai-analysis__recommendation-title"
                    children={recommendation.title}
                  />
                  <MarkdownText
                    className="ai-analysis__markdown"
                    children={recommendation.rationale}
                  />
                  <MarkdownText
                    className="ai-analysis__recommendation-direction"
                    children={recommendation.expectedDirection}
                  />
                </div>
              ))}
            </div>
          ) : (
            <p>当前数据不足以支持明确的参数调整建议。</p>
          )}
        </div>
      </div>
      <div className="ai-analysis__footer">
        <MarkdownText
          className="ai-analysis__disclaimer"
          children={analysis.disclaimer}
        />
        <span>
          {response.model} · {new Date(response.generatedAt).toLocaleString("zh-CN")}
        </span>
      </div>
    </>
  );
}

function TextList({ items, emptyText }: { items: string[]; emptyText: string }) {
  if (items.length === 0) return <p>{emptyText}</p>;
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>
          <MarkdownText className="ai-analysis__markdown" children={item} />
        </li>
      ))}
    </ul>
  );
}

function StatusMessage({ title, message }: { title: string; message: string }) {
  return (
    <div className="ai-analysis__status" role="alert">
      <AlertCircle size={17} />
      <div>
        <strong>{title}</strong>
        <span>{message}</span>
      </div>
    </div>
  );
}
