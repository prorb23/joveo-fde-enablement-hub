import {
  Layers,
  Activity,
  TrendingUp,
  ShieldCheck,
  Send,
  Database,
  Bot,
  Sun,
  Moon,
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
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const TABS: { id: ActiveTab; label: string; badge: string; icon: typeof Layers }[] = [
  { id: 'publisher', label: 'One-Link Publisher', badge: 'JD', icon: Layers },
  { id: 'telemetry', label: '48h Sprint & 81% Quota', badge: '942', icon: Activity },
  { id: 'recruiting', label: 'Click-to-Hire', badge: 'MOJO', icon: TrendingUp },
  { id: 'ats', label: 'ATS Feed & Slots', badge: 'XML', icon: Database },
  { id: 'mcp', label: 'Tandem MCP', badge: 'SKILL', icon: Bot },
  { id: 'evals', label: 'Eval & Guard', badge: 'QA', icon: ShieldCheck },
];

export function HeaderBar({
  activeTab,
  onSelectTab,
  onJumpToConnect,
  theme,
  onToggleTheme,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#171717] text-white">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 1L15 14H1L8 1Z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-[-0.02em] text-[#171717] sm:text-base">
                Joveo AI CoE / FDE Enablement Hub
              </h1>
              <span className="hidden items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#666666] sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>
            <p className="text-xs text-[#666666]">
              AI Enablement Fellow (Forward Deployed Engineer) • Tandem &amp; MOJO AI
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] text-[#171717] transition hover:border-[#D4D4D4]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            onClick={onJumpToConnect}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#171717] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#333333]"
          >
            <Send className="h-3.5 w-3.5" />
            Connect &amp; Socials
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-xs font-medium transition ${
                isActive
                  ? 'border-[#171717] text-[#171717]'
                  : 'border-transparent text-[#666666] hover:text-[#171717]'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#0070F3]' : 'text-[#888888]'}`} />
              <span>{tab.label}</span>
              <span
                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                  isActive
                    ? 'border-[#0070F3]/25 bg-[#0070F3]/5 text-[#0070F3]'
                    : 'border-[#EAEAEA] bg-[#FAFAFA] text-[#666666]'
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
