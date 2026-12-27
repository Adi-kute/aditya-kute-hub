import React, { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import type {
  AdminMode,
  GitHubProfileSnapshot,
  GitHubRepoItem,
  HubManifest,
  NavTab,
  ProjectCategory,
  ProjectItem,
  SyncConfig,
  SyncLogEntry,
} from './types';
import {
  clearLocalManifest,
  clearStoredToken,
  fetchGitHubProfileAndRepos,
  fetchManifestFromGitHub,
  fetchSeedManifest,
  loadAnimationsPref,
  loadGitHubCache,
  loadLocalManifest,
  loadStoredToken,
  loadSyncConfig,
  pushManifestToGitHub,
  saveAnimationsPref,
  saveLocalManifest,
  saveStoredToken,
  saveSyncConfig,
  validateGitHubToken,
} from './lib/githubSync';
import { formatMumbaiClock, getNextProjectId, todayIsoDate } from './lib/utils';
import { Navbar } from './components/Navbar';
import { OverviewView } from './components/OverviewView';
import { ProjectsView } from './components/ProjectsView';
import { GitHubView } from './components/GitHubView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { ProjectModal } from './components/ProjectModal';
import { ProjectFormModal } from './components/ProjectFormModal';
import { AdminAuthModal } from './components/AdminAuthModal';

function makeLog(level: SyncLogEntry['level'], message: string): SyncLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    level,
    message,
  };
}

