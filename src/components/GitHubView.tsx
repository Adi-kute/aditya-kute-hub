import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  GitFork,
  Github,
  PlusCircle,
  RefreshCw,
  Star,
} from 'lucide-react';
import type {
  AdminMode,
  GitHubProfileSnapshot,
  GitHubRepoItem,
  ProfileData,
  ProjectItem,
} from '../types';
import { generateReadmeProjectsMarkdown } from '../lib/githubSync';
import { formatShortDate } from '../lib/utils';

interface GitHubViewProps {
  profile: ProfileData;
  projects: ProjectItem[];
  githubProfile: GitHubProfileSnapshot | null;
  repos: GitHubRepoItem[];
  lastFetchedAt: string | null;
  loading: boolean;
  error: string | null;
  adminMode: AdminMode;
  onRefresh: () => void;
  onImportRepo: (repo: GitHubRepoItem) => void;
  onOpenAdmin: () => void;
}

export const GitHubView: React.FC<GitHubViewProps> = ({
  profile,
  projects,
  githubProfile,
  repos,
  lastFetchedAt,
  loading,
  error,
  adminMode,
  onRefresh,
  onImportRepo,
  onOpenAdmin,
}) => {
  const [copiedMd, setCopiedMd] = useState(false);
  const isAdmin = adminMode !== 'locked';
  const readmeMarkdown = generateReadmeProjectsMarkdown(projects);

  const handleCopyReadme = async () => {
    try {
      await navigator.clipboard.writeText(readmeMarkdown);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // ignore
    }
  };

  const displayName = githubProfile?.name || profile.name;
  const displayLogin = githubProfile?.login || profile.handle;
  const displayRepos = githubProfile?.public_repos ?? repos.length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="t-label">Live repository telemetry</div>
          <h1 className="t-display mt-1 text-4xl font-bold text-white sm:text-5xl">
            GitHub Feed
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white transition hover:border-accent-400/50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-accent-400' : ''}`} />
            {loading ? 'Refreshing...' : 'Sync Repos'}
          </button>
          <a
            href={githubProfile?.html_url || profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-4 py-2 text-xs font-semibold text-night transition hover:bg-accent-400"
          >
            Open GitHub
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          {error} Showing cached/seeded profile info.
        </div>
      )}

      {/* Profile Summary Telemetry Card */}
      <div className="cyber-card rounded-[24px] p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={githubProfile?.avatar_url || profile.avatarUrl}
              alt={displayName}
              className="h-16 w-16 rounded-2xl border border-accent-400/35 object-cover"
            />
            <div>
              <div className="flex items-center gap-2">
                <Github className="h-4 w-4 text-accent-400" />
                <span className="font-mono text-xs text-accent-300">@{displayLogin}</span>
              </div>
              <h2 className="t-display mt-0.5 text-2xl font-bold text-white sm:text-3xl">
                {displayName}
              </h2>
              <p className="mt-0.5 text-xs text-white/55">
                {githubProfile?.bio || 'Cybersecurity · IoT · Embedded Systems'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            <div className="rounded-md border border-white/10 bg-black/50 px-3.5 py-2.5 text-center">
              <div className="font-mono text-lg font-bold text-white tabular-nums">{displayRepos}</div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-white/45">Repos</div>
            </div>
            <div className="rounded-md border border-white/10 bg-black/50 px-3.5 py-2.5 text-center">
              <div className="font-mono text-lg font-bold text-white tabular-nums">
                {githubProfile?.followers ?? 0}
              </div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-white/45">Followers</div>
            </div>
            <div className="rounded-md border border-white/10 bg-black/50 px-3.5 py-2.5 text-center">
              <div className="font-mono text-lg font-bold text-accent-300 tabular-nums">
                {projects.length}
              </div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-white/45">Hub Items</div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 font-mono text-[10px] text-white/45">
          <span>
            Last live sync: {lastFetchedAt ? formatShortDate(lastFetchedAt) : 'Not synced yet (click Sync Repos)'}
          </span>
          <span className="text-accent-400/80">
            Note: Portfolio source is hosted privately / externally on Netlify
          </span>
        </div>
      </div>

      {/* Repositories Grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div className="t-label">Public repositories</div>
          {!isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="font-mono text-[10px] uppercase tracking-wider text-accent-400 hover:underline"
            >
              Unlock Admin to import repos
            </button>
          )}
        </div>

        {repos.length === 0 ? (
          <div className="cyber-card rounded-[20px] p-6 text-center text-sm text-white/60">
            Click <span className="text-accent-300">Sync Repos</span> to fetch live repositories from{' '}
            <code className="text-white/80">github.com/{profile.handle}</code>.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {repos.map((repo) => {
              const alreadyTracked = projects.some(
                (p) => p.githubUrl && p.githubUrl.toLowerCase().includes(repo.full_name.toLowerCase())
              );
              return (
                <div key={repo.id} className="cyber-card cyber-card-hover flex flex-col rounded-[20px] p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-white/40">
                        {repo.full_name}
                      </div>
                      <h3 className="t-display mt-1 text-2xl font-bold text-white">{repo.name}</h3>
                    </div>
                    <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-white/60">
                      {repo.private ? 'Private' : 'Public'}
                    </span>
                  </div>

                  <p className="mt-2.5 flex-1 text-sm text-white/65">
                    {repo.description ||
                      (repo.name.toLowerCase() === profile.handle.toLowerCase()
                        ? 'GitHub profile README repository (blueprint header, telemetry cards, component board).'
                        : 'No description set on GitHub yet.')}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-[11px] text-white/50">
                    {repo.language && (
                      <span className="inline-flex items-center gap-1.5 text-accent-300">
                        <span className="h-2 w-2 rounded-full bg-accent-400" />
                        {repo.language}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5" /> {repo.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5" /> {repo.forks_count}
                    </span>
                    <span>Updated {formatShortDate(repo.pushed_at || repo.updated_at)}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/80 transition hover:border-accent-400/50 hover:text-white"
                    >
                      View Repo <ArrowUpRight className="h-3 w-3" />
                    </a>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onImportRepo(repo)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-accent-500/15 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-300 transition hover:bg-accent-500/25"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        {alreadyTracked ? 'Import Again' : 'Import to Hub'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Auto-generated GitHub README Table */}
      <section className="cyber-card rounded-[24px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="t-label">Auto-sync helper</div>
            <h2 className="t-display mt-1 text-2xl font-bold text-white">
              README.md Projects Table
            </h2>
            <p className="mt-1 text-xs text-white/55">
              Drop this straight into <code className="text-accent-300">Adi-kute/README.md</code> under <code className="text-white/80">// 04 PROJECTS</code> to keep your GitHub profile mirrored with this app.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyReadme}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-4 py-2 text-xs font-semibold text-night transition hover:bg-accent-400"
          >
            {copiedMd ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedMd ? 'Copied Markdown' : 'Copy Markdown'}
          </button>
        </div>

        <pre className="mt-4 overflow-x-auto rounded-md border border-white/10 bg-black/80 p-4 font-mono text-[11px] leading-relaxed text-accent-200/90">
          {readmeMarkdown}
        </pre>
      </section>
    </div>
  );
};
