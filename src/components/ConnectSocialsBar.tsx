import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Twitter,
} from 'lucide-react';
import { AUTHOR_PROFILE, SOCIAL_LINKS } from '../data/sprintTelemetry';

const ICON_MAP = {
  linkedin: Linkedin,
  instagram: Instagram,
  github: Github,
  twitter: Twitter,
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
      className="mt-10 rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-base font-bold text-white sm:text-lg">
            Connect with {AUTHOR_PROFILE.name}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {AUTHOR_PROFILE.role} • {AUTHOR_PROFILE.totalImpressions48h}+ 48h impressions •{' '}
            {AUTHOR_PROFILE.totalStartupsShipped} shipped prototypes at{' '}
            {AUTHOR_PROFILE.dailyQuotaUsedPct}% daily quota
          </p>
        </div>

        <button
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
        >
          {copiedEmail ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedEmail ? 'Email Copied!' : `Copy ${AUTHOR_PROFILE.email}`}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {SOCIAL_LINKS.map((link) => {
          const Icon = ICON_MAP[link.id];
          return (
            <a
              key={link.id}
              href={link.url}
              target={link.id === 'email' ? undefined : '_blank'}
              rel={link.id === 'email' ? undefined : 'noreferrer'}
              className="group rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-indigo-500/50 hover:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                  <Icon className="h-4 w-4 text-cyan-400" />
                  {link.label}
                </span>
                <ExternalLink className="h-3 w-3 text-slate-500 transition group-hover:text-cyan-300" />
              </div>
              <div className="mt-1.5 truncate font-mono text-[11px] text-indigo-300">
                {link.handle}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">{link.note}</p>
            </a>
          );
        })}
      </div>
    </section>
  );
}
