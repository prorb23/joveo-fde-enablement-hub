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
    english:
      'If any job board exceeds $320 CPA after 50 clicks, pause bid and shift 10% to Programmatic DSP.',
    compiled: {
      ruleId: 'cpa_guard_320',
      trigger: { metric: 'CPA_USD', operator: '>', value: 320, minClicks: 50 },
      action: { type: 'PAUSE_AND_REALLOCATE', targetChannel: 'Programmatic DSP', shiftPct: 10 },
    },
  },
  {
    label: 'Boost Surge Roles',
    english:
      'When daily apply rate drops below 8% for logistics roles, raise ZipRecruiter CPC bid by 15%.',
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#EAEAEA] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {scenarios.map((s) => (
            <button
              key={s.id}
              onClick={() => handleSelectScenario(s.id)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                s.id === activeScenario.id
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#EAEAEA] bg-[#FAFAFA] text-[#666666] hover:border-[#D4D4D4] hover:text-[#171717]'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <button
          onClick={handleOptimize}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0070F3] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#0060DF]"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Auto-Optimize Ad Spend (MOJO AI)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Monthly Spend
          </div>
          <div className="mt-1 text-xl font-semibold tracking-tight text-[#171717]">
            ${forecast.totalSpendUsd.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Projected Clicks
          </div>
          <div className="mt-1 text-xl font-semibold tracking-tight text-[#171717]">
            {forecast.totalClicks.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Completed Applies
          </div>
          <div className="mt-1 text-xl font-semibold tracking-tight text-[#0070F3]">
            {forecast.totalApplies.toLocaleString()}
          </div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Projected Hires
          </div>
          <div className="mt-1 text-xl font-semibold tracking-tight text-[#171717]">
            {forecast.totalHires}{' '}
            <span className="font-mono text-xs font-normal text-[#666666]">
              ({forecast.targetHitPct}%)
            </span>
          </div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Blended Cost / Hire
          </div>
          <div className="mt-1 text-xl font-semibold tracking-tight text-[#171717]">
            ${forecast.blendedCphUsd}
          </div>
        </div>
      </div>

      {/* Budget Slider */}
      <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 font-medium text-[#171717]">
            <Sliders className="h-3.5 w-3.5 text-[#0070F3]" />
            Monthly Media Budget ({activeScenario.clientProfile})
          </span>
          <span className="font-mono font-semibold text-[#171717]">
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
          className="mt-3 w-full accent-[#171717]"
        />
      </div>

      {/* Channel Table */}
      <div className="overflow-x-auto rounded-lg border border-[#EAEAEA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EAEAEA] bg-[#FAFAFA] font-mono text-[10px] uppercase tracking-wider text-[#666666]">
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
          <tbody className="divide-y divide-[#EAEAEA]">
            {forecast.channels.map((ch, idx) => (
              <tr key={ch.channel} className="hover:bg-[#FAFAFA]">
                <td className="px-4 py-3 font-medium text-[#171717]">{ch.channel}</td>
                <td className="px-4 py-3 font-mono text-[#0070F3]">
                  {activeScenario.channels[idx]?.weightPct}%
                </td>
                <td className="px-4 py-3 font-mono text-[#171717]">
                  ${ch.spendUsd.toLocaleString()}
                </td>
                <td className="px-4 py-3 font-mono text-[#666666]">
                  {ch.clicks.toLocaleString()}
                </td>
                <td className="px-4 py-3 font-mono text-[#171717]">
                  {ch.applies.toLocaleString()}
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-[#171717]">{ch.hires}</td>
                <td className="px-4 py-3 font-mono text-[#666666]">${ch.cpaUsd}</td>
                <td className="px-4 py-3 font-mono text-[#171717]">${ch.cphUsd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CSM Playbook-to-Software Compiler */}
      <div className="rounded-lg border border-[#EAEAEA] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
            <Terminal className="h-3.5 w-3.5 text-[#171717]" />
            Playbook-to-Software (CSM Rule Compiler)
          </div>
          <div className="flex gap-1.5">
            {PLAYBOOK_PRESETS.map((p, i) => (
              <button
                key={p.label}
                onClick={() => setPlaybookIdx(i)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                  playbookIdx === i
                    ? 'border-[#171717] bg-[#171717] text-white'
                    : 'border-[#EAEAEA] bg-[#FAFAFA] text-[#666666]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
              CSM Plain-English Playbook
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#171717]">
              &ldquo;{PLAYBOOK_PRESETS[playbookIdx].english}&rdquo;
            </p>
          </div>
          <div className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#0070F3]">
              <Sparkles className="h-3 w-3" /> Compiled Rule JSON
            </div>
            <pre className="mt-2 overflow-x-auto font-mono text-[11px] text-[#171717]">
              {JSON.stringify(PLAYBOOK_PRESETS[playbookIdx].compiled, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
