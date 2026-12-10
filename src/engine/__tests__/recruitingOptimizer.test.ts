import { describe, it, expect } from 'vitest';
import {
  autoOptimizeChannelWeights,
  simulateRecruitingFunnel,
} from '../recruitingOptimizer';
import { RECRUITING_SCENARIOS } from '../../data/sprintTelemetry';

describe('recruitingOptimizer', () => {
  it('simulates click-to-hire funnel totals accurately', () => {
    const scen = RECRUITING_SCENARIOS[0];
    const forecast = simulateRecruitingFunnel(scen);
    expect(forecast.totalSpendUsd).toBe(scen.monthlyBudgetUsd);
    expect(forecast.totalClicks).toBeGreaterThan(0);
    expect(forecast.totalApplies).toBeGreaterThan(0);
    expect(forecast.totalHires).toBeGreaterThan(0);
    expect(forecast.blendedCphUsd).toBeGreaterThan(0);
  });

  it('auto-optimizes weights to improve total hires while summing to 100%', () => {
    const scen = RECRUITING_SCENARIOS[0];
    const before = simulateRecruitingFunnel(scen);
    const optimizedScen = autoOptimizeChannelWeights(scen);
    const weightSum = optimizedScen.channels.reduce((a, c) => a + c.weightPct, 0);
    const after = simulateRecruitingFunnel(optimizedScen);

    expect(weightSum).toBe(100);
    expect(after.totalHires).toBeGreaterThanOrEqual(before.totalHires);
  });
});
