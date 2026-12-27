import type {
  GitHubProfileSnapshot,
  GitHubRepoItem,
  HubManifest,
  ProjectItem,
  SyncConfig,
} from '../types';

export const DEFAULT_SYNC_CONFIG: SyncConfig = {
  owner: 'Adi-kute',
  repo: 'aditya-kute-hub',
  branch: 'main',
  filePath: 'public/data/projects.json',
  githubUsername: 'Adi-kute',
};

const STORAGE_KEYS = {
  manifest: 'ak_hub_manifest_v1',
  syncConfig: 'ak_hub_sync_config_v1',
  githubToken: 'ak_hub_gh_token_v1',
  githubCache: 'ak_hub_gh_cache_v1',
  localPinHash: 'ak_hub_pin_hash_v1',
  syncLog: 'ak_hub_sync_log_v1',
  animations: 'ak_hub_animations_v1',
};

export function loadLocalManifest(): HubManifest | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.manifest);
    return raw ? (JSON.parse(raw) as HubManifest) : null;
  } catch {
    return null;
  }
}

export function saveLocalManifest(manifest: HubManifest): void {
  localStorage.setItem(STORAGE_KEYS.manifest, JSON.stringify(manifest));
}

export function clearLocalManifest(): void {
  localStorage.removeItem(STORAGE_KEYS.manifest);
}

export function loadSyncConfig(): SyncConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.syncConfig);
    return raw ? { ...DEFAULT_SYNC_CONFIG, ...JSON.parse(raw) } : DEFAULT_SYNC_CONFIG;
  } catch {
    return DEFAULT_SYNC_CONFIG;
  }
}

export function saveSyncConfig(config: SyncConfig): void {
  localStorage.setItem(STORAGE_KEYS.syncConfig, JSON.stringify(config));
}

export function loadStoredToken(): string {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.githubToken) || localStorage.getItem(STORAGE_KEYS.githubToken) || '';
  } catch {
    return '';
  }
}

export function saveStoredToken(token: string, persist: boolean): void {
  sessionStorage.removeItem(STORAGE_KEYS.githubToken);
  localStorage.removeItem(STORAGE_KEYS.githubToken);
  if (!token) return;
  if (persist) {
    localStorage.setItem(STORAGE_KEYS.githubToken, token);
  } else {
    sessionStorage.setItem(STORAGE_KEYS.githubToken, token);
  }
}

export function clearStoredToken(): void {
  sessionStorage.removeItem(STORAGE_KEYS.githubToken);
  localStorage.removeItem(STORAGE_KEYS.githubToken);
}

export function loadPinHash(): string {
  return localStorage.getItem(STORAGE_KEYS.localPinHash) || '';
}

export function savePinHash(hash: string): void {
  if (!hash) {
    localStorage.removeItem(STORAGE_KEYS.localPinHash);
  } else {
    localStorage.setItem(STORAGE_KEYS.localPinHash, hash);
  }
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function loadAnimationsPref(): boolean {
  const raw = localStorage.getItem(STORAGE_KEYS.animations);
  return raw === null ? true : raw === 'true';
}

export function saveAnimationsPref(enabled: boolean): void {
  localStorage.setItem(STORAGE_KEYS.animations, String(enabled));
}

interface GitHubCachePayload {
  fetchedAt: string;
  profile: GitHubProfileSnapshot;
  repos: GitHubRepoItem[];
}

export function loadGitHubCache(): GitHubCachePayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.githubCache);
    return raw ? (JSON.parse(raw) as GitHubCachePayload) : null;
  } catch {
    return null;
  }
}

