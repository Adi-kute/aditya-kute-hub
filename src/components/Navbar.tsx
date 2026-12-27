import React from 'react';
import {
  Cpu,
  FolderKanban,
  Github,
  LayoutDashboard,
  Lock,
  LockOpen,
  Settings2,
  UserRound,
} from 'lucide-react';
import type { AdminMode, NavTab } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  adminMode: AdminMode;
  onOpenAdmin: () => void;
  clockText: string;
  projectCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', shortLabel: 'Projects', icon: FolderKanban },
  { id: 'github', label: 'GitHub', shortLabel: 'GitHub', icon: Github },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: UserRound },
  { id: 'settings', label: 'Sync & Admin', shortLabel: 'Sync', icon: Settings2 },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  adminMode,
  onOpenAdmin,
  clockText,
  projectCount,
}) => {
  const isUnlocked = adminMode !== 'locked';

  return (
    <>
      {/* Fixed Top Bar (Desktop & Mobile) */}
      <header className="fixed inset-x-0 top-0 z-40 pt-safe-top">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between border-b border-white/[0.1] bg-night/75 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          {/* Brand Wordmark matching aditya-kute.netlify.app */}
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="group flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent-500/35 bg-accent-500/10 text-accent-400 transition group-hover:border-accent-400/70 group-hover:bg-accent-500/20">
              <Cpu className="h-4 w-4" />
            </span>
            <div className="leading-none">
              <span className="t-display text-lg font-bold tracking-wide text-white">ADITYA</span>{' '}
              <span className="t-display text-lg font-semibold tracking-wide text-white/55">KUTE</span>
              <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">
                <span className="h-1.5 w-1.5 rounded-full bg-live shadow-[0_0_6px_#47D193]" />
                <span>SEC · IOT HUB</span>
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition ${
                    active
                      ? 'bg-white/[0.1] text-white ring-1 ring-white/15'
                      : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'projects' && (
                    <span className="ml-1.5 font-mono text-[10px] text-accent-400 tabular-nums">
                      {String(projectCount).padStart(2, '0')}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Status + Admin Lock CTA */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-white/60 lg:flex">
              <span className="live-dot !h-1.5 !w-1.5" />
              <span className="tabular-nums">IST {clockText}</span>
            </div>

            <button
              type="button"
              onClick={onOpenAdmin}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isUnlocked
                  ? 'border border-accent-400/50 bg-accent-500/20 text-accent-200 shadow-[0_0_24px_rgba(16,185,129,0.22)] hover:bg-accent-500/30'
                  : 'bg-accent-500 text-night hover:bg-accent-400'
              }`}
              title={isUnlocked ? `Admin unlocked (${adminMode})` : 'Unlock Admin to add or remove projects'}
            >
              {isUnlocked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">
                {isUnlocked ? (adminMode === 'github-token' ? 'GH Sync On' : 'Admin Open') : 'Admin'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Android Bottom Tab Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.12] bg-night/90 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: 'var(--safe-bottom)' }}
      >
        <div className="grid h-16 grid-cols-5 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-1.5 transition ${
                  active ? 'text-accent-400' : 'text-white/50 hover:text-white/80'
                }`}
              >
                {active && (
                  <span className="absolute top-0 h-[2px] w-8 rounded-full bg-accent-400 shadow-[0_0_10px_#34D399]" />
                )}
                <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
                <span className="font-mono text-[10px] tracking-wide">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
