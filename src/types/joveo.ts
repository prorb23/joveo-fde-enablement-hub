export type AccessLevel = 'public' | 'client-token' | 'internal-only';
export type PublishStatus = 'live' | 'draft' | 'revoked';

export interface DashboardVersion {
  version: string;
  timestamp: string;
  author: string;
  changelog: string;
  testsPassed: number;
  bundleSizeKb: number;
}

export interface ViewEvent {
  id: string;
  viewerLabel: string;
  role: 'Client CSM' | 'VP Engineering' | 'Talent Lead' | 'Internal AI CoE';
  durationSec: number;
  timestamp: string;
}

export interface PublishedDashboard {
  id: string;
  slug: string;
  startupName: string;
  title: string;
  domain: string;
  shareUrl: string;
  accessLevel: AccessLevel;
  accessToken: string;
  activeVersion: string;
  versions: DashboardVersion[];
  totalViews: number;
  uniqueViewers: number;
  avgDwellSec: number;
  viewEvents: ViewEvent[];
  status: PublishStatus;
}

export type ModelTier = 'flash_lite' | 'flash' | 'pro';
export type AgentStage =
  | 'scrape'
  | 'analyze'
  | 'ideate'
  | 'engine'
  | 'ui'
  | 'eval'
  | 'outreach';

export interface AgentTaskTrace {
  id: string;
  stage: AgentStage;
  role: string;
  model: ModelTier;
  tokensUsed: number;
  latencyMs: number;
  cacheHitRate: number;
  tasksCompleted: number;
}

export interface OutreachChannelMetric {
  platform: 'LinkedIn' | 'Instagram' | 'GitHub' | 'Apply Email';
  impressions: number;
  interactions: number;
  artifactsShipped: number;
  highlight: string;
}

export type JobBoardChannel =
  | 'Indeed'
  | 'LinkedIn'
  | 'ZipRecruiter'
  | 'Niche Tech'
  | 'Programmatic DSP';

export interface ChannelPerformance {
  channel: JobBoardChannel;
  weightPct: number;
  cpcUsd: number;
  applyRatePct: number;
  hireRatePct: number;
}

export interface RecruitingScenario {
  id: string;
  name: string;
  clientProfile: string;
  monthlyBudgetUsd: number;
  targetHires: number;
  channels: ChannelPerformance[];
}

export interface EvalTestCase {
  id: string;
  name: string;
  category: 'Structured JSON' | 'PII Guard' | 'Hallucination Check' | 'Playbook Rule';
  model: ModelTier;
  promptSnippet: string;
  rawOutput: string;
  requiredKeys: string[];
  forbiddenPatterns: string[];
  latencyMs: number;
  tokens: number;
}

export interface EvalResult {
  id: string;
  name: string;
  category: EvalTestCase['category'];
  model: ModelTier;
  jsonValid: boolean;
  missingKeys: string[];
  piiOrLeakFlags: string[];
  passed: boolean;
  scorePct: number;
  latencyMs: number;
  tokens: number;
}

export interface SocialLink {
  id: 'linkedin' | 'instagram' | 'github' | 'twitter' | 'email';
  label: string;
  handle: string;
  url: string;
  note: string;
}
