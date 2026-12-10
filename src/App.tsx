import { useState } from 'react';
import { ActiveTab, HeaderBar } from './components/HeaderBar';
import { PublisherTab } from './components/PublisherTab';
import { SprintTelemetryTab } from './components/SprintTelemetryTab';
import { RecruitingTab } from './components/RecruitingTab';
import { EvalGuardTab } from './components/EvalGuardTab';
import { ConnectSocialsBar } from './components/ConnectSocialsBar';
import { INITIAL_PUBLISHED_DASHBOARDS } from './data/sprintTelemetry';
import { PublishedDashboard } from './types/joveo';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('publisher');
  const [dashboards, setDashboards] = useState<PublishedDashboard[]>(
    INITIAL_PUBLISHED_DASHBOARDS,
  );

  const handleJumpToConnect = () => {
    const el = document.getElementById('connect-socials');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <HeaderBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onJumpToConnect={handleJumpToConnect}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'publisher' && (
          <PublisherTab dashboards={dashboards} onChangeDashboards={setDashboards} />
        )}
        {activeTab === 'telemetry' && <SprintTelemetryTab />}
        {activeTab === 'recruiting' && <RecruitingTab />}
        {activeTab === 'evals' && <EvalGuardTab />}

        <ConnectSocialsBar />
      </main>
    </div>
  );
}

export default App;
