import { useEffect, useState } from 'react';
import { ShieldCheck, AlertCircle, LogOut } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { AppRoute } from '../layout/Navbar';

interface LoginPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { t, userAccount, authLoading, signInWithGoogle, logout } = useApp();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userAccount && userAccount.isActive && userAccount.role !== 'guest') {
      onNavigate('/dashboard');
    }
  }, [userAccount, onNavigate]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string } | null)?.code ?? '';
      const message = err instanceof Error ? err.message : t.common.errorOccurred;
      const isUnauthorizedDomain =
        code === 'auth/unauthorized-domain' || /unauthorized-domain/i.test(message);
      if (isUnauthorizedDomain) {
        setError(
          `This domain (${window.location.hostname}) is not in Firebase's Authorized Domains. ` +
            'Add it in Firebase Console → Authentication → Settings → Authorized domains → Add domain. ' +
            'Sign-in errors like "auth/unauthorized-domain" go away only after the domain is authorized.'
        );
      } else {
        setError(message);
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-sm text-[#6B7C72]">
        {t.common.loading}
      </div>
    );
  }

  // Signed in, but email is not yet linked to a masjid role
  if (userAccount && userAccount.role === 'guest') {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E5EDE8] rounded-2xl p-8 space-y-5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#064E3B]">
            {t.login.unlinkedTitle}
          </h1>
          <p className="text-sm text-[#6B7C72] leading-relaxed">{t.login.unlinkedDesc}</p>
          <p className="text-xs font-mono-num text-[#172B24] bg-[#F8FBF9] p-3 rounded-lg border border-[#E5EDE8]">
            {userAccount.email}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => void logout().then(() => onNavigate('/'))}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[#E5EDE8] text-sm font-semibold text-[#172B24] hover:bg-[#F8FBF9] inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.nav.logout}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] cursor-pointer"
            >
              {t.login.backHome}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, linked, but deactivated by Admin
  if (userAccount && !userAccount.isActive) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-[#E5EDE8] rounded-2xl p-8 space-y-5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#064E3B]">
            {t.login.deactivatedTitle}
          </h1>
          <p className="text-sm text-[#6B7C72] leading-relaxed">
            {t.login.deactivatedDesc}
          </p>
          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('/'))}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] cursor-pointer"
          >
            {t.nav.logout}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-16">
      <div className="bg-white border border-[#E5EDE8] rounded-2xl p-8 shadow-xs space-y-6">
        <div className="w-12 h-12 rounded-xl bg-[#E9F7EF] text-[#087A50] flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-[#064E3B]">{t.login.title}</h1>
          <p className="text-sm text-[#6B7C72] leading-relaxed">{t.login.subtitle}</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={() => void handleGoogleSignIn()}
          disabled={signingIn}
          className="w-full min-h-[46px] px-5 py-3 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {signingIn ? t.login.signingIn : t.login.googleBtn}
        </button>

        <p className="text-xs text-[#6B7C72] leading-relaxed pt-2 border-t border-[#E5EDE8]">
          {t.login.securityNote}
        </p>
      </div>
    </div>
  );
}
