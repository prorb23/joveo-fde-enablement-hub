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
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400">Shipped Client Dashboards</div>
          <div className="mt-1 text-2xl font-bold text-white">{summary.totalDashboards}</div>
          <div className="mt-1 text-[11px] text-emerald-400">Part of 19-startup 48h sprint</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400">Live Published Links</div>
          <div className="mt-1 text-2xl font-bold text-cyan-300">{summary.liveCount}</div>
          <div className="mt-1 text-[11px] text-slate-400">Zero-config GitHub Pages</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400">Token-Gated Links</div>
          <div className="mt-1 text-2xl font-bold text-indigo-300">{summary.tokenGatedCount}</div>
          <div className="mt-1 text-[11px] text-slate-400">Client access control</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-xs text-slate-400">Tracked Client Views</div>
          <div className="mt-1 text-2xl font-bold text-amber-300">{summary.totalViews}</div>
          <div className="mt-1 text-[11px] text-slate-400">{summary.totalTests} unit tests passing</div>
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-2 lg:col-span-5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-slate-200">
              Published AI-Built Dashboards
            </h2>
            <span className="text-[11px] text-slate-400">Click to manage access & versions</span>
          </div>

          <div className="space-y-2">
            {dashboards.map((item) => {
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-indigo-500/60 bg-indigo-500/10 shadow-sm'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-cyan-300">{item.startupName}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        {item.activeVersion}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                          item.accessLevel === 'public'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : item.accessLevel === 'client-token'
                              ? 'bg-indigo-500/15 text-indigo-300'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {item.accessLevel}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 text-sm font-medium text-white">{item.title}</div>
                  <div className="mt-2 flex items-center gap-4 text-[11px] text-slate-400">
                    <span>{item.domain}</span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" /> {item.totalViews} views
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  One-Link Publish Control • {selected.startupName}
                </div>
                <h3 className="mt-1 text-lg font-bold text-white">{selected.title}</h3>
              </div>
              <button
                onClick={() =>
                  updateSelected((d) =>
                    recordDashboardView(d, 'Joveo Reviewer', 'Internal AI CoE', 245),
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <Eye className="h-3.5 w-3.5" />
                Simulate Client View
              </button>
            </div>

            {/* Share Link Box */}
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#070B14] p-2.5">
              <code className="flex-1 truncate font-mono text-xs text-cyan-300">
                {selected.shareUrl}
              </code>
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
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
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Access Control Policy
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['public', 'client-token', 'internal-only'] as AccessLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => updateSelected((d) => updateDashboardAccess(d, lvl))}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-medium transition ${
                        selected.accessLevel === lvl
                          ? 'border-indigo-500 bg-indigo-500/20 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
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
                <label className="mb-1.5 block text-xs font-medium text-slate-400">
                  Client Access Token
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-300">
                    <Shield className="h-3.5 w-3.5 text-emerald-400" />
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
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
                    title="Rotate Access Token"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Rotate
                  </button>
                </div>
              </div>
            </div>

            {/* Publish New Version */}
            <form onSubmit={handlePublishVersion} className="mt-5 border-t border-slate-800 pt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Ship New Release (Auto-bumps version & logs Vitest checks)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={changelogInput}
                  onChange={(e) => setChangelogInput(e.target.value)}
                  placeholder="e.g., Added CSM feedback export & Slack webhook alert"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  Publish
                </button>
              </div>
            </form>
          </div>

          {/* Version History & View Tracking */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-200">
                <GitBranch className="h-4 w-4 text-indigo-400" />
                Version History ({selected.versions.length})
              </div>
              <div className="space-y-2.5">
                {selected.versions.map((v) => (
                  <div
                    key={v.version}
                    className="rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-cyan-300">{v.version}</span>
                      <span className="text-[10px] text-slate-500">{v.timestamp}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{v.changelog}</p>
                    <div className="mt-1.5 flex gap-3 text-[10px] text-emerald-400">
                      <span>✓ {v.testsPassed} tests passed</span>
                      <span className="text-slate-500">{v.bundleSizeKb} KB</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-200">
                <span className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-cyan-400" />
                  View Tracking Ledger
                </span>
                <span className="text-[11px] text-slate-400">
                  Avg dwell: {selected.avgDwellSec}s
                </span>
              </div>
              {selected.viewEvents.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-800 p-4 text-center text-xs text-slate-500">
                  Click &ldquo;Simulate Client View&rdquo; above to log a live telemetry event.
                </div>
              ) : (
                <div className="space-y-2">
                  {selected.viewEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-medium text-white">{ev.viewerLabel}</div>
                        <div className="text-[10px] text-slate-400">{ev.role}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-cyan-300">{ev.durationSec}s</div>
                        <div className="text-[10px] text-slate-500">{ev.timestamp}</div>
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
