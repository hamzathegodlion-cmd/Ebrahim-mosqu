import { useState } from 'react';
import { Menu, X, LogIn, LayoutDashboard, LogOut } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Language } from '../../types/domain';
import { NotificationsBell } from './NotificationsBell';

export type AppRoute =
  | '/'
  | '/about'
  | '/quran-education'
  | '/programs'
  | '/support'
  | '/suggestions'
  | '/contact'
  | '/developer'
  | '/login'
  | '/dashboard';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const { language, setLanguage, t, userAccount, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: AppRoute; label: string }[] = [
    { route: '/', label: t.nav.home },
    { route: '/about', label: t.nav.about },
    { route: '/quran-education', label: t.nav.quranEducation },
    { route: '/programs', label: t.nav.programs },
    { route: '/support', label: t.nav.support },
    { route: '/suggestions', label: t.nav.suggestions },
    { route: '/contact', label: t.nav.contact },
  ];

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const languages: { code: Language; label: string }[] = [
    { code: 'am', label: 'አማ' },
    { code: 'en', label: 'EN' },
    { code: 'ar', label: 'ع' },
  ];

  const hasActiveDashboard = Boolean(
    userAccount && userAccount.isActive && userAccount.role !== 'guest'
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5EDE8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2.5 shrink-0 text-start cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-lg bg-[#087A50] text-white flex items-center justify-center shadow-xs group-hover:bg-[#075B42] transition-colors">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M12 3c-2.2 2.4-4 4.3-4 7v9h8v-9c0-2.7-1.8-4.6-4-7z" />
                <path d="M4 19h16" strokeLinecap="round" />
                <circle cx="12" cy="2.5" r="0.8" fill="#C6A45C" stroke="none" />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="block font-display font-bold text-base text-[#064E3B] whitespace-nowrap">
                {t.brandName}
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`px-2.5 py-2 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E9F7EF] text-[#064E3B] font-semibold'
                      : 'text-[#172B24] hover:text-[#087A50] hover:bg-[#F8FBF9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language Switcher + Notifications + Auth */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex items-center rounded-lg border border-[#E5EDE8] bg-[#F8FBF9] p-0.5"
            >
              {languages.map((l) => {
                const active = language === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => void setLanguage(l.code)}
                    aria-pressed={active}
                    className={`px-2 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[30px] ${
                      active
                        ? 'bg-[#087A50] text-white shadow-xs'
                        : 'text-[#6B7C72] hover:text-[#172B24]'
                    }`}
                  >
                    {l.label}
                  </button>
                );
              })}
            </div>

            {hasActiveDashboard && <NotificationsBell />}

            {userAccount ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleNav(hasActiveDashboard ? '/dashboard' : '/login')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#087A50] text-white text-xs xl:text-sm font-semibold hover:bg-[#075B42] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t.nav.dashboard}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void logout().then(() => handleNav('/'));
                  }}
                  title={t.nav.logout}
                  aria-label={t.nav.logout}
                  className="p-2 rounded-lg border border-[#E5EDE8] text-[#6B7C72] hover:text-[#172B24] hover:bg-[#F8FBF9] transition-colors cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('/login')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#087A50] text-white text-xs xl:text-sm font-semibold hover:bg-[#075B42] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.nav.login}</span>
              </button>
            )}

            {/* Mobile drawer toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 rounded-lg border border-[#E5EDE8] text-[#172B24] hover:bg-[#F8FBF9] cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5EDE8] bg-white px-4 py-4 space-y-1.5">
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full text-start px-3.5 py-2.5 rounded-lg text-sm font-medium min-h-[44px] flex items-center cursor-pointer ${
                  active
                    ? 'bg-[#E9F7EF] text-[#064E3B] font-semibold'
                    : 'text-[#172B24] hover:bg-[#F8FBF9]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="pt-2 border-t border-[#E5EDE8] flex flex-col gap-2">
            {userAccount ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav(hasActiveDashboard ? '/dashboard' : '/login')}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#087A50] text-white text-sm font-semibold cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t.nav.dashboard}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void logout().then(() => handleNav('/'));
                  }}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EDE8] text-[#172B24] text-sm font-medium cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.nav.logout}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('/login')}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#087A50] text-white text-sm font-semibold cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.nav.login}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
