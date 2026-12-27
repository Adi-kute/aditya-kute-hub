import React, { useEffect, useState } from 'react';
import { Github, Plus, Save, X } from 'lucide-react';
import type { AdminMode, ProjectCategory, ProjectItem, ProjectStatus } from '../types';
import { PROJECT_CATEGORIES, PROJECT_STATUSES, todayIsoDate } from '../lib/utils';

interface ProjectFormModalProps {
  open: boolean;
  editing: ProjectItem | null;
  prefill?: Partial<ProjectItem> | null;
  suggestedId: string;
  adminMode: AdminMode;
  saving: boolean;
  onClose: () => void;
  onSubmit: (project: ProjectItem, isEdit: boolean) => Promise<void>;
}

const EMPTY_FORM = {
  id: '',
  title: '',
  subtitle: '',
  category: 'IoT' as ProjectCategory,
  status: 'Active' as ProjectStatus,
  featured: false,
  origin: '',
  year: String(new Date().getFullYear()),
  summary: '',
  problem: '',
  approach: '',
  outcome: '',
  tagsInput: '',
  hardwareInput: '',
  githubUrl: '',
  liveUrl: '',
};

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  open,
  editing,
  prefill,
  suggestedId,
  adminMode,
  saving,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editing) {
      setForm({
        id: editing.id,
        title: editing.title,
        subtitle: editing.subtitle || '',
        category: editing.category,
        status: editing.status,
        featured: editing.featured,
        origin: editing.origin || '',
        year: editing.year || String(new Date().getFullYear()),
        summary: editing.summary,
        problem: editing.problem,
        approach: editing.approach,
        outcome: editing.outcome,
        tagsInput: editing.tags.join(', '),
        hardwareInput: (editing.hardware || []).join(', '),
        githubUrl: editing.githubUrl || '',
        liveUrl: editing.liveUrl || '',
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        id: suggestedId,
        title: prefill?.title || '',
        subtitle: prefill?.subtitle || '',
        category: prefill?.category || 'IoT',
        status: prefill?.status || 'Active',
        origin: prefill?.origin || 'GitHub · Adi-kute',
        summary: prefill?.summary || '',
        problem: prefill?.problem || '',
        approach: prefill?.approach || '',
        outcome: prefill?.outcome || '',
        tagsInput: prefill?.tags?.join(', ') || '',
        hardwareInput: prefill?.hardware?.join(', ') || '',
        githubUrl: prefill?.githubUrl || '',
        liveUrl: prefill?.liveUrl || '',
      });
    }
  }, [open, editing, prefill, suggestedId]);

  if (!open) return null;

  const parseList = (raw: string): string[] =>
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Project title is required.');
      return;
    }
    if (!form.summary.trim()) {
      setError('Short summary is required.');
      return;
    }

    const project: ProjectItem = {
      id: (form.id.trim() || suggestedId).toUpperCase(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim() || undefined,
      category: form.category,
      status: form.status,
      featured: form.featured,
      origin: form.origin.trim() || undefined,
      year: form.year.trim() || String(new Date().getFullYear()),
      dateUpdated: todayIsoDate(),
      summary: form.summary.trim(),
      problem: form.problem.trim() || 'Documented problem statement pending final writeup.',
      approach: form.approach.trim() || 'Iterative engineering, testing, and verification workflow.',
      outcome: form.outcome.trim() || 'Tracked inside Aditya Kute Hub with live Git & portfolio sync.',
      tags: parseList(form.tagsInput).length > 0 ? parseList(form.tagsInput) : [form.category],
      hardware: parseList(form.hardwareInput).length > 0 ? parseList(form.hardwareInput) : undefined,
      githubUrl: form.githubUrl.trim() || undefined,
      liveUrl: form.liveUrl.trim() || undefined,
      metrics: editing?.metrics || [
        { label: 'Domain', value: form.category },
        { label: 'Year', value: form.year.trim() || String(new Date().getFullYear()) },
      ],
    };

    try {
      setError('');
      await onSubmit(project, Boolean(editing));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project.');
    }
  };

  const inputCls =
    'w-full rounded-sm border border-white/15 bg-black/60 px-3 py-2 text-sm text-white placeholder-white/30 outline-none transition focus:border-accent-400 focus:ring-1 focus:ring-accent-400/50';
  const labelCls = 'mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-white/55';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Edit project' : 'Add project'}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="cyber-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[24px] p-5 sm:rounded-[24px] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="t-label">{editing ? 'Modify record' : 'New build entry'}</div>
            <h2 className="t-display mt-1 text-3xl font-bold text-white">
              {editing ? `Edit ${editing.id}` : 'Add Project'}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-accent-300/85">
              {adminMode === 'github-token' ? (
                <>
                  <Github className="h-3.5 w-3.5" />
                  Will auto-commit to GitHub single source of truth
                </>
              ) : (
                'Saves locally on device · connect GitHub token to auto-push'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-sm border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Project ID</label>
            <input
              type="text"
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              className={`${inputCls} font-mono uppercase`}
              placeholder="AK-06"
              disabled={Boolean(editing)}
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}
              className={inputCls}
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-graphite text-white">
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
              className={inputCls}
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s} className="bg-graphite text-white">
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
              placeholder="e.g. ESP32 Wi-Fi Deauth Detector"
            />
          </div>
          <div>
            <label className={labelCls}>Subtitle</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className={inputCls}
              placeholder="Short one-line subtitle"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Origin / Context</label>
            <input
              type="text"
              value={form.origin}
              onChange={(e) => setForm({ ...form, origin: e.target.value })}
              className={inputCls}
              placeholder="e.g. Independent IoT Lab · 2026"
            />
          </div>
          <div>
            <label className={labelCls}>Year</label>
            <input
              type="text"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className={`${inputCls} font-mono`}
              placeholder="2026"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className={labelCls}>Summary *</label>
          <textarea
            rows={2}
            required
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className={inputCls}
            placeholder="Concise description shown on the project card."
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Problem</label>
            <textarea
              rows={3}
              value={form.problem}
              onChange={(e) => setForm({ ...form, problem: e.target.value })}
              className={inputCls}
              placeholder="What problem does it solve?"
            />
          </div>
          <div>
            <label className={labelCls}>Approach</label>
            <textarea
              rows={3}
              value={form.approach}
              onChange={(e) => setForm({ ...form, approach: e.target.value })}
              className={inputCls}
              placeholder="How did you build/test it?"
            />
          </div>
          <div>
            <label className={labelCls}>Outcome</label>
            <textarea
              rows={3}
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              className={inputCls}
              placeholder="Result or key takeaway."
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Tags / Stack (comma separated)</label>
            <input
              type="text"
              value={form.tagsInput}
              onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
              className={`${inputCls} font-mono text-xs`}
              placeholder="ESP32, MQTT, Burp Suite, Python"
            />
          </div>
          <div>
            <label className={labelCls}>Hardware / Env (comma separated)</label>
            <input
              type="text"
              value={form.hardwareInput}
              onChange={(e) => setForm({ ...form, hardwareInput: e.target.value })}
              className={`${inputCls} font-mono text-xs`}
              placeholder="ESP32-WROOM, Kali Linux, OLED"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>GitHub Repo URL</label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className={`${inputCls} font-mono text-xs`}
              placeholder="https://github.com/Adi-kute/..."
            />
          </div>
          <div>
            <label className={labelCls}>Live Demo URL</label>
            <input
              type="url"
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className={`${inputCls} font-mono text-xs`}
              placeholder="https://..."
            />
          </div>
        </div>

        <label className="mt-4 inline-flex cursor-pointer items-center gap-2.5 select-none">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            className="h-4 w-4 rounded border-white/25 bg-black accent-emerald-500"
          />
          <span className="text-xs text-white/80">Pin to Featured section on Overview</span>
        </label>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-white/75 transition hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-5 py-2 text-xs font-semibold text-night transition hover:bg-accent-400 disabled:opacity-50"
          >
            {editing ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Project'}
          </button>
        </div>
      </form>
    </div>
  );
};
