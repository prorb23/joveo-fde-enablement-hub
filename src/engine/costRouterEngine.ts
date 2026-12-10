import { AgentTaskTrace, ModelTier } from '../types/joveo';

/**
 * Relative cost per 1M tokens (USD-equivalent normalized units) per model tier.
 */
export const MODEL_COST_PER_1M_TOKENS: Record<ModelTier, number> = {
  flash_lite: 0.1,
  flash: 0.35,
  pro: 2.5,
};

export interface BudgetSummary {
  totalTokens: number;
  routedCostUsd: number;
  allProBaselineCostUsd: number;
  savingsPct: number;
  avgCacheHitPct: number;
  avgLatencyMs: number;
  dailyQuotaUsedPct: number;
}

/**
 * Computes token, cost, latency, and savings metrics for a multi-subagent trace list
 * compared against running every stage on the `pro` tier.
 */
export function computeRoutingEfficiency(
  traces: AgentTaskTrace[],
  dailyQuotaCapTokens = 1_864_200,
): BudgetSummary {
  if (traces.length === 0) {
    return {
      totalTokens: 0,
      routedCostUsd: 0,
      allProBaselineCostUsd: 0,
      savingsPct: 0,
      avgCacheHitPct: 0,
      avgLatencyMs: 0,
      dailyQuotaUsedPct: 0,
    };
  }

  let totalTokens = 0;
  let routedCostUsd = 0;
  let cacheWeighted = 0;
  let totalLatency = 0;

  for (const t of traces) {
    totalTokens += t.tokensUsed;
    const effectiveTokens = t.tokensUsed * (1 - t.cacheHitRate * 0.5);
    routedCostUsd += (effectiveTokens / 1_000_000) * MODEL_COST_PER_1M_TOKENS[t.model];
    cacheWeighted += t.cacheHitRate;
    totalLatency += t.latencyMs;
  }

  const allProBaselineCostUsd =
    (totalTokens / 1_000_000) * MODEL_COST_PER_1M_TOKENS.pro;
  const savingsPct =
    allProBaselineCostUsd > 0
      ? Math.round(((allProBaselineCostUsd - routedCostUsd) / allProBaselineCostUsd) * 100)
      : 0;

  const dailyQuotaUsedPct = Math.min(
    100,
    Math.round((totalTokens / Math.max(1, dailyQuotaCapTokens)) * 100),
  );

  return {
    totalTokens,
    routedCostUsd: Number(routedCostUsd.toFixed(2)),
    allProBaselineCostUsd: Number(allProBaselineCostUsd.toFixed(2)),
    savingsPct,
    avgCacheHitPct: Math.round((cacheWeighted / traces.length) * 100),
    avgLatencyMs: Math.round(totalLatency / traces.length),
    dailyQuotaUsedPct,
  };
}

/**
 * Switches a specific stage's model tier and returns an updated trace array.
 */
export function overrideStageModel(
  traces: AgentTaskTrace[],
  traceId: string,
  nextModel: ModelTier,
): AgentTaskTrace[] {
  return traces.map((t) => (t.id === traceId ? { ...t, model: nextModel } : t));
}
