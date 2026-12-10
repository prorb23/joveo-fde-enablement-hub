import { describe, it, expect } from 'vitest';
import {
  buildShareUrl,
  publishNewVersion,
  recordDashboardView,
  rotateDashboardToken,
  summarizePortfolio,
  updateDashboardAccess,
} from '../publishEngine';
import { INITIAL_PUBLISHED_DASHBOARDS } from '../../data/sprintTelemetry';

describe('publishEngine', () => {
  it('builds share URLs according to access level', () => {
    expect(buildShareUrl('demo', 'public', 'tok_1')).toBe('https://prorb23.github.io/demo/');
    expect(buildShareUrl('demo', 'client-token', 'tok_1')).toBe(
      'https://prorb23.github.io/demo/?token=tok_1',
    );
    expect(buildShareUrl('demo', 'internal-only', 'tok_1')).toBe(
      'https://prorb23.github.io/demo/?internal=1&token=tok_1',
    );
  });

  it('rotates token and updates shareUrl', () => {
    const base = INITIAL_PUBLISHED_DASHBOARDS[0];
    const rotated = rotateDashboardToken(base, '99ff');
    expect(rotated.accessToken).toContain('99ff');
    expect(rotated.shareUrl).toContain('99ff');
  });

  it('publishes a new version and bumps minor version', () => {
    const base = INITIAL_PUBLISHED_DASHBOARDS[0];
    const updated = publishNewVersion(base, 'Added Slack webhook', 28, 'Now');
    expect(updated.activeVersion).toBe('v1.3.0');
    expect(updated.versions[0].changelog).toBe('Added Slack webhook');
    expect(updated.versions.length).toBe(base.versions.length + 1);
  });

  it('records view events and updates average dwell time', () => {
    const base = INITIAL_PUBLISHED_DASHBOARDS[1];
    const updated = recordDashboardView(base, 'Joveo CSM', 'Client CSM', 300);
    expect(updated.totalViews).toBe(base.totalViews + 1);
    expect(updated.viewEvents[0].viewerLabel).toBe('Joveo CSM');
  });

  it('updates access level and summarizes portfolio', () => {
    const updated = updateDashboardAccess(
      INITIAL_PUBLISHED_DASHBOARDS[1],
      'client-token',
      'live',
    );
    expect(updated.shareUrl).toContain('?token=');
    const summary = summarizePortfolio(INITIAL_PUBLISHED_DASHBOARDS);
    expect(summary.totalDashboards).toBe(INITIAL_PUBLISHED_DASHBOARDS.length);
    expect(summary.totalViews).toBeGreaterThan(0);
  });
});
