import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, Lock, Plus, Search, X } from 'lucide-react';
import type { AdminMode, ProjectCategory, ProjectItem, ProjectStatus } from '../types';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../lib/utils';
import { ProjectCard } from './ProjectCard';

interface ProjectsViewProps {
  projects: ProjectItem[];
  adminMode: AdminMode;
  onInspect: (project: ProjectItem) => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (project: ProjectItem) => void;
  onAdd: () => void;
  onOpenAdmin: () => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  adminMode,
  onInspect,
  onEdit,
  onDelete,
  onAdd,
  onOpenAdmin,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ProjectCategory | 'All'>('All');
  const [status, setStatus] = useState<ProjectStatus | 'All'>('All');
  const [layout, setLayout] = useState<'grid' | 'compact'>('grid');

  const isAdmin = adminMode !== 'locked';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (status !== 'All' && p.status !== status) return false;
      if (!q) return true;
      const hay = [
        p.id,
        p.title,
        p.subtitle || '',
        p.summary,
        p.category,
        p.origin || '',
        ...p.tags,
        ...(p.hardware || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [projects, query, category, status]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="t-label">Project vault · single source of truth</div>
          <h1 className="t-display mt-1 text-4xl font-bold text-white sm:text-5xl">
            All Projects{' '}
            <span className="font-mono text-2xl font-normal text-accent-400 tabular-nums">
              /{String(projects.length).padStart(2, '0')}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-white/12 bg-black/60 p-1">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                layout === 'grid' ? 'bg-white/15 text-white' : 'text-white/45 hover:text-white'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('compact')}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                layout === 'compact' ? 'bg-white/15 text-white' : 'text-white/45 hover:text-white'
              }`}
              aria-label="Compact view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {isAdmin ? (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-4 py-2.5 text-xs font-semibold text-night transition hover:bg-accent-400"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white/75 transition hover:border-accent-400/50 hover:text-white"
            >
              <Lock className="h-3.5 w-3.5 text-accent-400" />
              Unlock to Edit
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="cyber-card space-y-3 rounded-[20px] p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, tag, ESP32, Burp Suite, AK-01..."
              className="w-full rounded-full border border-white/12 bg-black/70 py-2 pl-9 pr-9 text-sm text-white placeholder-white/35 outline-none transition focus:border-accent-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus | 'All')}
            className="rounded-full border border-white/12 bg-black/70 px-4 py-2 font-mono text-xs text-white/80 outline-none focus:border-accent-400"
            aria-label="Filter by status"
          >
            <option value="All" className="bg-graphite">
              All Statuses
            </option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s} className="bg-graphite">
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...PROJECT_CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            const count = cat === 'All' ? projects.length : projects.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                  active
                    ? 'border-accent-400 bg-accent-500/20 text-accent-200'
                    : 'border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white'
                }`}
              >
                {cat}{' '}
                <span className={active ? 'text-accent-300' : 'text-white/35'}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="cyber-card rounded-[24px] p-10 text-center">
          <div className="t-label inline-block">No matches</div>
          <p className="mt-3 text-sm text-white/65">
            No projects match your current search or filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setStatus('All');
            }}
            className="mt-4 rounded-full border border-white/20 px-4 py-2 text-xs text-white hover:border-accent-400"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          className={
            layout === 'grid'
              ? 'grid gap-4 md:grid-cols-2 xl:grid-cols-3'
              : 'grid gap-3 md:grid-cols-2'
          }
        >
          {filtered.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
              total={filtered.length}
              isAdmin={isAdmin}
              compact={layout === 'compact'}
              onInspect={onInspect}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};
