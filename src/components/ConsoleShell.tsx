import { Menu, Play, SlidersHorizontal, X } from 'lucide-react';
import { ReactNode, useState } from 'react';
import { UserProfile } from '../types/contextguard';

export type ConsoleTab =
  | 'dashboard'
  | 'workspace'
  | 'memory'
  | 'network'
  | 'activity'
  | 'analytics'
  | 'settings';

interface ConsoleShellProps {
  activeTab: ConsoleTab;
  onSelectTab: (tab: ConsoleTab) => void;
  onBackToLanding: () => void;
  onTriggerDemo: () => void;
  currentUser: UserProfile;
  availableUsers: UserProfile[];
  onSwitchUser: (userId: string) => void;
  children: ReactNode;
}

const PRIMARY_TABS: Array<{ id: ConsoleTab; label: string }> = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'dashboard', label: 'Overview' },
  { id: 'memory', label: 'Memories' },
  { id: 'network', label: 'Network' },
  { id: 'analytics', label: 'Analytics' },
];

export function ConsoleShell({
  activeTab,
  onSelectTab,
  onBackToLanding,
  onTriggerDemo,
  currentUser,
  availableUsers,
  onSwitchUser,
  children,
}: ConsoleShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f6f5] text-[#111c1a] flex flex-col">
      {/* Clean 3-Zone Top Bar: Brand — 5 single-line nav links — 1 primary CTA */}
      <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onBackToLanding}
              className="font-display text-lg font-bold tracking-tight text-[#0f1e1c] hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ContextGuard AI
            </button>
          </div>

          <nav aria-label="Console Navigation" className="hidden md:flex items-center gap-6 text-sm font-medium">
            {PRIMARY_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'border-teal-700 text-teal-800 font-semibold'
                      : 'border-transparent text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onTriggerDemo}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run 60s Demo</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden space-y-1">
            {[
              ...PRIMARY_TABS,
              { id: 'activity' as ConsoleTab, label: 'Activity Log' },
              { id: 'settings' as ConsoleTab, label: 'Settings & Docs' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Slim Secondary Utility Toolbar */}
      <div className="border-b border-stone-200/80 bg-[#fafbfa]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="profile-org-switcher" className="text-stone-500 font-medium">
              Profile:
            </label>
            <select
              id="profile-org-switcher"
              value={currentUser.userId}
              onChange={(e) => onSwitchUser(e.target.value)}
              className="rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-800 focus:border-teal-700 focus:outline-none"
            >
              {availableUsers.map((u) => (
                <option key={u.userId} value={u.userId}>
                  {u.name} · {u.orgName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectTab('activity')}
              className={`font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'activity' ? 'text-teal-800 underline underline-offset-4' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Activity Log
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              className={`inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'settings' ? 'text-teal-800 underline underline-offset-4' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Settings &amp; Docs</span>
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}
