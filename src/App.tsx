import { useEffect, useState } from 'react';
import { ActiveTab, HeaderBar } from './components/HeaderBar';
import { PublisherTab } from './components/PublisherTab';
import { SprintTelemetryTab } from './components/SprintTelemetryTab';
import { RecruitingTab } from './components/RecruitingTab';
import { AtsFeedTab } from './components/AtsFeedTab';
import { McpConnectorTab } from './components/McpConnectorTab';
import { EvalGuardTab } from './components/EvalGuardTab';
import { ConnectSocialsBar } from './components/ConnectSocialsBar';
import { INITIAL_PUBLISHED_DASHBOARDS } from './data/sprintTelemetry';
import { PublishedDashboard } from './types/joveo';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('publisher');
  const [dashboards, setDashboards] = useState<PublishedDashboard[]>(
    INITIAL_PUBLISHED_DASHBOARDS,
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('joveo-fde-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('joveo-fde-theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleJumpToConnect = () => {
    const el = document.getElementById('connect-socials');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePublishMcpReport = (title: string, slug: string, summary: string) => {
    const token = `mcp_${Math.random().toString(16).slice(2, 6)}`;
    const newDash: PublishedDashboard = {
      id: `pub-${Date.now()}`,
      slug,
      startupName: 'Joveo Tandem MCP',
      title,
      domain: 'AI CoE Automation',
      shareUrl: `https://prorb23.github.io/${slug}/?token=${token}`,
      accessLevel: 'client-token',
      accessToken: token,
      activeVersion: 'v1.0.0',
      totalViews: 1,
      uniqueViewers: 1,
      avgDwellSec: 180,
      status: 'live',
      versions: [
        {
          version: 'v1.0.0',
          timestamp: 'Just now',
          author: 'Tandem MCP Skill',
          changelog: summary,
          testsPassed: 18,
          bundleSizeKb: 142,
        },
      ],
      viewEvents: [
        {
          id: `ve-mcp-${Date.now()}`,
          viewerLabel: 'Slack /mcp-runner',
          role: 'Internal AI CoE',
          durationSec: 180,
          timestamp: 'Just now',
        },
      ],
    };
    setDashboards((prev) => [newDash, ...prev]);
    setActiveTab('publisher');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717]">
      <HeaderBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onJumpToConnect={handleJumpToConnect}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === 'publisher' && (
          <PublisherTab dashboards={dashboards} onChangeDashboards={setDashboards} />
        )}
        {activeTab === 'telemetry' && <SprintTelemetryTab />}
        {activeTab === 'recruiting' && <RecruitingTab />}
        {activeTab === 'ats' && <AtsFeedTab />}
        {activeTab === 'mcp' && (
          <McpConnectorTab onPublishReport={handlePublishMcpReport} />
        )}
        {activeTab === 'evals' && <EvalGuardTab />}

        <ConnectSocialsBar />
      </main>
    </div>
  );
}

export default App;
