import { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  GitBranch,
  KeyRound,
  Lock,
  Globe,
  RefreshCw,
  Rocket,
  Shield,
} from 'lucide-react';
import { AccessLevel, PublishedDashboard } from '../types/joveo';
import {
  publishNewVersion,
  recordDashboardView,
  rotateDashboardToken,
  summarizePortfolio,
  updateDashboardAccess,
} from '../engine/publishEngine';

interface PublisherTabProps {
  dashboards: PublishedDashboard[];
  onChangeDashboards: (next: PublishedDashboard[]) => void;
}

export function PublisherTab({ dashboards, onChangeDashboards }: PublisherTabProps) {
  const [selectedId, setSelectedId] = useState<string>(dashboards[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [changelogInput, setChangelogInput] = useState('');

  const selected = dashboards.find((d) => d.id === selectedId) ?? dashboards[0];
  const summary = summarizePortfolio(dashboards);

  const updateSelected = (updater: (d: PublishedDashboard) => PublishedDashboard) => {
    onChangeDashboards(dashboards.map((d) => (d.id === selected.id ? updater(d) : d)));
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(selected.shareUrl);
    } catch {
      // Clipboard fallback ignored in headless mode
    }
    setCopiedId(selected.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handlePublishVersion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changelogInput.trim()) return;
    updateSelected((d) =>
      publishNewVersion(
        d,
        changelogInput,
        (d.versions[0]?.testsPassed ?? 12) + 2,
        'Just now',
      ),
    );
    setChangelogInput('');
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#666666]">
            Featured Dashboards
          </div>
          <div className="mt-1.5 text-2xl font-semibold tracking-tight text-[#171717]">
            {summary.totalDashboards}
          </div>
          <div className="mt-1 text-xs text-[#666666]">From 19-startup 48h sprint</div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#666666]">
            Live Published Links
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#171717]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {summary.liveCount}
          </div>
          <div className="mt-1 text-xs text-[#666666]">Zero-config GitHub Pages</div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#666666]">
            Token-Gated Links
          </div>
          <div className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0070F3]">
            {summary.tokenGatedCount}
          </div>
          <div className="mt-1 text-xs text-[#666666]">Client access control</div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#666666]">
            Tracked Client Views
          </div>
          <div className="mt-1.5 text-2xl font-semibold tracking-tight text-[#171717]">
            {summary.totalViews}
          </div>
          <div className="mt-1 text-xs text-[#666666]">{summary.totalTests} unit tests passing</div>
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-2 lg:col-span-5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
              Published AI-Built Dashboards
            </h2>
            <span className="font-mono text-[11px] text-[#666666]">Select to manage</span>
          </div>

          <div className="space-y-2">
            {dashboards.map((item) => {
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-lg border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-[#171717] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]'
                      : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-[#0070F3]">
                      {item.startupName}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded border border-[#EAEAEA] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#666666]">
                        {item.activeVersion}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-[#EAEAEA] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#171717]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            item.accessLevel === 'public'
                              ? 'bg-emerald-500'
                              : item.accessLevel === 'client-token'
                                ? 'bg-[#0070F3]'
                                : 'bg-amber-500'
                          }`}
                        />
                        {item.accessLevel}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#171717]">{item.title}</div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-[#666666]">
                    <span>{item.domain}</span>
                    <span className="flex items-center gap-1 font-mono text-[11px]">
                      <Eye className="h-3 w-3" /> {item.totalViews}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-lg border border-[#EAEAEA] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#666666]">
                  One-Link Publish Control • {selected.startupName}
                </div>
                <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#171717]">
                  {selected.title}
                </h3>
              </div>
              <button
                onClick={() =>
                  updateSelected((d) =>
                    recordDashboardView(d, 'Joveo Reviewer', 'Internal AI CoE', 245),
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#171717] transition hover:border-[#D4D4D4] hover:bg-[#F2F2F2]"
              >
                <Eye className="h-3.5 w-3.5 text-[#0070F3]" />
                Simulate Client View
              </button>
            </div>

            {/* Share Link Box */}
            <div className="mt-4 flex items-center gap-2 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-2">
              <code className="flex-1 truncate px-1 font-mono text-xs text-[#171717]">
                {selected.shareUrl}
              </code>
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 rounded-md bg-[#171717] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#333333]"
              >
                {copiedId === selected.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Link
                  </>
                )}
              </button>
            </div>

            {/* Access Control & Token */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#666666]">
                  Access Control Policy
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['public', 'client-token', 'internal-only'] as AccessLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => updateSelected((d) => updateDashboardAccess(d, lvl))}
                      className={`flex items-center justify-center gap-1 rounded-md border px-2 py-2 text-[11px] font-medium transition ${
                        selected.accessLevel === lvl
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-[#EAEAEA] bg-white text-[#666666] hover:border-[#D4D4D4] hover:text-[#171717]'
                      }`}
                    >
                      {lvl === 'public' && <Globe className="h-3 w-3" />}
                      {lvl === 'client-token' && <KeyRound className="h-3 w-3" />}
                      {lvl === 'internal-only' && <Lock className="h-3 w-3" />}
                      <span className="truncate">{lvl}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#666666]">
                  Client Access Token
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-2 font-mono text-xs text-[#171717]">
                    <Shield className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{selected.accessToken}</span>
                  </div>
                  <button
                    onClick={() =>
                      updateSelected((d) =>
                        rotateDashboardToken(
                          d,
                          Math.random().toString(16).slice(2, 6),
                        ),
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-[#EAEAEA] bg-white px-3 py-2 text-xs font-medium text-[#171717] hover:border-[#D4D4D4] hover:bg-[#FAFAFA]"
                    title="Rotate Access Token"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Rotate
                  </button>
                </div>
              </div>
            </div>

            {/* Publish New Version */}
            <form onSubmit={handlePublishVersion} className="mt-5 border-t border-[#EAEAEA] pt-4">
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#666666]">
                Ship New Release
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={changelogInput}
                  onChange={(e) => setChangelogInput(e.target.value)}
                  placeholder="e.g., Added CSM feedback export & Slack webhook alert"
                  className="flex-1 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-2 text-xs text-[#171717] placeholder-[#888888] focus:border-[#171717] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0070F3] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0060DF]"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  Publish
                </button>
              </div>
            </form>
          </div>

          {/* Version History & View Tracking */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
              <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
                <GitBranch className="h-3.5 w-3.5 text-[#171717]" />
                Version History ({selected.versions.length})
              </div>
              <div className="space-y-2.5">
                {selected.versions.map((v) => (
                  <div
                    key={v.version}
                    className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#171717]">{v.version}</span>
                      <span className="font-mono text-[10px] text-[#666666]">{v.timestamp}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#4D4D4D]">{v.changelog}</p>
                    <div className="mt-1.5 flex gap-3 font-mono text-[10px] text-[#666666]">
                      <span className="text-emerald-600">✓ {v.testsPassed} tests</span>
                      <span>{v.bundleSizeKb} KB</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
                <span className="flex items-center gap-2">
                  <Eye className="h-3.5 w-3.5 text-[#171717]" />
                  View Tracking
                </span>
                <span>Avg: {selected.avgDwellSec}s</span>
              </div>
              {selected.viewEvents.length === 0 ? (
                <div className="rounded-md border border-dashed border-[#EAEAEA] p-4 text-center text-xs text-[#666666]">
                  Click &ldquo;Simulate Client View&rdquo; above to log a telemetry event.
                </div>
              ) : (
                <div className="space-y-2">
                  {selected.viewEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-medium text-[#171717]">{ev.viewerLabel}</div>
                        <div className="text-[11px] text-[#666666]">{ev.role}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-[#0070F3]">{ev.durationSec}s</div>
                        <div className="font-mono text-[10px] text-[#666666]">{ev.timestamp}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
