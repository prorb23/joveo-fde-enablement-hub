import { describe, it, expect } from 'vitest';
import { computeRoutingEfficiency, overrideStageModel } from '../costRouterEngine';
import { AGENT_PIPELINE_TRACES } from '../../data/sprintTelemetry';

describe('costRouterEngine', () => {
  it('computes significant savings vs all-pro baseline and ~81% daily quota', () => {
    const summary = computeRoutingEfficiency(AGENT_PIPELINE_TRACES);
    expect(summary.totalTokens).toBe(1_510_000);
    expect(summary.dailyQuotaUsedPct).toBe(81);
    expect(summary.savingsPct).toBeGreaterThan(50);
    expect(summary.routedCostUsd).toBeLessThan(summary.allProBaselineCostUsd);
  });

  it('overrides a stage model and increases cost when upgraded to pro', () => {
    const base = computeRoutingEfficiency(AGENT_PIPELINE_TRACES);
    const upgradedTraces = overrideStageModel(AGENT_PIPELINE_TRACES, 'trace-ui', 'pro');
    const upgraded = computeRoutingEfficiency(upgradedTraces);
    expect(upgraded.routedCostUsd).toBeGreaterThan(base.routedCostUsd);
  });

  it('handles empty traces gracefully', () => {
    const empty = computeRoutingEfficiency([]);
    expect(empty.totalTokens).toBe(0);
    expect(empty.savingsPct).toBe(0);
  });
});
