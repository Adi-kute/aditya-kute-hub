export type ProjectCategory = 'Cybersecurity' | 'IoT' | 'AI' | 'Embedded' | 'Web';

export type ProjectStatus = 'Active' | 'Completed' | 'In Progress' | 'Deployed' | 'Archived';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle?: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  origin?: string;
  year: string;
  dateUpdated: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
  tags: string[];
  hardware?: string[];
  githubUrl?: string;
  liveUrl?: string;
  metrics?: ProjectMetric[];
}

export interface ExperienceItem {
  id: string;
  index: string;
  period: string;
  location?: string;
  organization: string;
  role: string;
  points: string[];
  tags: string[];
  type: 'work' | 'education';
}

export interface ComponentGroup {
  label: string;
  items: string[];
}

export interface ProfileData {
  name: string;
  callsign: string;
  handle: string;
  role: string;
  location: string;
  status: string;
  email: string;
  portfolioUrl: string;
  githubUrl: string;
  resumeUrl: string;
  avatarUrl: string;
  statement: string;
  statementSub: string;
  bio: string[];
  quickFacts: Record<string, string>;
  stats: { value: string; label: string }[];
  componentBoard: ComponentGroup[];
  currently: { label: string; detail: string }[];
  principles: { index: string; title: string; body: string }[];
  experience: ExperienceItem[];
}

export interface HubManifest {
  schemaVersion: string;
  lastUpdated: string;
  source: string;
  profile: ProfileData;
  projects: ProjectItem[];
}

export interface GitHubProfileSnapshot {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepoItem {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
  pushed_at: string;
  private: boolean;
  fork: boolean;
  default_branch: string;
  homepage: string | null;
}

export interface SyncConfig {
  owner: string;
  repo: string;
  branch: string;
  filePath: string;
  githubUsername: string;
}

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
}

export type AdminMode = 'locked' | 'local-pin' | 'github-token';

export type NavTab = 'overview' | 'projects' | 'github' | 'profile' | 'settings';
