import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import type { ProjectItem } from '../types';
import { formatShortDate, getStatusBadgeClasses, safeExternalUrl } from '../lib/utils';
import { CategoryIcon } from './ProjectCard';

interface ProjectModalProps {
  project: ProjectItem | null;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (project: ProjectItem) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  isAdmin,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [copied, setCopied] = useState(false);

  if (!project) return null;

  const statusStyle = getStatusBadgeClasses(project.status);
  const githubHref = safeExternalUrl(project.githubUrl);
  const liveHref = safeExternalUrl(project.liveUrl);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(project, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="cyber-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-[24px] p-5 sm:rounded-[24px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-500/30 bg-accent-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent-300">
                <CategoryIcon category={project.category} className="h-3 w-3" />
                {project.id} · {project.category}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                {project.status}
              </span>
            </div>
            <h2 className="t-display text-3xl font-bold text-white sm:text-4xl">{project.title}</h2>
            {project.subtitle && <p className="mt-1 text-sm text-white/65">{project.subtitle}</p>}
            <p className="mt-1.5 font-mono text-[11px] text-white/45">
              {project.origin ? `${project.origin} · ` : ''}Updated {formatShortDate(project.dateUpdated)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 transition hover:border-white/35 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary */}
        <p className="mt-5 text-sm leading-relaxed text-white/80 sm:text-[15px]">{project.summary}</p>

        {/* Metrics strip */}
        {project.metrics && project.metrics.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {project.metrics.map((m) => (
              <div key={m.label} className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                  {m.label}
                </div>
                <div className="mt-1 font-mono text-base font-semibold text-accent-300">{m.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Portfolio-matching Problem / Approach / Outcome sections */}
        <div className="mt-6 space-y-4">
          <div className="rounded-md border border-white/10 bg-black/40 p-4">
            <div className="t-label">Problem</div>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{project.problem}</p>
          </div>
          <div className="rounded-md border border-accent-500/20 bg-accent-950/25 p-4">
            <div className="t-label">Approach</div>
            <p className="mt-2 text-sm leading-relaxed text-white/80">{project.approach}</p>
          </div>
          <div className="rounded-md border border-white/10 bg-black/40 p-4">
            <div className="t-label">Outcome</div>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{project.outcome}</p>
          </div>
        </div>

        {/* Tags & Hardware */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="t-label mb-2">Stack &amp; Tags</div>
            <div className="flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] text-white/80"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          {project.hardware && project.hardware.length > 0 && (
            <div>
              <div className="t-label mb-2">Hardware / Environment</div>
              <div className="flex flex-wrap gap-1.5">
                {project.hardware.map((hw) => (
                  <span
                    key={hw}
                    className="rounded-full border border-accent-500/25 bg-accent-500/10 px-2.5 py-1 font-mono text-[10px] text-accent-300"
                  >
                    {hw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-4 py-2 text-xs font-semibold text-night transition hover:bg-accent-400"
              >
                Open Source
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {liveHref && (
              <a
                href={liveHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-accent-500/40 px-4 py-2 text-xs font-medium text-accent-300 transition hover:bg-accent-500/15"
              >
                Live Demo
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 font-mono text-[11px] text-white/75 transition hover:border-white/35 hover:text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-accent-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'JSON Copied' : 'Copy JSON'}
            </button>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(project);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs font-medium text-white transition hover:border-accent-400/60 hover:text-accent-300"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(project);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-danger/40 bg-danger/10 px-3.5 py-2 text-xs font-medium text-red-300 transition hover:bg-danger/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
