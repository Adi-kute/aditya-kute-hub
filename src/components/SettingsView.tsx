import React, { useRef, useState } from 'react';
import {
  Check,
  CloudDownload,
  CloudUpload,
  Copy,
  Download,
  Github,
  Lock,
  LockOpen,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { AdminMode, HubManifest, SyncConfig, SyncLogEntry } from '../types';
import {
  downloadTextFile,
  generatePortfolioJsSnippet,
  savePinHash,
} from '../lib/githubSync';
import { formatShortDate } from '../lib/utils';

interface SettingsViewProps {
  manifest: HubManifest;
  syncConfig: SyncConfig;
  adminMode: AdminMode;
  githubLogin: string;
  animationsEnabled: boolean;
  syncLogs: SyncLogEntry[];
  busy: boolean;
  onSaveSyncConfig: (cfg: SyncConfig) => void;
  onOpenAdmin: () => void;
  onLock: () => void;
  onPullFromGitHub: () => void;
  onPushToGitHub: () => void;
  onImportManifest: (manifest: HubManifest) => void;
  onResetLocal: () => void;
  onToggleAnimations: (next: boolean) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  manifest,
  syncConfig,
  adminMode,
  githubLogin,
  animationsEnabled,
  syncLogs,
  busy,
  onSaveSyncConfig,
  onOpenAdmin,
  onLock,
  onPullFromGitHub,
  onPushToGitHub,
  onImportManifest,
  onResetLocal,
  onToggleAnimations,
}) => {
  const [draft, setDraft] = useState<SyncConfig>(syncConfig);
  const [savedCfg, setSavedCfg] = useState(false);
  const [copiedJs, setCopiedJs] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const isAdmin = adminMode !== 'locked';

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSyncConfig(draft);
    setSavedCfg(true);
    setTimeout(() => setSavedCfg(false), 1800);
  };

  const handleExportJson = () => {
    downloadTextFile('projects.json', JSON.stringify(manifest, null, 2) + '\n', 'application/json');
  };

  const handleCopyPortfolioJs = async () => {
    try {
      await navigator.clipboard.writeText(generatePortfolioJsSnippet(manifest.projects));
      setCopiedJs(true);
      setTimeout(() => setCopiedJs(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as HubManifest;
        if (!Array.isArray(parsed.projects)) throw new Error('Invalid schema: missing projects[]');
        onImportManifest(parsed);
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const inputCls =
    'w-full rounded-sm border border-white/15 bg-black/70 px-3 py-2 font-mono text-xs text-white outline-none transition focus:border-accent-400';

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <div className="t-label">Control plane</div>
        <h1 className="t-display mt-1 text-4xl font-bold text-white sm:text-5xl">
          Sync &amp; Admin
        </h1>
      </div>

      {/* Admin Access Card */}
      <div className="cyber-card rounded-[24px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                isAdmin
                  ? 'border-accent-400/50 bg-accent-500/15 text-accent-300'
                  : 'border-white/15 bg-white/[0.04] text-white/60'
              }`}
            >
              {isAdmin ? <LockOpen className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </span>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent-400">
                Admin Access
              </div>
              <h2 className="t-display text-2xl font-bold text-white">
                {isAdmin
                  ? adminMode === 'github-token'
                    ? `GitHub Sync Unlocked (@${githubLogin || syncConfig.githubUsername})`
                    : 'Local PIN Unlocked'
                  : 'Read-Only Public Mode'}
              </h2>
              <p className="mt-1 text-xs text-white/60">
                {isAdmin
                  ? 'You can add, edit, import, and remove projects directly inside the app.'
                  : 'Public visitors only browse your work. Unlock to add, edit, or push changes.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <button
                type="button"
                onClick={onLock}
                className="inline-flex items-center gap-1.5 rounded-full border border-danger/45 bg-danger/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-danger/25"
              >
                <Lock className="h-3.5 w-3.5" /> Lock Session
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-4 py-2 text-xs font-semibold text-night hover:bg-accent-400"
              >
                <LockOpen className="h-3.5 w-3.5" /> Unlock Admin
              </button>
            )}
          </div>
        </div>
      </div>

      {/* GitHub Single-Source-of-Truth Config */}
      <form onSubmit={handleSaveConfig} className="cyber-card rounded-[24px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="t-label">Single source of truth</div>
            <h2 className="t-display mt-1 flex items-center gap-2 text-2xl font-bold text-white">
              <Github className="h-5 w-5 text-accent-400" />
              GitHub Sync Target
            </h2>
          </div>
          <span className="rounded-full border border-white/12 bg-black/50 px-3 py-1 font-mono text-[10px] text-white/55">
            {manifest.projects.length} projects loaded
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-white/45">
              Owner
            </label>
            <input
              type="text"
              value={draft.owner}
              onChange={(e) => setDraft({ ...draft, owner: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-white/45">
              Repository
            </label>
            <input
              type="text"
              value={draft.repo}
              onChange={(e) => setDraft({ ...draft, repo: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-white/45">
              Branch
            </label>
            <input
              type="text"
              value={draft.branch}
              onChange={(e) => setDraft({ ...draft, branch: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-white/45">
              JSON Path
            </label>
            <input
              type="text"
              value={draft.filePath}
              onChange={(e) => setDraft({ ...draft, filePath: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:border-accent-400"
          >
            {savedCfg ? <Check className="h-3.5 w-3.5 text-accent-400" /> : null}
            {savedCfg ? 'Saved Target' : 'Save Target'}
          </button>
          <button
            type="button"
            onClick={onPullFromGitHub}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent-500/40 bg-accent-500/10 px-4 py-2 text-xs font-medium text-accent-300 transition hover:bg-accent-500/20 disabled:opacity-50"
          >
            <CloudDownload className="h-3.5 w-3.5" />
            Pull Latest
          </button>
          <button
            type="button"
            onClick={onPushToGitHub}
            disabled={busy || adminMode !== 'github-token'}
            title={adminMode !== 'github-token' ? 'Unlock with GitHub Token to push' : 'Push current projects.json'}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-4 py-2 text-xs font-semibold text-night transition hover:bg-accent-400 disabled:opacity-40"
          >
            <CloudUpload className="h-3.5 w-3.5" />
            Push to GitHub
          </button>
        </div>
      </form>

      {/* Export / Import / Portfolio Sync */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="cyber-card rounded-[24px] p-5 sm:p-6">
          <div className="t-label">Portability &amp; backups</div>
          <h2 className="t-display mt-1 text-2xl font-bold text-white">Manifest Export</h2>
          <p className="mt-1 text-xs text-white/55">
            Download the exact <code className="text-accent-300">projects.json</code>, import a backup, or copy a JS snippet for your Netlify portfolio.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs text-white hover:border-accent-400/60"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={!isAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs text-white hover:border-accent-400/60 disabled:opacity-40"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json" onChange={handleFileChange} className="hidden" />
            <button
              type="button"
              onClick={handleCopyPortfolioJs}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent-500/35 bg-accent-500/10 px-4 py-2 text-xs text-accent-300 hover:bg-accent-500/20"
            >
              {copiedJs ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedJs ? 'Copied JS' : 'Copy Portfolio JS'}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={onResetLocal}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/60 hover:border-danger/40 hover:text-red-300"
            >
              <RotateCcw className="h-3 w-3" /> Reset Local Cache
            </button>
            <button
              type="button"
              onClick={() => {
                savePinHash('');
                alert('Local Admin PIN cleared. You can set a new one next time you unlock.');
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white/60 hover:border-amber-400/40 hover:text-amber-300"
            >
              Clear Local PIN
            </button>
          </div>
        </div>

        {/* Display + Android APK */}
        <div className="cyber-card space-y-4 rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-accent-400" />
              <div>
                <div className="text-sm font-medium text-white">Animations &amp; Pulse</div>
                <div className="text-[11px] text-white/50">Matches portfolio toggle</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={animationsEnabled}
              onClick={() => onToggleAnimations(!animationsEnabled)}
              className={`relative h-6 w-11 rounded-full transition ${
                animationsEnabled ? 'bg-accent-500' : 'bg-white/15'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                  animationsEnabled ? 'left-5' : 'left-0.5'
                }`}
              />
            </button>
          </div>

          <div className="border-t border-white/[0.08] pt-4">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-accent-400">
              <Smartphone className="h-3.5 w-3.5" />
              Android APK Packaging (Capacitor)
            </div>
            <pre className="mt-2 overflow-x-auto rounded-sm border border-white/10 bg-black/75 p-3 font-mono text-[10px] text-white/75">
{`npm run cap:sync
npm run cap:open  # Build APK in Android Studio`}
            </pre>
            <p className="mt-1.5 text-[11px] text-white/45">
              App ID: <code>com.adityakute.hub</code> · Dark splash &amp; status bar configured.
            </p>
          </div>
        </div>
      </div>

      {/* Sync Activity Log */}
      <div className="cyber-card rounded-[24px] p-5 sm:p-6">
        <div className="t-label">Telemetry log</div>
        <h2 className="t-display mt-1 text-2xl font-bold text-white">Sync Activity</h2>
        <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
          {syncLogs.length === 0 ? (
            <p className="font-mono text-xs text-white/45">No sync events yet.</p>
          ) : (
            syncLogs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-white/[0.07] bg-black/50 px-3 py-2 font-mono text-[11px]"
              >
                <span
                  className={
                    entry.level === 'success'
                      ? 'text-accent-300'
                      : entry.level === 'error'
                        ? 'text-red-300'
                        : entry.level === 'warn'
                          ? 'text-amber-300'
                          : 'text-white/70'
                  }
                >
                  [{entry.level.toUpperCase()}] {entry.message}
                </span>
                <span className="text-[10px] text-white/35">{formatShortDate(entry.timestamp)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
