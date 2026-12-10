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
      <div className="rounded-lg border border-[#EAEAEA] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#666666]">
              <Bot className="h-3 w-3 text-[#0070F3]" />
              Tandem Co-Recruiter &amp; Claude MCP Skill
            </div>
            <h2 className="mt-2.5 text-lg font-semibold tracking-tight text-[#171717]">
              Enable Non-Engineers to Run Engineering-Grade Joveo Audits via Slack / MCP
            </h2>
            <p className="mt-1 text-xs text-[#4D4D4D]">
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
              className={`rounded-md border px-3 py-1.5 font-mono text-[11px] transition ${
                command === preset
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#EAEAEA] bg-[#FAFAFA] text-[#666666] hover:border-[#D4D4D4] hover:text-[#171717]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-2.5 focus-within:border-[#171717] focus-within:bg-white">
          <Terminal className="h-4 w-4 shrink-0 text-[#0070F3]" />
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            className="flex-1 bg-transparent font-mono text-xs text-[#171717] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-5">
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
            Compiled MCP Tool Call Payload
          </div>
          <pre className="mt-3 overflow-x-auto rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-4 font-mono text-xs text-[#171717]">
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

        <div className="flex flex-col justify-between rounded-lg border border-[#EAEAEA] bg-white p-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
              <Zap className="h-3.5 w-3.5 text-[#0070F3]" />
              Execution Output &amp; Joveo Benchmark Impact
            </div>
            <p className="mt-3 text-sm font-medium text-[#171717]">{result.summary}</p>
            <div className="mt-3 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3 text-xs text-[#4D4D4D]">
              Projected Impact:{' '}
              <span className="font-semibold text-[#171717]">{result.projectedImpact}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePublishToHub}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-md bg-[#0070F3] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#0060DF]"
          >
            <Rocket className="h-3.5 w-3.5" />
            {publishedFlash
              ? 'Published to One-Link Hub'
              : 'Publish Report to One-Link Client Hub'}
          </button>
        </div>
      </div>
    </div>
  );
}
