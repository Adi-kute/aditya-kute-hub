import type { ProjectCategory, ProjectItem, ProjectStatus } from '../types';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Cybersecurity',
  'IoT',
  'AI',
  'Embedded',
  'Web',
];

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Active',
  'In Progress',
  'Completed',
  'Deployed',
  'Archived',
];

export function getNextProjectId(projects: ProjectItem[]): string {
  let maxNum = 0;
  for (const p of projects) {
    const match = /^AK-(\d+)$/i.exec(p.id.trim());
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `AK-${String(maxNum + 1).padStart(2, '0')}`;
}

export function getStatusBadgeClasses(status: ProjectStatus): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (status) {
    case 'Active':
    case 'Deployed':
      return {
        bg: 'bg-accent-500/15',
        text: 'text-accent-300',
        border: 'border-accent-500/35',
        dot: 'bg-live',
      };
    case 'In Progress':
      return {
        bg: 'bg-amber-500/15',
        text: 'text-amber-300',
        border: 'border-amber-500/35',
        dot: 'bg-amber-400',
      };
    case 'Completed':
      return {
        bg: 'bg-white/[0.06]',
        text: 'text-white/80',
        border: 'border-white/15',
        dot: 'bg-accent-400',
      };
    case 'Archived':
    default:
      return {
        bg: 'bg-white/[0.04]',
        text: 'text-white/50',
        border: 'border-white/10',
        dot: 'bg-white/40',
      };
  }
}

export function formatMumbaiClock(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function safeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
