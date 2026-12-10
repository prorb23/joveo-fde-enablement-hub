import {
  Layers,
  Sparkles,
  Activity,
  TrendingUp,
  ShieldCheck,
  Send,
  Database,
  Bot,
} from 'lucide-react';

export type ActiveTab =
  | 'publisher'
  | 'telemetry'
  | 'recruiting'
  | 'ats'
  | 'mcp'
  | 'evals';

interface HeaderBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onJumpToConnect: () => void;
}

const TABS: { id: ActiveTab; label: string; badge: string; icon: typeof Layers }[] = [
  { id: 'publisher', label: 'One-Link Publisher', badge: 'JD Example', icon: Layers },
  { id: 'telemetry', label: '48h Sprint & 81% Quota', badge: '942 Impr.', icon: Activity },
  { id: 'recruiting', label: 'Click-to-Hire Optimizer', badge: 'Joveo Core', icon: TrendingUp },
  { id: 'ats', label: 'ATS Feed & Slots', badge: 'Workday/XML', icon: Database },
  { id: 'mcp', label: 'Tandem MCP Skill', badge: 'AI CoE', icon: Bot },
  { id: 'evals', label: 'Eval & Regression Guard', badge: 'LLM QA', icon: ShieldCheck },
];

export function HeaderBar({ activeTab, onSelectTab, onJumpToConnect }: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                Joveo AI CoE • FDE Enablement Hub
              </h1>
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 sm:inline-block">
                LIVE PROTOTYPE
              </span>
            </div>
            <p className="text-xs text-slate-400">
              AI Enablement Fellow (Forward Deployed Engineer) • Tandem + MOJO AI Showcase
            </p>
          </div>
        </div>

        <button
          onClick={onJumpToConnect}
          className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
        >
          <Send className="h-3.5 w-3.5" />
          Connect &amp; Socials
        </button>
      </div>

      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300'
                    : 'bg-slate-800/80 text-slate-400'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
