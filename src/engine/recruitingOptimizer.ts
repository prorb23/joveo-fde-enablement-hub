import { ChannelPerformance, RecruitingScenario } from '../types/joveo';

export interface ChannelForecast {
  channel: ChannelPerformance['channel'];
  spendUsd: number;
  clicks: number;
  applies: number;
  hires: number;
  cpaUsd: number;
  cphUsd: number;
}

export interface FunnelForecastSummary {
  channels: ChannelForecast[];
  totalSpendUsd: number;
  totalClicks: number;
  totalApplies: number;
  totalHires: number;
  blendedCpaUsd: number;
  blendedCphUsd: number;
  targetHitPct: number;
}

/**
 * Simulates Joveo's click-to-hire programmatic recruiting funnel for a given scenario
 * and optional weight overrides.
 */
export function simulateRecruitingFunnel(
  scenario: RecruitingScenario,
  budgetOverrideUsd?: number,
): FunnelForecastSummary {
  const budget = budgetOverrideUsd ?? scenario.monthlyBudgetUsd;
  const totalWeight = scenario.channels.reduce((acc, c) => acc + c.weightPct, 0) || 1;

  let totalClicks = 0;
  let totalApplies = 0;
  let totalHires = 0;

  const channels: ChannelForecast[] = scenario.channels.map((ch) => {
    const normalizedShare = ch.weightPct / totalWeight;
    const spendUsd = Math.round(budget * normalizedShare);
    const clicks = Math.round(spendUsd / Math.max(0.05, ch.cpcUsd));
    const applies = Math.round(clicks * (ch.applyRatePct / 100));
    const hires = Math.max(0, Math.round(applies * (ch.hireRatePct / 100)));
    const cpaUsd = applies > 0 ? Number((spendUsd / applies).toFixed(2)) : 0;
    const cphUsd = hires > 0 ? Number((spendUsd / hires).toFixed(2)) : 0;

    totalClicks += clicks;
    totalApplies += applies;
    totalHires += hires;

    return {
      channel: ch.channel,
      spendUsd,
      clicks,
      applies,
      hires,
      cpaUsd,
      cphUsd,
    };
  });

  return {
    channels,
    totalSpendUsd: budget,
    totalClicks,
    totalApplies,
    totalHires,
    blendedCpaUsd: totalApplies > 0 ? Number((budget / totalApplies).toFixed(2)) : 0,
    blendedCphUsd: totalHires > 0 ? Number((budget / totalHires).toFixed(2)) : 0,
    targetHitPct: Math.round((totalHires / Math.max(1, scenario.targetHires)) * 100),
  };
}

/**
 * Auto-optimizes channel weights by shifting budget toward channels with the highest
 * hires-per-dollar yield while keeping every channel >= 5% for reach diversity.
 */
export function autoOptimizeChannelWeights(
  scenario: RecruitingScenario,
): RecruitingScenario {
  const yields = scenario.channels.map((c) => {
    const hiresPerDollar =
      (1 / Math.max(0.05, c.cpcUsd)) *
      (c.applyRatePct / 100) *
      (c.hireRatePct / 100);
    return hiresPerDollar;
  });

  const sumYield = yields.reduce((a, b) => a + b, 0) || 1;
  const rawWeights = yields.map((y) => Math.max(5, Math.round((y / sumYield) * 100)));
  const diff = 100 - rawWeights.reduce((a, b) => a + b, 0);
  rawWeights[0] += diff;

  return {
    ...scenario,
    channels: scenario.channels.map((c, idx) => ({
      ...c,
      weightPct: rawWeights[idx],
    })),
  };
}
