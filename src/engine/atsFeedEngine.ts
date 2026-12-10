export type AtsProvider =
  | 'Workday'
  | 'Greenhouse'
  | 'iCIMS'
  | 'Bullhorn'
  | 'Darwinbox';

export interface ParsedJobReq {
  req_id: string;
  title: string;
  location: string;
  cpc_cap: number;
  apply_url: string;
  priority: 'critical' | 'standard' | 'evergreen';
  slotAssigned: boolean;
  issues: string[];
}

export interface FeedValidationSummary {
  ats: AtsProvider;
  totalReqs: number;
  validReqs: number;
  errorCount: number;
  slotCapacity: number;
  slotsUsed: number;
  slotUtilizationPct: number;
  reqs: ParsedJobReq[];
}

/**
 * Parses and validates an ATS job feed (JSON array or simplified XML <job> blocks)
 * and computes MOJO AI job-slot rotation assignments.
 */
export function validateAndAllocateFeed(
  rawInput: string,
  ats: AtsProvider,
  slotCapacity = 3,
): FeedValidationSummary {
  const rawItems = parseRawFeedItems(rawInput);
  const seenIds = new Set<string>();

  const preliminary: Omit<ParsedJobReq, 'slotAssigned'>[] = rawItems.map((item, idx) => {
    const req_id = String(item.req_id ?? '').trim() || `MISSING_ID_${idx + 1}`;
    const title = String(item.title ?? '').trim();
    const location = String(item.location ?? '').trim();
    const cpc_cap = Number(item.cpc_cap ?? 0);
    const apply_url = String(item.apply_url ?? '').trim();
    const priorityRaw = String(item.priority ?? 'standard').toLowerCase();
    const priority: ParsedJobReq['priority'] =
      priorityRaw === 'critical' || priorityRaw === 'evergreen'
        ? priorityRaw
        : 'standard';

    const issues: string[] = [];
    if (!item.req_id) issues.push('Missing req_id');
    else if (seenIds.has(req_id)) issues.push(`Duplicate req_id: ${req_id}`);
    seenIds.add(req_id);

    if (!title) issues.push('Missing job title');
    if (!location) issues.push('Missing location');
    if (!Number.isFinite(cpc_cap) || cpc_cap <= 0) issues.push('Invalid cpc_cap (must be > 0)');
    if (!apply_url.startsWith('https://')) issues.push('apply_url must use HTTPS');

    return { req_id, title, location, cpc_cap, apply_url, priority, issues };
  });

  // Sort valid reqs by priority (critical > standard > evergreen) for MOJO slot allocation
  const priorityRank: Record<ParsedJobReq['priority'], number> = {
    critical: 0,
    standard: 1,
    evergreen: 2,
  };

  let slotsRemaining = Math.max(0, slotCapacity);
  const sortedValidIndices = preliminary
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => r.issues.length === 0)
    .sort((a, b) => priorityRank[a.r.priority] - priorityRank[b.r.priority]);

  const slottedSet = new Set<number>();
  for (const { i } of sortedValidIndices) {
    if (slotsRemaining > 0) {
      slottedSet.add(i);
      slotsRemaining -= 1;
    }
  }

  const reqs: ParsedJobReq[] = preliminary.map((r, i) => ({
    ...r,
    slotAssigned: slottedSet.has(i),
  }));

  const validReqs = reqs.filter((r) => r.issues.length === 0).length;
  const errorCount = reqs.reduce((acc, r) => acc + r.issues.length, 0);
  const slotsUsed = slottedSet.size;
  const slotUtilizationPct =
    slotCapacity > 0 ? Math.min(100, Math.round((slotsUsed / slotCapacity) * 100)) : 0;

  return {
    ats,
    totalReqs: reqs.length,
    validReqs,
    errorCount,
    slotCapacity,
    slotsUsed,
    slotUtilizationPct,
    reqs,
  };
}

function parseRawFeedItems(raw: string): Record<string, unknown>[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return [];
    }
  }

  // Lightweight XML <job>...</job> extractor
  const jobBlocks = trimmed.match(/<job>[\s\S]*?<\/job>/gi) ?? [];
  return jobBlocks.map((block) => {
    const extract = (tag: string) => {
      const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i'));
      return m ? m[1].trim() : '';
    };
    return {
      req_id: extract('req_id'),
      title: extract('title'),
      location: extract('location'),
      cpc_cap: extract('cpc_cap'),
      apply_url: extract('apply_url'),
      priority: extract('priority') || 'standard',
    };
  });
}

/**
 * Generates a Tandem bi-directional ATS write-back payload for a candidate.
 */
export function buildAtsWriteBackPayload(
  ats: AtsProvider,
  reqId: string,
  candidateId: string,
  tandemScore: number,
) {
  const clampedScore = Math.max(0, Math.min(100, Math.round(tandemScore)));
  return {
    atsProvider: ats,
    requisitionId: reqId,
    candidateId,
    tandemEvidenceScore: clampedScore,
    recommendedStage:
      clampedScore >= 80 ? 'Hiring Manager Fast-Track' : clampedScore >= 60 ? 'Recruiter Screen' : 'Nurture Pool',
    cookielessSourceAttribution: 'MOJO_PROGRAMMATIC_DSP',
    syncMode: 'BI_DIRECTIONAL_WRITE_BACK',
  };
}
