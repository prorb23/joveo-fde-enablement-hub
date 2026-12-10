import { useState } from 'react';
import { Sliders, Sparkles, Terminal, Wand2 } from 'lucide-react';
import { RECRUITING_SCENARIOS } from '../data/sprintTelemetry';
import {
  autoOptimizeChannelWeights,
  simulateRecruitingFunnel,
} from '../engine/recruitingOptimizer';
import { RecruitingScenario } from '../types/joveo';

const PLAYBOOK_PRESETS = [
  {
    label: 'Pause High-CPA Board',
    english: 'If any job board exceeds $320 CPA after 50 clicks, pause bid and shift 10% to Programmatic DSP.',
    compiled: {
      ruleId: 'cpa_guard_320',
      trigger: { metric: 'CPA_USD', operator: '>', value: 320, minClicks: 50 },
      action: { type: 'PAUSE_AND_REALLOCATE', targetChannel: 'Programmatic DSP', shiftPct: 10 },
    },
  },
  {
    label: 'Boost Surge Roles',
    english: 'When daily apply rate drops below 8% for logistics roles, raise ZipRecruiter CPC bid by 15%.',
    compiled: {
      ruleId: 'apply_rate_boost',
      trigger: { metric: 'APPLY_RATE_PCT', operator: '<', value: 8, segment: 'Logistics' },
      action: { type: 'ADJUST_CPC_BID', targetChannel: 'ZipRecruiter', deltaPct: 15 },
    },
  },
];

export function RecruitingTab() {
  const [scenarios, setScenarios] = useState<RecruitingScenario[]>(RECRUITING_SCENARIOS);
  const [selectedId, setSelectedId] = useState(RECRUITING_SCENARIOS[0].id);
  const [budgetOverride, setBudgetOverride] = useState<number>(
    RECRUITING_SCENARIOS[0].monthlyBudgetUsd,
  );
  const [playbookIdx, setPlaybookIdx] = useState(0);

  const activeScenario = scenarios.find((s) => s.id === selectedId) ?? scenarios[0];
  const forecast = simulateRecruitingFunnel(activeScenario, budgetOverride);

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    const found = scenarios.find((s) => s.id === id);
    if (found) setBudgetOverride(found.monthlyBudgetUsd);
  };

  const handleOptimize = () => {
    setScenarios((prev) =>
      prev.map((s) => (s.id === activeScenario.id ? autoOptimizeChannelWeights(s) : s)),
    );
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap gap-2">
          {scenarios.map((s) => (
            <button
              key={s.id}
              onClick={() => handleSelectScenario(s.id)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                s.id === activeScenario.id
                  ? 'border-indigo-500 bg-indigo-500/20 text-white'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <button
          onClick={handleOptimize}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:opacity-90"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Auto-Optimize Ad Spend (AI CoE)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-[11px] text-slate-400">Monthly Ad Spend</div>
          <div className="mt-1 text-xl font-bold text-white">
            ${forecast.totalSpendUsd.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-[11px] text-slate-400">Projected Clicks</div>
          <div className="mt-1 text-xl font-bold text-cyan-300">
            {forecast.totalClicks.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-[11px] text-slate-400">Completed Applies</div>
          <div className="mt-1 text-xl font-bold text-indigo-300">
            {forecast.totalApplies.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-[11px] text-slate-400">Projected Hires</div>
          <div className="mt-1 text-xl font-bold text-emerald-400">
            {forecast.totalHires}{' '}
            <span className="text-xs font-normal text-slate-400">
              ({forecast.targetHitPct}% of goal)
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-[11px] text-slate-400">Blended Cost / Hire</div>
          <div className="mt-1 text-xl font-bold text-amber-300">${forecast.blendedCphUsd}</div>
        </div>
      </div>

      {/* Budget Slider */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 font-semibold text-slate-200">
            <Sliders className="h-3.5 w-3.5 text-cyan-400" />
            Simulate Monthly Media Budget ({activeScenario.clientProfile})
          </span>
          <span className="font-mono font-bold text-cyan-300">
            ${budgetOverride.toLocaleString()}
          </span>
        </div>
        <input
          type="range"
          min={15000}
          max={120000}
          step={2500}
          value={budgetOverride}
          onChange={(e) => setBudgetOverride(Number(e.target.value))}
          className="mt-3 w-full accent-indigo-500"
        />
      </div>

      {/* Channel Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Job Channel</th>
              <th className="px-4 py-3">Weight %</th>
              <th className="px-4 py-3">Spend</th>
              <th className="px-4 py-3">Clicks</th>
              <th className="px-4 py-3">Applies</th>
              <th className="px-4 py-3">Hires</th>
              <th className="px-4 py-3">CPA</th>
              <th className="px-4 py-3">Cost / Hire</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {forecast.channels.map((ch, idx) => (
              <tr key={ch.channel} className="hover:bg-slate-800/30">
                <td className="px-4 py-3 font-semibold text-white">{ch.channel}</td>
                <td className="px-4 py-3 font-mono text-indigo-300">
                  {activeScenario.channels[idx]?.weightPct}%
                </td>
                <td className="px-4 py-3 font-mono">${ch.spendUsd.toLocaleString()}</td>
                <td className="px-4 py-3 font-mono text-slate-300">
                  {ch.clicks.toLocaleString()}
                </td>
                <td className="px-4 py-3 font-mono text-cyan-300">
                  {ch.applies.toLocaleString()}
                </td>
                <td className="px-4 py-3 font-mono font-bold text-emerald-400">{ch.hires}</td>
                <td className="px-4 py-3 font-mono text-slate-300">${ch.cpaUsd}</td>
                <td className="px-4 py-3 font-mono text-amber-300">${ch.cphUsd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CSM Playbook-to-Software Compiler */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Terminal className="h-4 w-4 text-emerald-400" />
            Turn Playbooks into Software (CSM Rule Compiler)
          </div>
          <div className="flex gap-2">
            {PLAYBOOK_PRESETS.map((p, i) => (
              <button
                key={p.label}
                onClick={() => setPlaybookIdx(i)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                  playbookIdx === i
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-400">
              CSM Plain-English Playbook
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              &ldquo;{PLAYBOOK_PRESETS[playbookIdx].english}&rdquo;
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-cyan-400">
              <Sparkles className="h-3 w-3" /> Compiled Deterministic Rule JSON
            </div>
            <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-emerald-300">
              {JSON.stringify(PLAYBOOK_PRESETS[playbookIdx].compiled, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
