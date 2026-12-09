import React from 'react';
import { useApp } from '../../contexts/AppContext';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardShellProps {
  roleLabel: string;
  title: string;
  subtitle?: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  roleLabel,
  title,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  actions,
  children,
}: DashboardShellProps) {
  const { userAccount } = useApp();

  return (
    <div className="bg-[#F8FBF9] min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Top Context Bar */}
        <div className="bg-white border border-[#E5EDE8] rounded-xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#087A50]">
              <span className="px-2 py-0.5 rounded bg-[#E9F7EF] text-[#064E3B]">
                {roleLabel}
              </span>
              {userAccount?.email && (
                <span className="text-[#6B7C72] font-normal">{userAccount.email}</span>
              )}
            </div>
            <h1 className="font-display text-2xl font-bold text-[#064E3B] mt-1">{title}</h1>
            {subtitle && <p className="text-xs text-[#6B7C72] mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar / Mobile Horizontal Tabs */}
          <aside className="lg:col-span-3 min-w-0">
            <nav
              aria-label="Dashboard sections"
              className="bg-white border border-[#E5EDE8] rounded-xl p-2 flex lg:flex-col gap-1 overflow-x-auto"
            >
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[42px] ${
                      active
                        ? 'bg-[#087A50] text-white font-semibold'
                        : 'text-[#172B24] hover:bg-[#F8FBF9] hover:text-[#087A50]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] font-mono-num font-bold ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#E9F7EF] text-[#064E3B]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Workspace */}
          <div className="lg:col-span-9 min-w-0 space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
