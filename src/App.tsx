import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useApp } from './contexts/AppContext';
import { Navbar, type AppRoute } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './components/public/HomePage';
import { AboutPage } from './components/public/AboutPage';
import { QuranEducationPage } from './components/public/QuranEducationPage';
import { ProgramsPage } from './components/public/ProgramsPage';
import { SupportPage } from './components/public/SupportPage';
import { SuggestionsPage } from './components/public/SuggestionsPage';
import { ContactPage } from './components/public/ContactPage';
import { DeveloperPage } from './components/public/DeveloperPage';
import { LoginPage } from './components/public/LoginPage';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { UstazDashboard } from './components/dashboards/UstazDashboard';
import { FamilyDashboard } from './components/dashboards/FamilyDashboard';
import { StudentDashboard } from './components/dashboards/StudentDashboard';

function parsePathToRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/about') return '/about';
  if (clean === '/quran-education') return '/quran-education';
  if (clean === '/programs') return '/programs';
  if (clean === '/support') return '/support';
  if (clean === '/suggestions') return '/suggestions';
  if (clean === '/contact') return '/contact';
  if (clean === '/developer') return '/developer';
  if (clean === '/login') return '/login';
  if (
    clean === '/dashboard' ||
    clean.startsWith('/admin') ||
    clean.startsWith('/ustaz') ||
    clean.startsWith('/family') ||
    clean.startsWith('/student')
  ) {
    return '/dashboard';
  }
  return '/';
}

export default function App() {
  const { userAccount, authLoading, t } = useApp();
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parsePathToRoute(window.location.pathname) : '/'
  );
  const [quotaBannerVisible, setQuotaBannerVisible] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaBannerVisible(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderDashboard = () => {
    if (authLoading) {
      return (
        <div className="max-w-md mx-auto px-4 py-20 text-center text-sm text-[#6B7C72]">
          {t.common.loading}
        </div>
      );
    }
    if (!userAccount || !userAccount.isActive || userAccount.role === 'guest') {
      return <LoginPage onNavigate={navigate} />;
    }
    if (userAccount.role === 'admin') return <AdminDashboard />;
    if (userAccount.role === 'ustaz') return <UstazDashboard />;
    if (userAccount.role === 'family') return <FamilyDashboard />;
    if (userAccount.role === 'student') return <StudentDashboard />;
    return <LoginPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#172B24]">
      {quotaBannerVisible && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Google Maps demo key quota limit reached or unavailable.{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline hover:text-amber-700"
                >
                  Learn how to resolve Maps quota errors
                </a>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setQuotaBannerVisible(false)}
              aria-label="Dismiss banner"
              className="p-1 rounded hover:bg-amber-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <Navbar currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === '/' && <HomePage onNavigate={navigate} />}
        {route === '/about' && <AboutPage />}
        {route === '/quran-education' && <QuranEducationPage />}
        {route === '/programs' && <ProgramsPage />}
        {route === '/support' && <SupportPage />}
        {route === '/suggestions' && <SuggestionsPage />}
        {route === '/contact' && <ContactPage />}
        {route === '/developer' && <DeveloperPage />}
        {route === '/login' && <LoginPage onNavigate={navigate} />}
        {route === '/dashboard' && renderDashboard()}
      </main>

      {route !== '/dashboard' && <Footer onNavigate={navigate} />}
    </div>
  );
}
