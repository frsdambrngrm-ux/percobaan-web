import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Language, RoutePath, SummaryStats } from '../types';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  route: RoutePath;
  navigate: (path: RoutePath) => void;
  summary: SummaryStats;
  refreshSummary: () => Promise<void>;
}

const VALID_ROUTES: RoutePath[] = ['/', '/about', '/event', '/register', '/donate', '/media', '/admin'];

function normalizePath(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as RoutePath) ? (clean as RoutePath) : '/';
}

const defaultSummary: SummaryStats = {
  targetAmount: 50000000,
  quota5k: 300,
  quota2k: 200,
  count5k: 0,
  count2k: 0,
  totalRegistrations: 0,
  verifiedRegistrations: 0,
  verifiedRegDonations: 0,
  verifiedVoluntaryDonations: 0,
  verifiedDonationsCount: 0,
  verifiedTotal: 0,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('lang') === 'id' ? 'id' : 'en';
  });

  const [route, setRoute] = useState<RoutePath>(() => normalizePath(window.location.pathname));
  const [summary, setSummary] = useState<SummaryStats>(defaultSummary);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', nextLang);
    window.history.replaceState({}, '', url.pathname + url.search);
  }, []);

  const navigate = useCallback((path: RoutePath) => {
    const target = normalizePath(path);
    const url = new URL(window.location.href);
    url.pathname = target;
    url.searchParams.set('lang', lang);
    window.history.pushState({}, '', url.pathname + url.search);
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lang]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
      const params = new URLSearchParams(window.location.search);
      if (params.get('lang') === 'id' || params.get('lang') === 'en') {
        setLangState(params.get('lang') as Language);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshSummary = useCallback(async () => {
    try {
      const res = await fetch('/api/summary');
      if (res.ok) {
        const data = (await res.json()) as SummaryStats;
        setSummary(data);
      }
    } catch {
      // Keep existing summary on transient network errors
    }
  }, []);

  useEffect(() => {
    refreshSummary();
  }, [refreshSummary]);

  return (
    <AppContext.Provider value={{ lang, setLang, route, navigate, summary, refreshSummary }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
