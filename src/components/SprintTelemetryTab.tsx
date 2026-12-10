import { useState } from 'react';
import { Cpu, Flame, Megaphone, Sparkles, Zap } from 'lucide-react';
import {
  AGENT_PIPELINE_TRACES,
  AUTHOR_PROFILE,
  OUTREACH_METRICS_48H,
} from '../data/sprintTelemetry';
import { computeRoutingEfficiency, overrideStageModel } from '../engine/costRouterEngine';
import { AgentTaskTrace, ModelTier } from '../types/joveo';

const MODEL_OPTIONS: { id: ModelTier; label: string; color: string }[] = [
  { id: 'flash_lite', label: 'Flash-Lite', color: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10' },
  { id: 'flash', label: 'Flash', color: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10' },
  { id: 'pro', label: 'Pro / Hydrogen', color: 'text-violet-300 border-violet-500/40 bg-violet-500/10' },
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
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              48-Hour Forward-Deployed Sprint Proof
            </div>
            <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
              900+ Impressions + 19 Startup Builds at {efficiency.dailyQuotaUsedPct}% Daily Quota
            </h2>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              From yesterday morning: built a research, carousel, caption &amp; SEO pipeline driving{' '}
              <span className="font-semibold text-cyan-300">{AUTHOR_PROFILE.totalImpressions48h} impressions</span>{' '}
              across LinkedIn &amp; Instagram, then orchestrated 7 specialized subagent stages to scrape, analyze,
              ideate, test, and ship <span className="font-semibold text-emerald-300">19 startup feature copies</span>{' '}
              with tailored apply emails — saving <span className="font-semibold text-amber-300">{efficiency.savingsPct}%</span>{' '}
              compute cost via smart model routing.
            </p>
          </div>
          <button
            onClick={() => setTraces(AGENT_PIPELINE_TRACES)}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            Reset Optimal Routing
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-[11px] text-slate-400">Daily Quota Consumed</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">
              {efficiency.dailyQuotaUsedPct}%
            </div>
            <div className="mt-1 text-[11px] text-slate-400">19% headroom preserved</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-[11px] text-slate-400">Cost Savings vs All-Pro</div>
            <div className="mt-1 text-2xl font-bold text-cyan-300">{efficiency.savingsPct}%</div>
            <div className="mt-1 text-[11px] text-slate-400">
              ${efficiency.routedCostUsd} vs ${efficiency.allProBaselineCostUsd}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-[11px] text-slate-400">Avg Prompt Cache Hit</div>
            <div className="mt-1 text-2xl font-bold text-indigo-300">
              {efficiency.avgCacheHitPct}%
            </div>
            <div className="mt-1 text-[11px] text-slate-400">
              Avg latency {efficiency.avgLatencyMs}ms
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-[11px] text-slate-400">48h Social Impressions</div>
            <div className="mt-1 text-2xl font-bold text-amber-300">
              {AUTHOR_PROFILE.totalImpressions48h}+
            </div>
            <div className="mt-1 text-[11px] text-slate-400">LinkedIn + Instagram</div>
          </div>
        </div>
      </div>

      {/* Outreach & Carousel Engine Breakdown */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white">
            Storytelling, Carousel Engine &amp; SEO Outreach (2-Day Funnel)
          </h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OUTREACH_METRICS_48H.map((m) => (
            <div
              key={m.platform}
              className="rounded-xl border border-slate-800 bg-slate-950/80 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{m.platform}</span>
                <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                  {m.artifactsShipped} shipped
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-cyan-300">{m.impressions}</div>
              <div className="text-[11px] text-slate-400">
                {m.interactions} direct engagements / replies
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{m.highlight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Multi-Subagent Model Router */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Multi-Subagent Model Router (Interactive Cost Optimization)
            </h3>
          </div>
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            Toggle any stage&apos;s model tier to see real-time cost impact
          </span>
        </div>

        <div className="space-y-2.5">
          {traces.map((trace, idx) => (
            <div
              key={trace.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-800 font-mono text-xs font-bold text-cyan-300">
                  {idx + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-indigo-300">
                      {trace.stage}
                    </span>
                    <span className="text-sm font-semibold text-white">{trace.role}</span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-3 text-[11px] text-slate-400">
                    <span>{(trace.tokensUsed / 1000).toFixed(0)}k tokens</span>
                    <span>{trace.latencyMs}ms latency</span>
                    <span>{Math.round(trace.cacheHitRate * 100)}% cache hit</span>
                    <span className="text-emerald-400">{trace.tasksCompleted} tasks done</span>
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
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        active
                          ? opt.color
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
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

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5 text-xs text-emerald-300">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>
            Matches Joveo JD Nice-to-Have: &ldquo;picking the right model for each task (a smaller
            or cheaper one where it does the job), prompt caching, token budgets and keeping latency
            in check.&rdquo;
          </span>
        </div>
      </div>
    </div>
  );
}
