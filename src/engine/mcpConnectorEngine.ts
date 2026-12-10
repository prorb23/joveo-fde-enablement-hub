export interface McpCommandResult {
  command: string;
  toolName: string;
  arguments: Record<string, string | number>;
  summary: string;
  projectedImpact: string;
  dashboardSlug: string;
}

/**
 * Compiles a non-engineer's Slack/Claude skill command into a structured MCP tool call
 * and deterministic Joveo AI CoE execution summary.
 */
export function compileMcpSlashCommand(rawCommand: string): McpCommandResult {
  const trimmed = rawCommand.trim();
  const tokens = trimmed.split(/\s+/);
  const slash = (tokens[0] || '/tandem-audit').toLowerCase();

  const args: Record<string, string | number> = {};
  for (const tok of tokens.slice(1)) {
    const eqIdx = tok.indexOf('=');
    if (eqIdx > 0) {
      const k = tok.slice(0, eqIdx);
      const v = tok.slice(eqIdx + 1);
      const num = Number(v);
      args[k] = Number.isFinite(num) && v !== '' ? num : v;
    }
  }

  if (slash === '/mojo-retarget') {
    const channel = String(args.channel ?? 'Instagram + LinkedIn');
    const dropoff = Number(args.dropoff ?? 90);
    return {
      command: trimmed,
      toolName: 'joveo_mojo_social_retarget',
      arguments: { channel, dropoff_pct: dropoff, mode: 'cookieless' },
      summary: `Activated AI Social Advertising retargeting on ${channel} for ${dropoff}% apply drop-off cohort.`,
      projectedImpact: '+40% apply-to-hire conversion & 30% lower cost-per-hire (Joveo benchmark)',
      dashboardSlug: 'mojo-social-retarget-report',
    };
  }

  if (slash === '/slot-rotate') {
    const board = String(args.board ?? 'LinkedIn');
    const maxSlots = Number(args.max_slots ?? 25);
    return {
      command: trimmed,
      toolName: 'joveo_slots_autopilot',
      arguments: { publisher: board, max_slots: maxSlots, priority_rule: 'critical_first' },
      summary: `Rotated top ${maxSlots} high-priority requisitions into ${board} paid slots with 100% utilization.`,
      projectedImpact: '+33% qualified applicants & 25% lower CPA',
      dashboardSlug: 'mojo-slot-utilization-audit',
    };
  }

  const ats = String(args.ats ?? 'Workday');
  const target = String(args.target ?? 'CPA_25_reduction');
  return {
    command: trimmed || '/tandem-audit ats=Workday target=CPA_25_reduction',
    toolName: 'joveo_tandem_coe_audit',
    arguments: { ats_provider: ats, optimization_goal: target, writeback: 'enabled' },
    summary: `Audited ${ats} bi-directional sync, Tandem 0–100 scoring, and 500+ channel pacing for ${target}.`,
    projectedImpact: '40% recruiter admin time saved + 25% CPA reduction',
    dashboardSlug: 'tandem-workday-coe-audit',
  };
}
