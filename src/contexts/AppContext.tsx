import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import type {
  InstitutionSettings,
  Language,
  NotificationItem,
  ProgramItem,
  SiteContent,
  UserAccount,
} from '../types/domain';
import { DEFAULT_SETTINGS, DEFAULT_SITE_CONTENT } from '../data/defaultContent';
import { LANGUAGE_META, TRANSLATIONS, type Translations } from '../i18n/translations';
import { BOOTSTRAP_ADMIN_EMAIL } from '../lib/admin';

const STORAGE_LANG_KEY = 'ibrahim_masjid_lang';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: Translations;
  dir: 'ltr' | 'rtl';
  firebaseUser: FirebaseUser | null;
  userAccount: UserAccount | null;
  authLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  siteContent: SiteContent;
  programs: ProgramItem[];
  settings: InstitutionSettings;
  notifications: NotificationItem[];
  unreadNotifications: number;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'am' || saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore storage errors
  }
  return 'am';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [settings, setSettings] = useState<InstitutionSettings>(DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Apply language & RTL attributes cleanly to <html>
  useEffect(() => {
    const meta = LANGUAGE_META[language];
    document.documentElement.lang = language;
    document.documentElement.dir = meta.dir;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  // Initial Firestore connectivity probe
  useEffect(() => {
    void testConnection();
  }, []);

  // Subscribe to public siteContent/main
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'siteContent', 'main'),
      (snap) => {
        if (snap.exists()) {
          setSiteContent({ ...DEFAULT_SITE_CONTENT, ...(snap.data() as SiteContent) });
        }
      },
      (error) => {
        console.warn('siteContent snapshot fallback to default:', error.message);
      }
    );
    return () => unsub();
  }, []);

  // Subscribe to programs (Admin sees all; public sees published only per rules)
  useEffect(() => {
    const isAdminUser = userAccount?.role === 'admin' && userAccount?.isActive;
    const q = isAdminUser
      ? query(collection(db, 'programs'), orderBy('sortOrder', 'asc'))
      : query(collection(db, 'programs'), where('isPublished', '==', true));

    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ProgramItem, 'id'>) }))
            .sort((a, b) => a.sortOrder - b.sortOrder);
          setPrograms(items);
        } else {
          setPrograms([]);
        }
      },
      (error) => {
        console.warn('programs snapshot notice:', error.message);
      }
    );
    return () => unsub();
  }, [userAccount?.role, userAccount?.isActive]);

  // Subscribe to settings when verified signed-in
  useEffect(() => {
    if (!firebaseUser?.emailVerified) return;
    const unsub = onSnapshot(
      doc(db, 'settings', 'institution'),
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SETTINGS, ...(snap.data() as InstitutionSettings) });
        }
      },
      (error) => {
        console.warn('settings snapshot notice:', error.message);
      }
    );
    return () => unsub();
  }, [firebaseUser]);

  // Auth listener & strict server-linked role resolution
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user || !user.email || !user.emailVerified) {
        setUserAccount(null);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      // All stored emails are normalized to lowercase for consistent DB queries.
      const email = user.email.toLowerCase();
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        // Lookup emailDirectory entry for non-bootstrapped accounts
        interface EmailDirectoryEntry {
          role: UserAccount['role'];
          entityId: string;
          displayName: string;
          isActive: boolean;
        }
        let directoryData: EmailDirectoryEntry | null = null;

        if (email !== BOOTSTRAP_ADMIN_EMAIL) {
          try {
            const dirSnap = await getDoc(doc(db, 'emailDirectory', email));
            if (dirSnap.exists()) {
              directoryData = dirSnap.data() as EmailDirectoryEntry;
            }
          } catch {
            // No emailDirectory entry
          }
        }

        if (!userSnap.exists()) {
          const initialLang = getInitialLanguage();
          let newAccount: UserAccount;

          if (email === BOOTSTRAP_ADMIN_EMAIL) {
            newAccount = {
              uid: user.uid,
              email,
              displayName: user.displayName || 'Masjid Admin',
              role: 'admin',
              isActive: true,
              preferredLang: initialLang,
            };
          } else if (directoryData) {
            newAccount = {
              uid: user.uid,
              email,
              displayName: user.displayName || directoryData.displayName || email,
              role: directoryData.role,
              isActive: directoryData.isActive,
              preferredLang: initialLang,
              linkedEntityId: directoryData.entityId,
            };
          } else {
            newAccount = {
              uid: user.uid,
              email,
              displayName: user.displayName || email,
              role: 'guest',
              isActive: false,
              preferredLang: initialLang,
            };
          }

          await setDoc(userRef, {
            ...newAccount,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setUserAccount(newAccount);
        } else {
          const existing = userSnap.data() as UserAccount;
          // Sync role/isActive/linkedEntityId if emailDirectory changed since last login
          if (
            email !== BOOTSTRAP_ADMIN_EMAIL &&
            directoryData &&
            (existing.role !== directoryData.role ||
              existing.isActive !== directoryData.isActive ||
              existing.linkedEntityId !== directoryData.entityId)
          ) {
            await updateDoc(userRef, {
              role: directoryData.role,
              isActive: directoryData.isActive,
              linkedEntityId: directoryData.entityId,
              updatedAt: serverTimestamp(),
            });
            const synced: UserAccount = {
              ...existing,
              role: directoryData.role,
              isActive: directoryData.isActive,
              linkedEntityId: directoryData.entityId,
            };
            setUserAccount(synced);
            if (synced.preferredLang) setLanguageState(synced.preferredLang);
          } else {
            setUserAccount(existing);
            if (existing.preferredLang) setLanguageState(existing.preferredLang);
          }
        }
      } catch (err) {
        // Another subscription mount (or tab) may have created the account in the
        // meantime — if the doc now exists, load it instead of wiping the account.
        try {
          const snap = await getDoc(doc(db, 'users', user.uid));
          if (snap.exists()) {
            const existing = snap.data() as UserAccount;
            setUserAccount(existing);
            return;
          }
        } catch {
          // fall through to the error path
        }
        console.error('Auth account resolution error:', err);
        setUserAccount(null);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Subscribe to role-scoped notifications
  useEffect(() => {
    if (!firebaseUser?.email || !userAccount?.isActive) {
      setNotifications([]);
      return;
    }
    const email = firebaseUser.email.toLowerCase();
    const q = query(
      collection(db, 'notifications'),
      where('recipientEmail', '==', email)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }))
          .reverse();
        setNotifications(items);
      },
      (error) => {
        console.warn('notifications listener notice:', error.message);
      }
    );
    return () => unsub();
  }, [firebaseUser?.email, userAccount?.isActive]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    if (firebaseUser && userAccount) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          preferredLang: lang,
          updatedAt: serverTimestamp(),
        });
        setUserAccount((prev) => (prev ? { ...prev, preferredLang: lang } : prev));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    }
  };

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string } | null)?.code ?? '';
      // Popup blocked/unsupported (e.g. sandboxed iframes, mobile browsers):
      // fall back to a full-page redirect sign-in so registration still works.
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/argument-error' ||
        code === 'auth/cancelled-popup-request'
      ) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      // User deliberately closed the popup — surface a friendly message.
      if (code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in was cancelled. Please try again.');
      }
      throw err;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUserAccount(null);
  };

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      setLanguage,
      t: TRANSLATIONS[language],
      dir: LANGUAGE_META[language].dir,
      firebaseUser,
      userAccount,
      authLoading,
      signInWithGoogle,
      logout,
      siteContent,
      programs,
      settings,
      notifications,
      unreadNotifications: notifications.filter((n) => !n.isRead).length,
    }),
    [language, firebaseUser, userAccount, authLoading, siteContent, programs, settings, notifications]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
