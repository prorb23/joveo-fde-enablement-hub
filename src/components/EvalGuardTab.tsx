import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { EVAL_TEST_CASES } from '../data/sprintTelemetry';
import { runEvalSuite } from '../engine/evalEngine';
import { EvalTestCase } from '../types/joveo';

export function EvalGuardTab() {
  const [cases, setCases] = useState<EvalTestCase[]>(EVAL_TEST_CASES);
  const [lastRunCount, setLastRunCount] = useState<number>(1);
  const suite = runEvalSuite(cases);

  const handleOutputEdit = (id: string, nextRawOutput: string) => {
    setCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, rawOutput: nextRawOutput } : c)),
    );
  };

  const handleAutoFixCase = (id: string) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (id === 'eval-4') {
          return {
            ...c,
            rawOutput: '{"impressions48h":942,"startupsBuilt":19,"dailyQuotaPct":81}',
          };
        }
        return c;
      }),
    );
    setLastRunCount((n) => n + 1);
  };

  const handleRunAll = () => {
    setLastRunCount((n) => n + 1);
  };

  const handleReset = () => {
    setCases(EVAL_TEST_CASES);
    setLastRunCount((n) => n + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#EAEAEA] bg-white p-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#171717]">
            LLM Eval &amp; Regression Guard (Golden Test Set)
          </h2>
          <p className="mt-1 text-xs text-[#4D4D4D]">
            Validates structured JSON compliance, PII redaction, and hallucination checks before
            prompts ship to production. Case #4 intentionally catches an unverified revenue
            hallucination — click <span className="font-medium text-[#0070F3]">Auto-Patch Output</span>{' '}
            or edit the JSON directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
              Pass Rate (Run #{lastRunCount})
            </div>
            <div className="flex items-center justify-end gap-2 text-xl font-semibold tracking-tight text-[#171717]">
              <span
                className={`h-2 w-2 rounded-full ${
                  suite.passRatePct === 100 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {suite.passRatePct}% ({suite.passedCount}/{suite.totalCount})
            </div>
          </div>
          <button
            type="button"
            onClick={handleRunAll}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#171717] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#333333]"
          >
            <Play className="h-3.5 w-3.5" />
            Re-run Eval Suite
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-2 text-xs font-medium text-[#171717] hover:border-[#D4D4D4]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {suite.results.map((res, idx) => {
          const testCase = cases[idx];
          return (
            <div
              key={res.id}
              className={`rounded-lg border p-4 transition ${
                res.passed
                  ? 'border-[#EAEAEA] bg-white'
                  : 'border-[#EE0000]/35 bg-[#EE0000]/[0.02]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#666666]">
                    {res.category} • {res.model}
                  </span>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#171717]">{res.name}</h3>
                </div>
                {res.passed ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#171717]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> PASS ({res.scorePct}%)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#EE0000]/30 bg-[#EE0000]/5 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#EE0000]">
                    <ShieldAlert className="h-3.5 w-3.5" /> FAIL ({res.scorePct}%)
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-[#666666]">Prompt: {testCase.promptSnippet}</p>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
                    Model Raw Output (Live editable):
                  </label>
                  {!res.passed && res.id === 'eval-4' && (
                    <button
                      type="button"
                      onClick={() => handleAutoFixCase(res.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-[#0070F3] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#0060DF]"
                    >
                      <Sparkles className="h-3 w-3" />
                      Auto-Patch Output
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={testCase.rawOutput}
                  onChange={(e) => handleOutputEdit(testCase.id, e.target.value)}
                  className="w-full rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-2.5 font-mono text-[11px] text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                />
              </div>

              {!res.jsonValid && (
                <div className="mt-2 flex items-center gap-1.5 rounded-md border border-[#EE0000]/20 bg-[#EE0000]/5 px-2.5 py-1.5 text-xs text-[#EE0000]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Invalid JSON syntax: output must be a valid JSON object.
                </div>
              )}

              {res.piiOrLeakFlags.length > 0 && (
                <div className="mt-2 flex items-center gap-1.5 rounded-md border border-[#EE0000]/20 bg-[#EE0000]/5 px-2.5 py-1.5 text-xs text-[#EE0000]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Blocked pattern detected: {res.piiOrLeakFlags.join(', ')}
                </div>
              )}

              {res.missingKeys.length > 0 && (
                <div className="mt-2 flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/5 px-2.5 py-1.5 text-xs text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Missing required keys: {res.missingKeys.join(', ')}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
