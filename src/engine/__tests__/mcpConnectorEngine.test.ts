import { describe, it, expect } from 'vitest';
import { compileMcpSlashCommand } from '../mcpConnectorEngine';

describe('mcpConnectorEngine', () => {
  it('compiles /mojo-retarget into joveo_mojo_social_retarget MCP call', () => {
    const res = compileMcpSlashCommand('/mojo-retarget channel=Instagram dropoff=90');
    expect(res.toolName).toBe('joveo_mojo_social_retarget');
    expect(res.arguments.channel).toBe('Instagram');
    expect(res.arguments.dropoff_pct).toBe(90);
  });

  it('compiles /slot-rotate into joveo_slots_autopilot MCP call', () => {
    const res = compileMcpSlashCommand('/slot-rotate board=LinkedIn max_slots=30');
    expect(res.toolName).toBe('joveo_slots_autopilot');
    expect(res.arguments.max_slots).toBe(30);
  });

  it('compiles /tandem-audit into joveo_tandem_coe_audit MCP call', () => {
    const res = compileMcpSlashCommand('/tandem-audit ats=Workday target=CPA_25_reduction');
    expect(res.toolName).toBe('joveo_tandem_coe_audit');
    expect(res.arguments.ats_provider).toBe('Workday');
  });
});
