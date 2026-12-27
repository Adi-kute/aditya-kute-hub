import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Github,
  Globe,
  Lock,
  Plus,
  Radio,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type {
  AdminMode,
  GitHubProfileSnapshot,
  NavTab,
  ProfileData,
  ProjectItem,
} from '../types';
import { ProjectCard } from './ProjectCard';

interface OverviewViewProps {
  profile: ProfileData;
  projects: ProjectItem[];
  githubProfile: GitHubProfileSnapshot | null;
  githubRepoCount: number;
  adminMode: AdminMode;
  syncStatusLabel: string;
  onNavigate: (tab: NavTab) => void;
  onInspectProject: (project: ProjectItem) => void;
  onEditProject: (project: ProjectItem) => void;
  onDeleteProject: (project: ProjectItem) => void;
  onAddProject: () => void;
  onOpenAdmin: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  profile,
  projects,
  githubProfile,
  githubRepoCount,
  adminMode,
  syncStatusLabel,
  onNavigate,
  onInspectProject,
  onEditProject,
  onDeleteProject,
  onAddProject,
  onOpenAdmin,
}) => {
  const isAdmin = adminMode !== 'locked';
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const displayedProjects = featured.length > 0 ? featured : projects.slice(0, 3);
  const activeCount = projects.filter((p) => p.status === 'Active' || p.status === 'In Progress').length;
  const cyberIotCount = projects.filter(
    (p) => p.category === 'Cybersecurity' || p.category === 'IoT' || p.category === 'Embedded'
  ).length;

  const kpis = [
    {
      code: 'KPI-01',
      value: String(projects.length).padStart(2, '0'),
      label: 'Tracked Projects',
      hint: `${cyberIotCount} Cyber / IoT focused`,
    },
    {
      code: 'KPI-02',
      value: String(activeCount).padStart(2, '0'),
      label: 'Active / Building',
      hint: 'Live lab & roadmap',
    },
    {
      code: 'KPI-03',
      value: String(githubRepoCount || githubProfile?.public_repos || 1).padStart(2, '0'),
      label: 'Public GitHub Repos',
      hint: `@${profile.handle}`,
    },
    {
      code: 'KPI-04',
      value: '85.41',
      label: 'Diploma Score / 100',
      hint: 'Vidyalankar Polytechnic',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-up">
      {/* HERO COMMAND HEADER */}
      <section className="cyber-card emerald-dot-matrix relative overflow-hidden rounded-[24px] p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-64 w-64 rounded-full bg-accent-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent-500/35 bg-accent-500/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-accent-300">
                <span className="live-dot !h-1.5 !w-1.5" />
                {profile.status}
              </span>
              <span className="rounded-full border border-white/12 bg-black/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55">
                {syncStatusLabel}
              </span>
            </div>

            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent-400">
              {profile.role} · {profile.location}
            </div>

            <h1 className="t-display mt-2 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
              <span className="t-outline-text mr-3 block sm:inline">Hey, I&apos;m</span>
              <span>Aditya.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-[15px]">
              {profile.bio[0]}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-5 py-2.5 text-xs font-semibold text-night transition hover:bg-accent-400"
              >
                Explore All Projects
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {isAdmin ? (
                <button
                  type="button"
                  onClick={onAddProject}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent-400/50 bg-accent-500/15 px-4 py-2.5 text-xs font-semibold text-accent-200 transition hover:bg-accent-500/25"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Project
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white/80 transition hover:border-accent-400/50 hover:text-white"
                >
                  <Lock className="h-3.5 w-3.5 text-accent-400" />
                  Unlock Admin
                </button>
              )}

              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-4 py-2.5 text-xs font-medium text-white/75 transition hover:border-white/35 hover:text-white"
              >
                <Globe className="h-3.5 w-3.5" />
                Portfolio
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-4 py-2.5 text-xs font-medium text-white/75 transition hover:border-white/35 hover:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right Avatar & Terminal Callsign Card */}
          <div className="flex shrink-0 flex-col items-start gap-4 sm:flex-row lg:flex-col lg:items-end">
            <div className="relative flex items-center gap-4 rounded-[20px] border border-white/12 bg-black/70 p-4 backdrop-blur-md">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-accent-400/40 bg-graphite shadow-[0_0_25px_rgba(16,185,129,0.2)] sm:h-20 sm:w-20">
                <img
                  src={githubProfile?.avatar_url || profile.avatarUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-400">
                  {profile.callsign}
                </div>
                <div className="t-display text-2xl font-bold text-white">{profile.name}</div>
                <div className="font-mono text-[11px] text-white/55">@{profile.handle} · IST</div>
              </div>
            </div>

            <div className="w-full max-w-[290px] rounded-md border border-white/10 bg-black/65 p-3 font-mono text-[10px] leading-relaxed text-white/60">
              <div className="mb-1 flex items-center gap-1.5 text-accent-400">
                <Terminal className="h-3 w-3" />
                <span>root@adi-kute:~$ status --brief</span>
              </div>
              <div>
                <span className="text-white/35">BOARD  :</span> ESP32 / Arduino
              </div>
              <div>
                <span className="text-white/35">SEC    :</span> Burp · Kali · OWASP
              </div>
              <div>
                <span className="text-white/35">SYNC   :</span>{' '}
                <span className="text-accent-300">GitHub ↔ Portfolio ↔ App</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 TELEMETRY KPI TILES */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.code} className="cyber-card relative rounded-[20px] p-4 sm:p-5">
            <span className="absolute right-3 top-3 font-mono text-[9px] text-white/25">+</span>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
              {kpi.code}
            </div>
            <div className="t-display mt-2 text-4xl font-bold text-white tabular-nums sm:text-5xl">
              {kpi.value}
            </div>
            <div className="mt-1.5 text-xs font-medium text-white/80">{kpi.label}</div>
            <div className="mt-0.5 font-mono text-[10px] text-accent-400/80">{kpi.hint}</div>
          </div>
        ))}
      </section>

      {/* FEATURED WORK */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="t-label">Selected builds</div>
            <h2 className="t-display mt-1 text-3xl font-bold text-white sm:text-4xl">
              Featured Projects
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent-400 transition hover:text-accent-300"
          >
            View all ({projects.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {displayedProjects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
              total={projects.length}
              isAdmin={isAdmin}
              onInspect={onInspectProject}
              onEdit={onEditProject}
              onDelete={onDeleteProject}
            />
          ))}
        </div>
      </section>

      {/* STATEMENT + CURRENTLY BENTO ROW */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="cyber-card relative overflow-hidden rounded-[24px] p-6 sm:p-7 lg:col-span-5">
          <div className="t-label">What I believe</div>
          <h3 className="t-display mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
            {profile.statement}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-white/65">{profile.statementSub}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 font-mono text-[10px] text-accent-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Security Testing
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-white/75">
              <Cpu className="h-3.5 w-3.5 text-accent-400" /> ESP32 &amp; IoT
            </span>
          </div>
        </div>

        <div className="cyber-card rounded-[24px] p-6 sm:p-7 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <div className="t-label">Live activity feed</div>
              <h3 className="t-display mt-1 text-2xl font-bold text-white sm:text-3xl">
                Currently Active
              </h3>
            </div>
            <Radio className="h-5 w-5 text-accent-400" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {profile.currently.map((item) => (
              <div
                key={item.label}
                className="rounded-md border border-white/10 bg-black/50 p-3.5 transition hover:border-accent-500/30"
              >
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-400">
                  {item.label}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
