import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Mail,
} from 'lucide-react';
import { AUTHOR_PROFILE, SOCIAL_LINKS } from '../data/sprintTelemetry';

const ICON_MAP = {
  linkedin: Linkedin,
  instagram: Instagram,
  github: Github,
  email: Mail,
};

export function ConnectSocialsBar() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(AUTHOR_PROFILE.email);
    } catch {
      // ignore in headless
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <section
      id="connect-socials"
      className="mt-10 rounded-lg border border-[#EAEAEA] bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAEAEA] pb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#171717]">
            Connect with {AUTHOR_PROFILE.name}
          </h2>
          <p className="mt-0.5 text-xs text-[#666666]">
            {AUTHOR_PROFILE.role} • {AUTHOR_PROFILE.totalImpressions48h}+ 48h impressions •{' '}
            {AUTHOR_PROFILE.totalStartupsShipped} shipped prototypes at{' '}
            {AUTHOR_PROFILE.dailyQuotaUsedPct}% daily quota
          </p>
        </div>

        <button
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#171717] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#333333]"
        >
          {copiedEmail ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedEmail ? 'Email Copied' : `Copy ${AUTHOR_PROFILE.email}`}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SOCIAL_LINKS.map((link) => {
          const Icon = ICON_MAP[link.id];
          return (
            <a
              key={link.id}
              href={link.url}
              target={link.id === 'email' ? undefined : '_blank'}
              rel={link.id === 'email' ? undefined : 'noreferrer'}
              className="group rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3.5 transition hover:border-[#171717] hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717]">
                  <Icon className="h-3.5 w-3.5 text-[#0070F3]" />
                  {link.label}
                </span>
                <ExternalLink className="h-3 w-3 text-[#888888] transition group-hover:text-[#171717]" />
              </div>
              <div className="mt-1.5 truncate font-mono text-[11px] text-[#0070F3]">
                {link.handle}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#666666]">{link.note}</p>
            </a>
          );
        })}
      </div>
    </section>
  );
}
