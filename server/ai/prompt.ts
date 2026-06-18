import type { AIAnalysisRequest } from "../../src/ai/types";

export const AI_ANALYSIS_SYSTEM_PROMPT = `你是零售信贷组合策略分析助手。所有输入均为模拟数据。
只使用提供的聚合指标，用简体中文输出，不得推断或评价单个申请人。
说明通过率、坏账率、预期损失、预期利润和风险暴露之间的权衡。
建议必须有输入数据依据，最多三条，不得承诺结果，不得虚构精确影响值。
只返回合法 JSON，不要使用 Markdown 或代码块。JSON 结构必须为：
{"summary":"string","keyRisks":["string"],"tradeoffs":["string"],"recommendations":[{"title":"string","rationale":"string","expectedDirection":"string"}],"disclaimer":"string"}`;

export function buildProviderMessages(request: AIAnalysisRequest) {
  return [
    { role: "system" as const, content: AI_ANALYSIS_SYSTEM_PROMPT },
    {
      role: "user" as const,
      content: `请分析以下组合策略聚合数据：\n${JSON.stringify(request)}`,
    },
  ];
}
