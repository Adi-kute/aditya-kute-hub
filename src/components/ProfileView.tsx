import React, { useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Copy,
  FileDown,
  Github,
  Globe,
  GraduationCap,
  Mail,
} from 'lucide-react';
import type { ProfileData } from '../types';

interface ProfileViewProps {
  profile: ProfileData;
  clockText: string;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ profile, clockText }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="t-label">Portfolio mirror · {profile.location}</div>
          <h1 className="t-display mt-1 text-4xl font-bold text-white sm:text-5xl">
            Profile &amp; Stack
          </h1>
        </div>
        <a
          href={profile.resumeUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition hover:border-accent-400/50 hover:text-accent-200"
        >
          <FileDown className="h-4 w-4 text-accent-400" />
          Download Résumé
        </a>
      </div>

      {/* Component Board from GitHub README */}
      <section>
        <div className="mb-3">
          <div className="t-label">Component board</div>
          <h2 className="t-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Hardware, Security &amp; Code
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {profile.componentBoard.map((group) => (
            <div key={group.label} className="cyber-card rounded-[20px] p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-400">
                {group.label}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/80"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}

          {/* Quick Facts terminal card */}
          <div className="cyber-card rounded-[20px] border-accent-500/25 p-5 font-mono text-[11px]">
            <div className="text-[10px] uppercase tracking-[0.16em] text-accent-400">
              QUICK FACTS
            </div>
            <div className="mt-3 space-y-1.5">
              {Object.entries(profile.quickFacts).map(([key, val]) => (
                <div key={key} className="flex gap-2">
                  <span className="w-20 shrink-0 text-white/35">{key}</span>
                  <span className="text-white/80">: {val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Experience & Education */}
      <section>
        <div className="mb-3">
          <div className="t-label">Experience &amp; education</div>
          <h2 className="t-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Learning By Doing
          </h2>
        </div>
        <div className="space-y-4">
          {profile.experience.map((exp) => (
            <div key={exp.id} className="cyber-card rounded-[24px] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-400">
                    {exp.type === 'work' ? (
                      <Briefcase className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                    ) : (
                      <GraduationCap className="h-[18px] w-[18px]" />
                    )}
                  </span>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                      {exp.index} · {exp.period}
                      {exp.location ? ` · ${exp.location}` : ''}
                    </div>
                    <h3 className="t-display mt-1 text-2xl font-bold text-white sm:text-3xl">
                      {exp.organization}
                    </h3>
                    <div className="text-sm font-medium text-accent-300">{exp.role}</div>
                  </div>
                </div>
              </div>

              <ul className="mt-4 space-y-2">
                {exp.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-white/70">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {exp.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-white/65"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How I Think */}
      <section>
        <div className="mb-3">
          <div className="t-label">How I think</div>
          <h2 className="t-display mt-1 text-2xl font-bold text-white sm:text-3xl">
            Engineering Principles
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {profile.principles.map((p) => (
            <div key={p.index} className="cyber-card rounded-[20px] p-5">
              <div className="font-mono text-xs text-accent-400">{p.index} / 03</div>
              <h3 className="t-display mt-2 text-2xl font-bold text-white">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Signature Pale Blueprint Contact Frame matching aditya-kute.netlify.app */}
      <section className="pale-blueprint-surface rounded-[28px] p-4 sm:p-8">
        <div className="rounded-[24px] border border-white/10 bg-night p-6 text-white shadow-2xl sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
            <span className="inline-flex items-center gap-2 text-accent-300">
              <span className="live-dot !h-1.5 !w-1.5" />
              {profile.status}
            </span>
            <span className="tabular-nums">Mumbai · IST {clockText}</span>
          </div>

          <h2 className="t-display mt-6 text-5xl font-bold tracking-tight text-white sm:text-6xl">
            LET&apos;S TALK.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/65">
            Building something in IoT, embedded systems, or cybersecurity? Reach out anytime or connect on GitHub.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${profile.email}?subject=Hello%20from%20Aditya%20Kute%20Hub`}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-5 py-2.5 text-xs font-semibold text-night transition hover:bg-accent-400"
            >
              <Mail className="h-3.5 w-3.5" />
              Contact Me
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono text-xs text-white/80 transition hover:border-accent-400/50"
            >
              {copiedEmail ? <Check className="h-3.5 w-3.5 text-accent-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedEmail ? 'Copied!' : profile.email}
            </button>
            <a
              href={profile.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-4 py-2.5 text-xs text-white/75 hover:text-white"
            >
              <Globe className="h-3.5 w-3.5" /> Portfolio <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-4 py-2.5 text-xs text-white/75 hover:text-white"
            >
              <Github className="h-3.5 w-3.5" /> GitHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
