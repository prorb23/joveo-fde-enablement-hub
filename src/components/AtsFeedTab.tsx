import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  Database,
  Sparkles,
} from 'lucide-react';
import {
  AtsProvider,
  buildAtsWriteBackPayload,
  validateAndAllocateFeed,
} from '../engine/atsFeedEngine';

const ATS_PROVIDERS: AtsProvider[] = [
  'Workday',
  'Greenhouse',
  'iCIMS',
  'Bullhorn',
  'Darwinbox',
];

const SAMPLE_XML_FEED = `<feed>
  <job>
    <req_id>JV-401</req_id>
    <title>AI Enablement Fellow (Forward Deployed Engineer)</title>
    <location>Hyderabad / Remote</location>
    <cpc_cap>2.10</cpc_cap>
    <apply_url>https://careers.joveo.com/apply/401</apply_url>
    <priority>critical</priority>
  </job>
  <job>
    <req_id>JV-402</req_id>
    <title>Senior Programmatic Media Strategist</title>
    <location>Bangalore, IN</location>
    <cpc_cap>1.65</cpc_cap>
    <apply_url>https://careers.joveo.com/apply/402</apply_url>
    <priority>standard</priority>
  </job>
  <job>
    <req_id>JV-403</req_id>
    <title>Enterprise Customer Success Manager (RPO)</title>
    <location>Remote, US</location>
    <cpc_cap>0</cpc_cap>
    <apply_url>http://legacy-ats.example.com/403</apply_url>
    <priority>critical</priority>
  </job>
  <job>
    <req_id>JV-404</req_id>
    <title>Staff Data Engineer (Cookieless Attribution)</title>
    <location>Hyderabad, IN</location>
    <cpc_cap>2.45</cpc_cap>
    <apply_url>https://careers.joveo.com/apply/404</apply_url>
    <priority>evergreen</priority>
  </job>
</feed>`;

const CLEAN_XML_FEED = SAMPLE_XML_FEED.replace('<cpc_cap>0</cpc_cap>', '<cpc_cap>1.90</cpc_cap>').replace(
  'http://legacy-ats.example.com/403',
  'https://careers.joveo.com/apply/403',
);

