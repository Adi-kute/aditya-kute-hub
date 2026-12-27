import React, { useState } from 'react';
import { Github, KeyRound, Lock, LockOpen, ShieldAlert, X } from 'lucide-react';
import type { AdminMode, SyncConfig } from '../types';
import { loadPinHash, savePinHash, sha256Hex, validateGitHubToken } from '../lib/githubSync';

interface AdminAuthModalProps {
  open: boolean;
  adminMode: AdminMode;
  syncConfig: SyncConfig;
  githubLogin: string;
  onClose: () => void;
  onUnlockGitHub: (token: string, persist: boolean, login: string) => void;
  onUnlockLocalPin: () => void;
  onLock: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  open,
  adminMode,
  syncConfig,
  githubLogin,
  onClose,
  onUnlockGitHub,
  onUnlockLocalPin,
  onLock,
}) => {
  const [tab, setTab] = useState<'github' | 'pin'>('github');
  const [token, setToken] = useState('');
  const [persistToken, setPersistToken] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const existingPinHash = loadPinHash();
  const isUnlocked = adminMode !== 'locked';

  const handleGitHubUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Enter a GitHub Personal Access Token.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const user = await validateGitHubToken(token.trim());
      if (
        syncConfig.githubUsername &&
        user.login.toLowerCase() !== syncConfig.githubUsername.toLowerCase()
      ) {
        throw new Error(
          `Signed in as @${user.login}, expected @${syncConfig.githubUsername}. Update username in Sync settings to allow.`
        );
      }
      onUnlockGitHub(token.trim(), persistToken, user.login);
      setToken('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GitHub token validation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handlePinUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim().length < 4) {
      setError('PIN must be at least 4 digits/characters.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const hash = await sha256Hex(`ak-hub::${pinInput.trim()}`);
      if (!existingPinHash) {
        if (pinInput.trim() !== pinConfirm.trim()) {
          setError('PIN entries do not match.');
          setBusy(false);
          return;
        }
        savePinHash(hash);
        onUnlockLocalPin();
      } else {
        if (hash !== existingPinHash) {
          setError('Incorrect Admin PIN.');
          setBusy(false);
          return;
        }
        onUnlockLocalPin();
      }
      setPinInput('');
      setPinConfirm('');
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    'w-full rounded-sm border border-white/15 bg-black/70 px-3 py-2.5 font-mono text-sm text-white placeholder-white/30 outline-none transition focus:border-accent-400 focus:ring-1 focus:ring-accent-400/50';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Admin Access"
    >
      <div
        className="cyber-card relative w-full max-w-md rounded-t-[24px] p-5 sm:rounded-[24px] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="t-label">Access control</div>
            <h2 className="t-display mt-1 text-2xl font-bold text-white">
              {isUnlocked ? 'Admin Session Active' : 'Unlock Admin Controls'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/65 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isUnlocked ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-md border border-accent-500/30 bg-accent-500/10 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-accent-200">
                <LockOpen className="h-4 w-4" />
                {adminMode === 'github-token'
                  ? `Connected as @${githubLogin || syncConfig.githubUsername}`
                  : 'Unlocked with Local Admin PIN'}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                {adminMode === 'github-token'
                  ? `Add, edit, and remove actions will commit directly to ${syncConfig.owner}/${syncConfig.repo} (${syncConfig.filePath}).`
                  : 'Changes are saved on this device. Connect a GitHub token anytime to commit directly to your repo.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/75 hover:text-white"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={() => {
                  onLock();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-danger/45 bg-danger/15 px-4 py-2 text-xs font-semibold text-red-200 transition hover:bg-danger/25"
              >
                <Lock className="h-3.5 w-3.5" />
                Lock Now
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <div className="grid grid-cols-2 gap-1.5 rounded-full border border-white/10 bg-black/50 p-1">
              <button
                type="button"
                onClick={() => {
                  setTab('github');
                  setError('');
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition ${
                  tab === 'github' ? 'bg-accent-500 text-night font-semibold' : 'text-white/60 hover:text-white'
                }`}
              >
                <Github className="h-3.5 w-3.5" />
                GitHub Token
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('pin');
                  setError('');
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition ${
                  tab === 'pin' ? 'bg-accent-500 text-night font-semibold' : 'text-white/60 hover:text-white'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Local PIN
              </button>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-sm border border-danger/40 bg-danger/10 p-3 text-xs text-red-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {tab === 'github' ? (
              <form onSubmit={handleGitHubUnlock} className="mt-4 space-y-3.5">
                <p className="text-xs leading-relaxed text-white/60">
                  Use a fine-grained GitHub Personal Access Token with <code className="text-accent-300">Contents: Read &amp; Write</code> on <code className="text-white/85">{syncConfig.owner}/{syncConfig.repo}</code> to sync projects directly to GitHub.
                </p>
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className={inputCls}
                  placeholder="github_pat_... or ghp_..."
                  autoComplete="off"
                />
                <label className="flex cursor-pointer items-center gap-2 text-xs text-white/65">
                  <input
                    type="checkbox"
                    checked={persistToken}
                    onChange={(e) => setPersistToken(e.target.checked)}
                    className="h-3.5 w-3.5 accent-emerald-500"
                  />
                  Remember on this device (otherwise cleared when tab closes)
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-accent-500 py-2.5 text-xs font-semibold text-night transition hover:bg-accent-400 disabled:opacity-50"
                >
                  {busy ? 'Verifying with GitHub...' : 'Verify & Unlock Sync'}
                </button>
              </form>
            ) : (
              <form onSubmit={handlePinUnlock} className="mt-4 space-y-3.5">
                <p className="text-xs leading-relaxed text-white/60">
                  {existingPinHash
                    ? 'Enter your local Admin PIN to add, edit, or remove projects on this device.'
                    : 'Create a local Admin PIN (min 4 characters) to lock add/remove controls on this device. Stored as a SHA-256 hash.'}
                </p>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className={inputCls}
                  placeholder={existingPinHash ? 'Enter PIN' : 'Create PIN'}
                  autoComplete="off"
                />
                {!existingPinHash && (
                  <input
                    type="password"
                    value={pinConfirm}
                    onChange={(e) => setPinConfirm(e.target.value)}
                    className={inputCls}
                    placeholder="Confirm PIN"
                    autoComplete="off"
                  />
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-accent-500 py-2.5 text-xs font-semibold text-night transition hover:bg-accent-400 disabled:opacity-50"
                >
                  {busy ? 'Checking...' : existingPinHash ? 'Unlock Local Mode' : 'Set PIN & Unlock'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
