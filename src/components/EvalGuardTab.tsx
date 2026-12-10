import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, ShieldAlert } from 'lucide-react';
import { EVAL_TEST_CASES } from '../data/sprintTelemetry';
import { runEvalSuite } from '../engine/evalEngine';
import { EvalTestCase } from '../types/joveo';

export function EvalGuardTab() {
  const [cases, setCases] = useState<EvalTestCase[]>(EVAL_TEST_CASES);
  const suite = runEvalSuite(cases);

  const handleOutputEdit = (id: string, nextRawOutput: string) => {
    setCases((prev) =>
      prev.map((c) => (c.id === id ? { ...c, rawOutput: nextRawOutput } : c)),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div>
          <h2 className="text-base font-bold text-white">
            LLM Eval &amp; Regression Guard (Golden Test Set)
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Validates structured JSON compliance, PII redaction, and hallucination checks before
            prompts ship to production. Notice Case #4 catches an unverified revenue hallucination —
            edit its JSON to fix it!
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[11px] text-slate-400">Suite Pass Rate</div>
            <div
              className={`text-2xl font-bold ${
                suite.passRatePct === 100 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {suite.passRatePct}% ({suite.passedCount}/{suite.totalCount})
            </div>
          </div>
          <button
            onClick={() => setCases(EVAL_TEST_CASES)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Play className="h-3.5 w-3.5" />
            Reset Golden Set
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {suite.results.map((res, idx) => {
          const testCase = cases[idx];
          return (
            <div
              key={res.id}
              className={`rounded-xl border p-4 ${
                res.passed
                  ? 'border-slate-800 bg-slate-900/70'
                  : 'border-rose-500/40 bg-rose-950/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                    {res.category} • {res.model}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-white">{res.name}</h3>
                </div>
                {res.passed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> PASS ({res.scorePct}%)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300">
                    <ShieldAlert className="h-3.5 w-3.5" /> FAIL ({res.scorePct}%)
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-400">Prompt: {testCase.promptSnippet}</p>

              <div className="mt-3">
                <label className="mb-1 block text-[11px] font-medium text-slate-400">
                  Model Raw Output (Editable for live regression test):
                </label>
                <textarea
                  rows={3}
                  value={testCase.rawOutput}
                  onChange={(e) => handleOutputEdit(testCase.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {res.piiOrLeakFlags.length > 0 && (
                <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Blocked pattern detected: {res.piiOrLeakFlags.join(', ')}
                </div>
              )}

              {res.missingKeys.length > 0 && (
                <div className="mt-2 text-xs text-amber-300">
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