export function AtsFeedTab() {
  const [ats, setAts] = useState<AtsProvider>('Workday');
  const [rawFeed, setRawFeed] = useState<string>(SAMPLE_XML_FEED);
  const [slotCapacity, setSlotCapacity] = useState<number>(3);
  const [tandemScore, setTandemScore] = useState<number>(88);

  const summary = validateAndAllocateFeed(rawFeed, ats, slotCapacity);
  const firstValidReq = summary.reqs.find((r) => r.issues.length === 0)?.req_id ?? 'JV-401';
  const writeBackJson = buildAtsWriteBackPayload(ats, firstValidReq, 'cand_9042', tandemScore);

  return (
    <div className="space-y-6">
      {/* ATS Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#EAEAEA] bg-white p-5">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
            <Database className="h-3.5 w-3.5 text-[#0070F3]" />
            MOJO AI • ATS Feed Hygiene &amp; Slot Rotation
          </div>
          <h2 className="mt-1 text-base font-semibold tracking-tight text-[#171717]">
            XML / JSON Job-Feed Validator &amp; Bi-Directional ATS Write-Back
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ATS_PROVIDERS.map((provider) => (
            <button
              key={provider}
              type="button"
              onClick={() => setAts(provider)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                ats === provider
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#EAEAEA] bg-[#FAFAFA] text-[#666666] hover:border-[#D4D4D4] hover:text-[#171717]'
              }`}
            >
              {provider}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Parsed Requisitions
          </div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-[#171717]">
            {summary.totalReqs}
          </div>
          <div className="mt-1 text-xs text-[#666666]">Synced from {summary.ats}</div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Valid Programmatic Reqs
          </div>
          <div className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#171717]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {summary.validReqs}
          </div>
          <div className="mt-1 text-xs text-[#666666]">Ready for 500+ channels</div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Feed Hygiene Errors
          </div>
          <div className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#171717]">
            <span
              className={`h-2 w-2 rounded-full ${
                summary.errorCount === 0 ? 'bg-emerald-500' : 'bg-[#EE0000]'
              }`}
            />
            {summary.errorCount}
          </div>
          <div className="mt-1 text-xs text-[#666666]">CPC &amp; HTTPS checks</div>
        </div>
        <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#666666]">
            Paid Slot Utilization
          </div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-[#0070F3]">
            {summary.slotUtilizationPct}%
          </div>
          <div className="mt-1 text-xs text-[#666666]">
            {summary.slotsUsed} / {summary.slotCapacity} slots active
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Raw XML/JSON Editor */}
        <div className="space-y-3 rounded-lg border border-[#EAEAEA] bg-white p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
              ATS XML / JSON Feed Input
            </span>
            <div className="flex gap-1.5">
              {summary.errorCount > 0 && (
                <button
                  type="button"
                  onClick={() => setRawFeed(CLEAN_XML_FEED)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#0070F3] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#0060DF]"
                >
                  <Sparkles className="h-3 w-3" />
                  Auto-Fix Hygiene
                </button>
              )}
              <button
                type="button"
                onClick={() => setRawFeed(SAMPLE_XML_FEED)}
                className="rounded-md border border-[#EAEAEA] bg-[#FAFAFA] px-2.5 py-1 text-[11px] text-[#171717] hover:border-[#D4D4D4]"
              >
                Reset
              </button>
            </div>
          </div>

          <textarea
            rows={13}
            value={rawFeed}
            onChange={(e) => setRawFeed(e.target.value)}
            className="w-full rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3 font-mono text-[11px] leading-relaxed text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
          />

          <div>
            <div className="flex justify-between text-xs text-[#4D4D4D]">
              <span>Paid Publisher Slot Capacity</span>
              <span className="font-mono font-semibold text-[#171717]">{slotCapacity} slots</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={slotCapacity}
              onChange={(e) => setSlotCapacity(Number(e.target.value))}
              className="mt-2 w-full accent-[#171717]"
            />
          </div>
        </div>

        {/* Parsed Results + Write-Back */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
            <h3 className="mb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-[#666666]">
              Validated Requisitions &amp; MOJO Slot Allocation
            </h3>
            <div className="space-y-2.5">
              {summary.reqs.map((req) => (
                <div
                  key={req.req_id}
                  className={`rounded-md border p-3 ${
                    req.issues.length === 0
                      ? 'border-[#EAEAEA] bg-[#FAFAFA]'
                      : 'border-[#EE0000]/30 bg-[#EE0000]/[0.03]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#0070F3]">
                        {req.req_id}
                      </span>
                      <span className="text-xs font-medium text-[#171717]">
                        {req.title || '(Missing Title)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded border border-[#EAEAEA] bg-white px-2 py-0.5 font-mono text-[10px] uppercase text-[#666666]">
                        {req.priority}
                      </span>
                      {req.slotAssigned ? (
                        <span className="inline-flex items-center gap-1 rounded border border-[#EAEAEA] bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#171717]">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" /> SLOTTED
                        </span>
                      ) : (
                        <span className="rounded border border-[#EAEAEA] bg-white px-2 py-0.5 font-mono text-[10px] text-[#888888]">
                          QUEUED
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-[#666666]">
                    <span>{req.location}</span>
                    <span className="font-mono">CPC Cap: ${req.cpc_cap.toFixed(2)}</span>
                    <span className="max-w-xs truncate font-mono">{req.apply_url}</span>
                  </div>
                  {req.issues.length > 0 && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-[#EE0000]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {req.issues.join(' • ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Tandem Bi-Directional Write-Back */}
          <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#171717]">
                <ArrowLeftRight className="h-3.5 w-3.5 text-[#0070F3]" />
                Tandem 0–100 Evidence Score → {ats} Bi-Directional Write-Back
              </div>
              <span className="font-mono text-xs font-semibold text-[#171717]">
                Score: {tandemScore}/100
              </span>
            </div>
            <input
              type="range"
              min={35}
              max={100}
              value={tandemScore}
              onChange={(e) => setTandemScore(Number(e.target.value))}
              className="mt-2 w-full accent-[#171717]"
            />
            <pre className="mt-3 overflow-x-auto rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3 font-mono text-[11px] text-[#171717]">
              {JSON.stringify(writeBackJson, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
