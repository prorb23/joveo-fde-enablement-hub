import { describe, it, expect } from 'vitest';
import {
  buildAtsWriteBackPayload,
  validateAndAllocateFeed,
} from '../atsFeedEngine';

describe('atsFeedEngine', () => {
  it('parses XML job feeds, flags missing HTTPS/CPC, and allocates slots by priority', () => {
    const xml = `
      <feed>
        <job>
          <req_id>WD-101</req_id>
          <title>AI Enablement Engineer</title>
          <location>Hyderabad, India</location>
          <cpc_cap>1.85</cpc_cap>
          <apply_url>https://careers.joveo.com/apply/101</apply_url>
          <priority>critical</priority>
        </job>
        <job>
          <req_id>WD-102</req_id>
          <title>Customer Success Lead</title>
          <location>Remote</location>
          <cpc_cap>0</cpc_cap>
          <apply_url>http://insecure.example.com/102</apply_url>
          <priority>standard</priority>
        </job>
      </feed>
    `;
    const res = validateAndAllocateFeed(xml, 'Workday', 1);
    expect(res.totalReqs).toBe(2);
    expect(res.validReqs).toBe(1);
    expect(res.errorCount).toBe(2);
    expect(res.slotsUsed).toBe(1);
    expect(res.slotUtilizationPct).toBe(100);
    expect(res.reqs[0].slotAssigned).toBe(true);
    expect(res.reqs[1].slotAssigned).toBe(false);
  });

  it('builds bi-directional ATS write-back payload with clamped Tandem score', () => {
    const payload = buildAtsWriteBackPayload('Greenhouse', 'GH-55', 'cand_9', 94);
    expect(payload.atsProvider).toBe('Greenhouse');
    expect(payload.tandemEvidenceScore).toBe(94);
    expect(payload.recommendedStage).toBe('Hiring Manager Fast-Track');
    expect(payload.syncMode).toBe('BI_DIRECTIONAL_WRITE_BACK');
  });
});