function saveGitHubCache(payload: GitHubCachePayload): void {
  try {
    localStorage.setItem(STORAGE_KEYS.githubCache, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

function buildHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token?.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

export async function fetchSeedManifest(): Promise<HubManifest> {
  const res = await fetch('./data/projects.json', { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to load bundled projects.json (${res.status})`);
  }
  return (await res.json()) as HubManifest;
}

export async function fetchGitHubProfileAndRepos(
  username: string,
  token?: string
): Promise<{ profile: GitHubProfileSnapshot; repos: GitHubRepoItem[]; fetchedAt: string }> {
  const cleanUser = username.trim() || 'Adi-kute';
  const headers = buildHeaders(token);

  const [profileRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, { headers }),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?per_page=100&sort=updated`,
      { headers }
    ),
  ]);

  if (!profileRes.ok) {
    throw new Error(`GitHub profile lookup failed (${profileRes.status})`);
  }
  if (!reposRes.ok) {
    throw new Error(`GitHub repositories lookup failed (${reposRes.status})`);
  }

  const profile = (await profileRes.json()) as GitHubProfileSnapshot;
  const repos = (await reposRes.json()) as GitHubRepoItem[];
  const fetchedAt = new Date().toISOString();

  saveGitHubCache({ fetchedAt, profile, repos });
  return { profile, repos, fetchedAt };
}

export async function validateGitHubToken(token: string): Promise<{ login: string; avatar_url: string; name: string | null }> {
  const res = await fetch('https://api.github.com/user', {
    headers: buildHeaders(token),
  });
  if (!res.ok) {
    throw new Error(res.status === 401 ? 'Invalid or expired GitHub token.' : `GitHub auth error (${res.status})`);
  }
  return (await res.json()) as { login: string; avatar_url: string; name: string | null };
}

function base64ToUtf8(b64: string): string {
  const cleaned = b64.replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

export async function fetchManifestFromGitHub(
  config: SyncConfig,
  token?: string
): Promise<{ manifest: HubManifest; sha: string }> {
  const url = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${config.filePath.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(config.branch)}`;

  const res = await fetch(url, { headers: buildHeaders(token) });
  if (!res.ok) {
    throw new Error(
      res.status === 404
        ? `Remote file ${config.owner}/${config.repo}/${config.filePath} not found yet.`
        : `GitHub read failed (${res.status})`
    );
  }
  const data = (await res.json()) as { content: string; sha: string };
  const decoded = base64ToUtf8(data.content);
  const manifest = JSON.parse(decoded) as HubManifest;
  return { manifest, sha: data.sha };
}

export async function pushManifestToGitHub(
  config: SyncConfig,
  token: string,
  manifest: HubManifest,
  commitMessage: string
): Promise<{ sha: string; htmlUrl?: string }> {
  if (!token.trim()) {
    throw new Error('GitHub token is required to commit changes.');
  }

  const endpoint = `https://api.github.com/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/${config.filePath.split('/').map(encodeURIComponent).join('/')}`;

  // Grab current SHA if file already exists
  let existingSha: string | undefined;
  const checkRes = await fetch(`${endpoint}?ref=${encodeURIComponent(config.branch)}`, {
    headers: buildHeaders(token),
  });
  if (checkRes.ok) {
    const existing = (await checkRes.json()) as { sha?: string };
    existingSha = existing.sha;
  } else if (checkRes.status !== 404) {
    throw new Error(`Unable to inspect remote file (${checkRes.status})`);
  }

  const payload = {
    message: commitMessage,
    content: utf8ToBase64(JSON.stringify(manifest, null, 2) + '\n'),
    branch: config.branch,
    ...(existingSha ? { sha: existingSha } : {}),
  };

  const putRes = await fetch(endpoint, {
    method: 'PUT',
    headers: {
      ...buildHeaders(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => '');
    throw new Error(
      `GitHub commit failed (${putRes.status})${errText ? `: ${errText.slice(0, 140)}` : ''}`
    );
  }

  const result = (await putRes.json()) as { content?: { sha?: string; html_url?: string } };
  return {
    sha: result.content?.sha || '',
    htmlUrl: result.content?.html_url,
  };
}

export function generateReadmeProjectsMarkdown(projects: ProjectItem[]): string {
  const rows = projects.map((p) => {
    const statusLabel = p.origin ? `${p.status} · ${p.origin}` : p.status;
    const tags = p.tags.slice(0, 4).join(' · ');
    const link = p.githubUrl ? `[${p.title}](${p.githubUrl})` : p.title;
    return `| \`${p.id}\` | **${link}** (${statusLabel}) | ${p.summary} | \`${tags}\` |`;
  });

  return [
    '<!-- // 04 PROJECTS (Generated by Aditya Kute Hub) -->',
    '| ID | PROJECT | SUMMARY | STACK |',
    '| :--- | :--- | :--- | :--- |',
    ...rows,
  ].join('\n');
}

export function generatePortfolioJsSnippet(projects: ProjectItem[]): string {
  const mapped = projects.map((p) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    status: p.status,
    featured: p.featured,
    origin: p.origin,
    summary: p.summary,
    problem: p.problem,
    approach: p.approach,
    outcome: p.outcome,
    tags: p.tags,
    githubUrl: p.githubUrl || null,
    liveUrl: p.liveUrl || null,
  }));
  return `export const projects = ${JSON.stringify(mapped, null, 2)};\n`;
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
