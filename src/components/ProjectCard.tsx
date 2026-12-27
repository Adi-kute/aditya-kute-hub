import React from 'react';
import {
  ArrowUpRight,
  Bot,
  Cpu,
  Globe,
  Microchip,
  Pencil,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../types';
import { getStatusBadgeClasses, safeExternalUrl } from '../lib/utils';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  total: number;
  isAdmin: boolean;
  compact?: boolean;
  onInspect: (project: ProjectItem) => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (project: ProjectItem) => void;
}

export function CategoryIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: ProjectCategory;
  className?: string;
}) {
  switch (category) {
    case 'Cybersecurity':
      return <ShieldCheck className={className} />;
    case 'IoT':
      return <Cpu className={className} />;
    case 'AI':
      return <Bot className={className} />;
    case 'Embedded':
      return <Microchip className={className} />;
    case 'Web':
    default:
      return <Globe className={className} />;
  }
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  index,
  total,
  isAdmin,
  compact = false,
  onInspect,
  onEdit,
  onDelete,
}) => {
  const statusStyle = getStatusBadgeClasses(project.status);
  const githubHref = safeExternalUrl(project.githubUrl);
  const liveHref = safeExternalUrl(project.liveUrl);

  return (
    <article
      className={`cyber-card cyber-card-hover group relative flex flex-col rounded-lg ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      {/* + + corner reticles matching portfolio blueprint */}
      <span className="pointer-events-none absolute right-3 top-2.5 font-mono text-[10px] text-white/20 transition group-hover:text-accent-400/60">
        +
      </span>
      <span className="pointer-events-none absolute bottom-2 left-3 font-mono text-[10px] text-white/15 transition group-hover:text-accent-400/50">
        +
      </span>

      {/* Top Metadata Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-accent-500/30 bg-accent-500/10 text-accent-400">
            <CategoryIcon category={project.category} className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/55 tabular-nums">
              <span className="font-semibold text-accent-400">{project.id}</span>
              <span>·</span>
              <span>
                {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/40">
              {project.category}
              {project.year ? ` · ${project.year}` : ''}
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
          {project.status}
        </span>
      </div>

      {/* Title & Summary */}
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="t-display text-2xl font-bold tracking-tight text-white transition group-hover:text-accent-100 sm:text-[1.75rem]">
            {project.title}
          </h3>
          {project.featured && (
            <span className="mt-1 shrink-0 rounded-full border border-accent-400/30 bg-accent-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-accent-300">
              Featured
            </span>
          )}
        </div>
        {project.origin && (
          <p className="mt-1 font-mono text-[11px] text-accent-400/80">{project.origin}</p>
        )}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/65">{project.summary}</p>
      </div>

      {/* Pill Tags */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tags.slice(0, 5).map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-white/70"
          >
            {tag}
          </span>
        ))}
        {project.tags.length > 5 && (
          <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-white/45">
            +{project.tags.length - 5}
          </span>
        )}
      </div>

      {/* Actions Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onInspect(project)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-white transition hover:border-accent-400/50 hover:bg-accent-500/10 hover:text-accent-200"
          >
            How it was built
          </button>

          {githubHref && (
            <a
              href={githubHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-accent-500 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-night transition hover:bg-accent-400"
            >
              Source
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}

          {liveHref && (
            <a
              href={liveHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-accent-500/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-accent-300 transition hover:bg-accent-500/15"
            >
              Live
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 transition hover:border-accent-400/60 hover:text-accent-300"
              aria-label={`Edit ${project.title}`}
              title="Edit project"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 transition hover:border-danger/60 hover:bg-danger/15 hover:text-red-300"
              aria-label={`Delete ${project.title}`}
              title="Remove project"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
