import { useState } from 'react';
import { Cpu, Megaphone, Sparkles } from 'lucide-react';
import {
  AGENT_PIPELINE_TRACES,
  AUTHOR_PROFILE,
  OUTREACH_METRICS_48H,
} from '../data/sprintTelemetry';
import { computeRoutingEfficiency, overrideStageModel } from '../engine/costRouterEngine';
import { AgentTaskTrace, ModelTier } from '../types/joveo';

const MODEL_OPTIONS: { id: ModelTier; label: string }[] = [
  { id: 'flash_lite', label: 'Flash-Lite' },
  { id: 'flash', label: 'Flash' },
  { id: 'pro', label: 'Pro / Hydrogen' },
];

export function SprintTelemetryTab() {
  const [traces, setTraces] = useState<AgentTaskTrace[]>(AGENT_PIPELINE_TRACES);
  const efficiency = computeRoutingEfficiency(traces);

  const handleModelChange = (traceId: string, model: ModelTier) => {
    setTraces((prev) => overrideStageModel(prev, traceId, model));
  };

  return (
    <div className="space-y-6">
      {/* 48h Proof-of-Work Hero */}
      <div className="rounded-lg border border-[#EAEAEA] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#666666]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              48-Hour Forward-Deployed Sprint
            </div>
            <h2 className="mt-2.5 text-xl font-semibold tracking-[-0.03em] text-[#171717] sm:text-2xl">
              900+ Impressions &amp; 19 Startup Builds at {efficiency.dailyQuotaUsedPct}% Daily Quota
            </h2>
            <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#4D4D4D] sm:text-sm">
              Built a research, carousel, caption &amp; SEO pipeline driving{' '}
              <span className="font-semibold text-[#171717]">
                {AUTHOR_PROFILE.totalImpressions48h} impressions
              </span>{' '}
              across LinkedIn &amp; Instagram, then orchestrated 7 subagent stages to scrape,
              analyze, ideate, test, and ship{' '}
              <span className="font-semibold text-[#171717]">19 startup feature copies</span> with
              tailored apply emails — saving{' '}
              <span className="font-semibold text-[#0070F3]">{efficiency.savingsPct}%</span>{' '}
              compute cost via model routing.
            </p>
          </div>
          <button
            onClick={() => setTraces(AGENT_PIPELINE_TRACES)}
            className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#171717] transition hover:border-[#D4D4D4]"
          >
            Reset Optimal Routing
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
              Daily Quota Used
            </div>
            <div className="mt-1 text-2xl font-semibold tracking-tight text-[#171717]">
              {efficiency.dailyQuotaUsedPct}%
            </div>
            <div className="mt-0.5 text-xs text-[#666666]">19% headroom preserved</div>
          </div>
          <div className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
              Savings vs All-Pro
            </div>
            <div className="mt-1 text-2xl font-semibold tracking-tight text-[#0070F3]">
              {efficiency.savingsPct}%
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-[#666666]">
              ${efficiency.routedCostUsd} vs ${efficiency.allProBaselineCostUsd}
            </div>
          </div>
          <div className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
              Prompt Cache Hit
            </div>
            <div className="mt-1 text-2xl font-semibold tracking-tight text-[#171717]">
              {efficiency.avgCacheHitPct}%
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-[#666666]">
              {efficiency.avgLatencyMs}ms avg latency
            </div>
          </div>
          <div className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
              48h Impressions
            </div>
            <div className="mt-1 text-2xl font-semibold tracking-tight text-[#171717]">
              {AUTHOR_PROFILE.totalImpressions48h}+
            </div>
            <div className="mt-0.5 text-xs text-[#666666]">LinkedIn + Instagram</div>
          </div>
        </div>
      </div>

      {/* Outreach & Carousel Engine Breakdown */}
      <div className="rounded-lg border border-[#EAEAEA] bg-white p-5">
        <div className="mb-4 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
          <Megaphone className="h-3.5 w-3.5 text-[#171717]" />
          Storytelling, Carousel Engine &amp; SEO Outreach (2-Day Funnel)
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OUTREACH_METRICS_48H.map((m) => (
            <div
              key={m.platform}
              className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#171717]">{m.platform}</span>
                <span className="rounded border border-[#EAEAEA] bg-white px-2 py-0.5 font-mono text-[10px] text-[#666666]">
                  {m.artifactsShipped} shipped
                </span>
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-[#171717]">
                {m.impressions}
              </div>
              <div className="text-[11px] text-[#666666]">
                {m.interactions} direct engagements
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4D4D4D]">{m.highlight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Multi-Subagent Model Router */}
      <div className="rounded-lg border border-[#EAEAEA] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
            <Cpu className="h-3.5 w-3.5 text-[#171717]" />
            Multi-Subagent Model Router (Cost Optimization)
          </div>
          <span className="text-xs text-[#666666]">
            Toggle any stage&apos;s model tier to recalculate compute cost
          </span>
        </div>

        <div className="space-y-2">
          {traces.map((trace, idx) => (
            <div
              key={trace.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded border border-[#EAEAEA] bg-white font-mono text-xs font-medium text-[#171717]">
                  {idx + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0070F3]">
                      {trace.stage}
                    </span>
                    <span className="text-sm font-medium text-[#171717]">{trace.role}</span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-3 font-mono text-[11px] text-[#666666]">
                    <span>{(trace.tokensUsed / 1000).toFixed(0)}k tokens</span>
                    <span>{trace.latencyMs}ms</span>
                    <span>{Math.round(trace.cacheHitRate * 100)}% cache</span>
                    <span>{trace.tasksCompleted} tasks</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {MODEL_OPTIONS.map((opt) => {
                  const active = trace.model === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleModelChange(trace.id, opt.id)}
                      className={`rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium transition ${
                        active
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-[#EAEAEA] bg-white text-[#666666] hover:border-[#D4D4D4] hover:text-[#171717]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3.5 py-2.5 text-xs text-[#4D4D4D]">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0070F3]" />
          <span>
            Aligned with Joveo JD: &ldquo;picking the right model for each task, prompt caching,
            token budgets and keeping latency in check.&rdquo;
          </span>
        </div>
      </div>
    </div>
  );
}