function guessCategoryFromRepo(repo: GitHubRepoItem): ProjectCategory {
  const hay = `${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
  if (/(esp32|iot|mqtt|arduino|sensor|raspberry)/.test(hay)) return 'IoT';
  if (/(sec|burp|kali|cyber|pentest|ctf|nmap|phish|vuln|owasp)/.test(hay)) return 'Cybersecurity';
  if (/(ai|ml|llm|vedhh|chanakya|gpt|gemini)/.test(hay)) return 'AI';
  if (/(firmware|stm32|embedded|rtos|pcb|uart|spi|i2c)/.test(hay)) return 'Embedded';
  return 'Web';
}

export const App: React.FC = () => {
  const [manifest, setManifest] = useState<HubManifest | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [syncConfig, setSyncConfig] = useState<SyncConfig>(() => loadSyncConfig());
  const [adminMode, setAdminMode] = useState<AdminMode>('locked');
  const [githubToken, setGithubToken] = useState<string>('');
  const [githubLogin, setGithubLogin] = useState<string>('');
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() => loadAnimationsPref());
  const [clockText, setClockText] = useState<string>(() => formatMumbaiClock());

  // GitHub live data
  const [githubProfile, setGithubProfile] = useState<GitHubProfileSnapshot | null>(null);
  const [githubRepos, setGithubRepos] = useState<GitHubRepoItem[]>([]);
  const [githubFetchedAt, setGithubFetchedAt] = useState<string | null>(null);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  // Sync & UI state
  const [syncLogs, setSyncLogs] = useState<SyncLogEntry[]>([]);
  const [syncStatusLabel, setSyncStatusLabel] = useState('Local Seed');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  // Modals
  const [inspectProject, setInspectProject] = useState<ProjectItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [prefillProject, setPrefillProject] = useState<Partial<ProjectItem> | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);

  const pushLog = useCallback((level: SyncLogEntry['level'], message: string) => {
    setSyncLogs((prev) => [makeLog(level, message), ...prev].slice(0, 30));
  }, []);

  const showToast = useCallback((text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ text, kind });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  }, []);

  const handleNavigate = useCallback((tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Configure native Android status bar when running inside Capacitor
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#000000' }).catch(() => {});
    }
  }, []);

  // Live Mumbai IST clock
  useEffect(() => {
    const timer = setInterval(() => setClockText(formatMumbaiClock()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard Escape handler for modals
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (deleteTarget) setDeleteTarget(null);
      else if (formOpen) setFormOpen(false);
      else if (adminModalOpen) setAdminModalOpen(false);
      else if (inspectProject) setInspectProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deleteTarget, formOpen, adminModalOpen, inspectProject]);

  // Initial load: local overrides -> bundled seed -> attempt live GitHub manifest if exists
  useEffect(() => {
    let active = true;

    async function boot() {
      const local = loadLocalManifest();
      if (local && active) {
        setManifest(local);
        setSyncStatusLabel('Local Overrides');
        pushLog('info', `Loaded ${local.projects.length} projects from device cache.`);
      } else {
        try {
          const seed = await fetchSeedManifest();
          if (active) {
            setManifest(seed);
            setSyncStatusLabel('Portfolio Seed');
            pushLog('info', `Seeded ${seed.projects.length} projects from bundled manifest.`);
          }
        } catch (err) {
          if (active) setLoadError(err instanceof Error ? err.message : 'Unable to load projects.json');
        }
      }

      // Restore cached GitHub repos
      const cachedGh = loadGitHubCache();
      if (cachedGh && active) {
        setGithubProfile(cachedGh.profile);
        setGithubRepos(cachedGh.repos);
        setGithubFetchedAt(cachedGh.fetchedAt);
      }

      // Restore remembered GitHub token
      const storedToken = loadStoredToken();
      if (storedToken) {
        try {
          const user = await validateGitHubToken(storedToken);
          if (active) {
            setGithubToken(storedToken);
            setGithubLogin(user.login);
            setAdminMode('github-token');
            pushLog('success', `Restored GitHub session as @${user.login}.`);
          }
        } catch {
          clearStoredToken();
        }
      }
    }

    boot();
    return () => {
      active = false;
    };
  }, [pushLog]);

  const refreshGitHub = useCallback(async () => {
    setGithubLoading(true);
    setGithubError(null);
    try {
      const data = await fetchGitHubProfileAndRepos(syncConfig.githubUsername, githubToken);
      setGithubProfile(data.profile);
      setGithubRepos(data.repos);
      setGithubFetchedAt(data.fetchedAt);
      pushLog('success', `Synced ${data.repos.length} public repos from @${data.profile.login}.`);
      showToast(`GitHub synced (${data.repos.length} repos)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'GitHub refresh failed.';
      setGithubError(msg);
      pushLog('warn', msg);
    } finally {
      setGithubLoading(false);
    }
  }, [syncConfig.githubUsername, githubToken, pushLog, showToast]);

  // Fetch public GitHub repos once after initial boot if cache missing
  useEffect(() => {
    if (!githubFetchedAt && manifest) {
      refreshGitHub();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest !== null]);

  const persistManifest = useCallback(
    async (nextManifest: HubManifest, commitMsg: string) => {
      setSaving(true);
      try {
        setManifest(nextManifest);
        saveLocalManifest(nextManifest);

        if (adminMode === 'github-token' && githubToken) {
          const result = await pushManifestToGitHub(syncConfig, githubToken, nextManifest, commitMsg);
          setSyncStatusLabel('GitHub Synced');
          pushLog('success', `Committed to ${syncConfig.owner}/${syncConfig.repo} (${result.sha.slice(0, 7)}).`);
          showToast('Saved & committed to GitHub!');
        } else {
          setSyncStatusLabel('Saved Locally');
          pushLog('info', `Saved locally: ${commitMsg}`);
          showToast('Saved on this device.');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Sync commit failed.';
        pushLog('error', msg);
        showToast(msg, 'err');
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [adminMode, githubToken, syncConfig, pushLog, showToast]
  );

  const handleSaveProject = async (project: ProjectItem, isEdit: boolean) => {
    if (!manifest) return;
    const existsIdx = manifest.projects.findIndex((p) => p.id.toUpperCase() === project.id.toUpperCase());
    if (!isEdit && existsIdx >= 0) {
      throw new Error(`Project ID ${project.id} already exists.`);
    }

    const updatedProjects = isEdit
      ? manifest.projects.map((p) => (p.id === editingProject?.id ? project : p))
      : [project, ...manifest.projects];

    const nextManifest: HubManifest = {
      ...manifest,
      lastUpdated: new Date().toISOString(),
      projects: updatedProjects,
    };

    const action = isEdit ? 'update' : 'add';
    await persistManifest(nextManifest, `chore(projects): ${action} ${project.id} ${project.title}`);
  };

  const handleConfirmDelete = async () => {
    if (!manifest || !deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    const nextManifest: HubManifest = {
      ...manifest,
      lastUpdated: new Date().toISOString(),
      projects: manifest.projects.filter((p) => p.id !== target.id),
    };
    try {
      await persistManifest(nextManifest, `chore(projects): remove ${target.id} ${target.title}`);
    } catch {
      // toast already shown
    }
  };

  const handlePullRemoteManifest = async () => {
    setSaving(true);
    try {
      const { manifest: remote } = await fetchManifestFromGitHub(syncConfig, githubToken);
      setManifest(remote);
      saveLocalManifest(remote);
      setSyncStatusLabel('GitHub Synced');
      pushLog('success', `Pulled ${remote.projects.length} projects from ${syncConfig.owner}/${syncConfig.repo}.`);
      showToast('Pulled latest projects.json from GitHub!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Remote pull failed.';
      pushLog('warn', msg);
      showToast(msg, 'err');
    } finally {
      setSaving(false);
    }
  };

  const handlePushRemoteManifest = async () => {
    if (!manifest) return;
    try {
      await persistManifest(
        { ...manifest, lastUpdated: new Date().toISOString() },
        `chore(projects): sync ${manifest.projects.length} projects from Aditya Kute Hub`
      );
    } catch {
      // toast already shown
    }
  };

  const handleResetLocal = async () => {
    clearLocalManifest();
    const seed = await fetchSeedManifest();
    setManifest(seed);
    setSyncStatusLabel('Portfolio Seed');
    pushLog('info', 'Reset local cache to bundled portfolio seed.');
    showToast('Reset to default portfolio data.');
  };

  const handleImportRepo = (repo: GitHubRepoItem) => {
    setEditingProject(null);
    setPrefillProject({
      title: repo.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      category: guessCategoryFromRepo(repo),
      status: 'Active',
      origin: `GitHub · ${repo.full_name}`,
      summary: repo.description || `Repository imported from ${repo.full_name}.`,
      tags: [repo.language || '', ...(repo.topics || [])].filter(Boolean),
      githubUrl: repo.html_url,
      liveUrl: repo.homepage || undefined,
      dateUpdated: todayIsoDate(),
    });
    setFormOpen(true);
  };

  const openAddModal = () => {
    setEditingProject(null);
    setPrefillProject(null);
    setFormOpen(true);
  };

  const openEditModal = (project: ProjectItem) => {
    setEditingProject(project);
    setPrefillProject(null);
    setFormOpen(true);
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-night p-6 text-center text-white">
        <div className="cyber-card max-w-md rounded-[24px] p-6">
          <div className="t-label">Startup error</div>
          <h1 className="t-display mt-2 text-3xl font-bold">Could not load hub</h1>
          <p className="mt-2 text-sm text-white/65">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!manifest) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-night text-white">
        <span className="live-dot !h-3 !w-3" />
        <div className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-accent-400">
          Initializing AK-SEC-IOT Hub...
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-structural-grid emerald-radial-glow relative min-h-screen bg-night text-snow ${
        animationsEnabled ? '' : 'no-animations'
      }`}
    >
      {/* Subtle portfolio film grain */}
      <div className="film-grain-overlay" aria-hidden="true" />

      <Navbar
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        adminMode={adminMode}
        onOpenAdmin={() => setAdminModalOpen(true)}
        clockText={clockText}
        projectCount={manifest.projects.length}
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-safe-nav pt-24 sm:px-6 md:pb-16 lg:px-8">
        {activeTab === 'overview' && (
          <OverviewView
            profile={manifest.profile}
            projects={manifest.projects}
            githubProfile={githubProfile}
            githubRepoCount={githubRepos.length}
            adminMode={adminMode}
            syncStatusLabel={syncStatusLabel}
            onNavigate={handleNavigate}
            onInspectProject={setInspectProject}
            onEditProject={openEditModal}
            onDeleteProject={setDeleteTarget}
            onAddProject={openAddModal}
            onOpenAdmin={() => setAdminModalOpen(true)}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsView
            projects={manifest.projects}
            adminMode={adminMode}
            onInspect={setInspectProject}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
            onAdd={openAddModal}
            onOpenAdmin={() => setAdminModalOpen(true)}
          />
        )}

        {activeTab === 'github' && (
          <GitHubView
            profile={manifest.profile}
            projects={manifest.projects}
            githubProfile={githubProfile}
            repos={githubRepos}
            lastFetchedAt={githubFetchedAt}
            loading={githubLoading}
            error={githubError}
            adminMode={adminMode}
            onRefresh={refreshGitHub}
            onImportRepo={handleImportRepo}
            onOpenAdmin={() => setAdminModalOpen(true)}
          />
        )}

        {activeTab === 'profile' && <ProfileView profile={manifest.profile} clockText={clockText} />}

        {activeTab === 'settings' && (
          <SettingsView
            manifest={manifest}
            syncConfig={syncConfig}
            adminMode={adminMode}
            githubLogin={githubLogin}
            animationsEnabled={animationsEnabled}
            syncLogs={syncLogs}
            busy={saving}
            onSaveSyncConfig={(cfg) => {
              setSyncConfig(cfg);
              saveSyncConfig(cfg);
              pushLog('info', `Updated sync target to ${cfg.owner}/${cfg.repo}/${cfg.filePath}.`);
              showToast('Sync target saved.');
            }}
            onOpenAdmin={() => setAdminModalOpen(true)}
            onLock={() => {
              setAdminMode('locked');
              setGithubToken('');
              setGithubLogin('');
              clearStoredToken();
              pushLog('info', 'Admin session locked.');
              showToast('Locked to read-only mode.');
            }}
            onPullFromGitHub={handlePullRemoteManifest}
            onPushToGitHub={handlePushRemoteManifest}
            onImportManifest={(imported) => {
              persistManifest(imported, 'chore(projects): import projects.json backup').catch(() => {});
            }}
            onResetLocal={handleResetLocal}
            onToggleAnimations={(next) => {
              setAnimationsEnabled(next);
              saveAnimationsPref(next);
            }}
          />
        )}

        {/* Footer matching portfolio */}
        <footer className="mt-14 border-t border-white/[0.1] pt-6 font-mono text-[11px] text-white/45">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              © 2026 <span className="text-white/80">ADITYA KUTE</span> · Cybersecurity &amp; IoT Hub
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a href={manifest.profile.portfolioUrl} target="_blank" rel="noreferrer" className="hover:text-accent-300">
                PORTFOLIO ↗
              </a>
              <a href={manifest.profile.githubUrl} target="_blank" rel="noreferrer" className="hover:text-accent-300">
                GITHUB ↗
              </a>
              <a href={manifest.profile.resumeUrl} target="_blank" rel="noreferrer" className="hover:text-accent-300">
                RÉSUMÉ ↗
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Modals */}
      <ProjectModal
        project={inspectProject}
        isAdmin={adminMode !== 'locked'}
        onClose={() => setInspectProject(null)}
        onEdit={openEditModal}
        onDelete={setDeleteTarget}
      />

      <ProjectFormModal
        open={formOpen}
        editing={editingProject}
        prefill={prefillProject}
        suggestedId={getNextProjectId(manifest.projects)}
        adminMode={adminMode}
        saving={saving}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSaveProject}
      />

      <AdminAuthModal
        open={adminModalOpen}
        adminMode={adminMode}
        syncConfig={syncConfig}
        githubLogin={githubLogin}
        onClose={() => setAdminModalOpen(false)}
        onUnlockGitHub={(token, persist, login) => {
          setGithubToken(token);
          setGithubLogin(login);
          setAdminMode('github-token');
          saveStoredToken(token, persist);
          pushLog('success', `Authenticated GitHub token for @${login}.`);
          showToast(`GitHub sync unlocked (@${login})`);
        }}
        onUnlockLocalPin={() => {
          setAdminMode('local-pin');
          pushLog('info', 'Unlocked local Admin PIN mode.');
          showToast('Local Admin mode unlocked.');
        }}
        onLock={() => {
          setAdminMode('locked');
          setGithubToken('');
          setGithubLogin('');
          clearStoredToken();
          pushLog('info', 'Admin session locked.');
          showToast('Locked to read-only mode.');
        }}
      />

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="cyber-card w-full max-w-sm rounded-[24px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="t-label">Confirm removal</div>
            <h3 className="t-display mt-1 text-2xl font-bold text-white">
              Remove {deleteTarget.id}?
            </h3>
            <p className="mt-2 text-sm text-white/65">
              This removes <strong className="text-white">{deleteTarget.title}</strong> from your hub
              {adminMode === 'github-token' ? ' and commits the deletion to GitHub.' : ' locally.'}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/75 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-full bg-danger px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Remove Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border px-4 py-2 font-mono text-xs shadow-xl backdrop-blur-md md:bottom-6 ${
            toast.kind === 'err'
              ? 'border-danger/50 bg-red-950/90 text-red-100'
              : 'border-accent-400/50 bg-accent-950/90 text-accent-100'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
};

export default App;
