import {
  AccessLevel,
  PublishedDashboard,
  PublishStatus,
  ViewEvent,
} from '../types/joveo';

/**
 * Generates a deterministic client share URL based on slug, access level, and token.
 */
export function buildShareUrl(
  slug: string,
  accessLevel: AccessLevel,
  accessToken: string,
): string {
  const base = `https://prorb23.github.io/${slug}/`;
  if (accessLevel === 'public') return base;
  if (accessLevel === 'client-token') return `${base}?token=${accessToken}`;
  return `${base}?internal=1&token=${accessToken}`;
}

/**
 * Rotates an access token deterministically for a dashboard and updates its share URL.
 */
export function rotateDashboardToken(
  dashboard: PublishedDashboard,
  seedSuffix: string,
): PublishedDashboard {
  const cleanPrefix = dashboard.slug.slice(0, 2).toLowerCase();
  const nextToken = `${cleanPrefix}_${dashboard.accessLevel === 'internal-only' ? 'int' : 'tok'}_${seedSuffix}`;
  return {
    ...dashboard,
    accessToken: nextToken,
    shareUrl: buildShareUrl(dashboard.slug, dashboard.accessLevel, nextToken),
  };
}

/**
 * Updates access level or publish status and keeps shareUrl in sync.
 */
export function updateDashboardAccess(
  dashboard: PublishedDashboard,
  accessLevel: AccessLevel,
  status: PublishStatus = dashboard.status,
): PublishedDashboard {
  return {
    ...dashboard,
    accessLevel,
    status,
    shareUrl: buildShareUrl(dashboard.slug, accessLevel, dashboard.accessToken),
  };
}

/**
 * Publishes a new version entry, increments version tag, and records changelog.
 */
export function publishNewVersion(
  dashboard: PublishedDashboard,
  changelog: string,
  testsPassed: number,
  timestamp: string,
): PublishedDashboard {
  const parts = dashboard.activeVersion.replace(/^v/, '').split('.').map(Number);
  const major = parts[0] || 1;
  const minor = (parts[1] ?? 0) + 1;
  const nextVersion = `v${major}.${minor}.0`;
  const lastSize = dashboard.versions[0]?.bundleSizeKb ?? 170;

  return {
    ...dashboard,
    activeVersion: nextVersion,
    status: 'live',
    versions: [
      {
        version: nextVersion,
        timestamp,
        author: 'Ronit B. (FDE)',
        changelog: changelog.trim() || 'Iterative release from client feedback',
        testsPassed,
        bundleSizeKb: lastSize + 4,
      },
      ...dashboard.versions,
    ],
  };
}

/**
 * Records a simulated client view event and recomputes totalViews and avgDwellSec.
 */
export function recordDashboardView(
  dashboard: PublishedDashboard,
  viewerLabel: string,
  role: ViewEvent['role'],
  durationSec: number,
): PublishedDashboard {
  const safeDuration = Math.max(10, Math.round(durationSec));
  const nextTotalViews = dashboard.totalViews + 1;
  const nextAvgDwell = Math.round(
    (dashboard.avgDwellSec * dashboard.totalViews + safeDuration) / nextTotalViews,
  );
  const event: ViewEvent = {
    id: `ve-${Date.now()}-${nextTotalViews}`,
    viewerLabel,
    role,
    durationSec: safeDuration,
    timestamp: 'Just now',
  };

  return {
    ...dashboard,
    totalViews: nextTotalViews,
    uniqueViewers: dashboard.uniqueViewers + 1,
    avgDwellSec: nextAvgDwell,
    viewEvents: [event, ...dashboard.viewEvents].slice(0, 8),
  };
}

/**
 * Computes aggregate metrics across all published dashboards.
 */
export function summarizePortfolio(dashboards: PublishedDashboard[]) {
  const liveCount = dashboards.filter((d) => d.status === 'live').length;
  const totalViews = dashboards.reduce((acc, d) => acc + d.totalViews, 0);
  const tokenGatedCount = dashboards.filter(
    (d) => d.accessLevel === 'client-token',
  ).length;
  const totalTests = dashboards.reduce(
    (acc, d) => acc + (d.versions[0]?.testsPassed ?? 0),
    0,
  );

  return {
    totalDashboards: dashboards.length,
    liveCount,
    totalViews,
    tokenGatedCount,
    totalTests,
  };
}
