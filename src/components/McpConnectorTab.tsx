import { useState } from 'react';
import { Bot, Rocket, Terminal, Zap } from 'lucide-react';
import { compileMcpSlashCommand } from '../engine/mcpConnectorEngine';

interface McpConnectorTabProps {
  onPublishReport: (title: string, slug: string, summary: string) => void;
}

const SLASH_PRESETS = [
  '/tandem-audit ats=Workday target=CPA_25_reduction',
  '/mojo-retarget channel=Instagram dropoff=90',
  '/slot-rotate board=LinkedIn max_slots=25',
];

export function McpConnectorTab({ onPublishReport }: McpConnectorTabProps) {
  const [command, setCommand] = useState(SLASH_PRESETS[0]);
  const [publishedFlash, setPublishedFlash] = useState(false);

  const result = compileMcpSlashCommand(command);

  const handlePublishToHub = () => {
    onPublishReport(
      `Tandem MCP Report: ${result.toolName}`,
      result.dashboardSlug,
      result.summary,
    );
    setPublishedFlash(true);
    setTimeout(() => setPublishedFlash(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/50 via-slate-900 to-slate-950 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
              <Bot className="h-3.5 w-3.5 text-cyan-300" />
              Tandem Co-Recruiter &amp; Claude MCP Skill Simulator
            </div>
            <h2 className="mt-2 text-lg font-bold text-white">
              Enable Non-Engineers to Run Engineering-Grade Joveo Audits via Slack / MCP
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Directly answers the JD: &ldquo;Build Claude skills and connectors that let
              non-engineers do engineering-grade work.&rdquo; Pick a Slack command or edit the
              arguments below.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SLASH_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCommand(preset)}
              className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] transition ${
                command === preset
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-700 bg-[#070B14] p-2.5">
          <Terminal className="h-4 w-4 shrink-0 text-emerald-400" />
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            className="flex-1 bg-transparent font-mono text-xs text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Compiled MCP Tool Call Payload
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
            {JSON.stringify(
              {
                mcpServer: 'joveo-ai-coe-connector',
                tool: result.toolName,
                arguments: result.arguments,
              },
              null,
              2,
            )}
          </pre>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Zap className="h-4 w-4" />
              Execution Output &amp; Joveo Benchmark Impact
            </div>
            <p className="mt-3 text-sm font-medium text-white">{result.summary}</p>
            <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              Projected Impact: <span className="font-semibold">{result.projectedImpact}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePublishToHub}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            <Rocket className="h-4 w-4" />
            {publishedFlash
              ? 'Published to One-Link Hub!'
              : 'Publish Report to One-Link Client Hub'}
          </button>
        </div>
      </div>
    </div>
  );
}
