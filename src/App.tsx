import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import manifestData from './data/works.json';
import { Gallery, galleryRows, initialFilters } from './components/Gallery';
import { Header } from './components/Header';
import { Stage } from './components/Stage';
import { SubmitModal } from './components/SubmitModal';
import type { ThemeMode, WorksManifest } from './types';
import {
  applyTheme,
  buildWorkHash,
  parseRouteFromHash,
  readStoredTheme,
  THEME_STORAGE_KEY,
  type AppRoute,
} from './utils';

import { compareEditions } from './topics';

const MANIFEST = manifestData as WorksManifest;

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash(window.location.hash));
  const [filters, setFilters] = useState(initialFilters);
  const [submitOpen, setSubmitOpen] = useState(false);

  const savedScrollYRef = useRef<number | null>(null);
  const prevRouteKindRef = useRef<AppRoute['kind']>(route.kind);

  // Sync theme to DOM + system preference listener
  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }

    if (theme !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    if (typeof mq.addEventListener !== 'function') {
      mq.addListener(onChange);
      return () => mq.removeListener(onChange);
    }
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  // Sync hash route (also capture scroll position if user navigates from home via browser forward/hash)
  useEffect(() => {
    const onHashChange = () => {
      // Canonicalize old links to the gallery without adding a back-button stop.
      if (window.location.hash === '#/studio') window.history.replaceState(window.history.state, '', '#/');
      const next = parseRouteFromHash(window.location.hash);
      setRoute((prev) => {
        if (prev.kind === 'home' && next.kind !== 'home' && savedScrollYRef.current === null) {
          savedScrollYRef.current = window.scrollY;
        }
        return next;
      });
    };
    if (window.location.hash === '#/studio') onHashChange();
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Restore saved Gallery scroll position when returning from Stage
  useLayoutEffect(() => {
    const prevKind = prevRouteKindRef.current;
    prevRouteKindRef.current = route.kind;

    if (route.kind === 'home') {
      document.title = 'PlayBench';
      if (prevKind !== 'home' && savedScrollYRef.current !== null) {
        const y = savedScrollYRef.current;
        savedScrollYRef.current = null;
        window.scrollTo({ top: y, behavior: 'auto' });
      }
    }
  }, [route.kind]);

  const sortedWorks = useMemo(() => {
    return [...MANIFEST.works].sort((a, b) =>
      String(b.addedAt || '').localeCompare(String(a.addedAt || ''))
    );
  }, []);

  const rows = useMemo(() => galleryRows(sortedWorks, filters), [sortedWorks, filters]);
  const activeWork = useMemo(() => {
    if (route.kind !== 'work') return null;
    return sortedWorks.find((w) => w.id === route.id) ?? null;
  }, [sortedWorks, route]);

  const sameTopicWorks = useMemo(() => {
    const topic = activeWork?.topic?.trim();
    if (!topic) return [];
    return sortedWorks.filter((w) => w.topic?.trim() === topic).sort(compareEditions);
  }, [sortedWorks, activeWork]);

  // Previous / Next exhibit IDs for ← → keyboard browsing inside Stage
  const { prevWorkId, nextWorkId } = useMemo(() => {
    if (!activeWork) return { prevWorkId: null, nextWorkId: null };
    const samePrompt = sameTopicWorks.filter((w) => w.variant === activeWork.variant);
    const browseList =
      sameTopicWorks.length > 1
        ? samePrompt.length > 1
          ? samePrompt
          : sameTopicWorks
        : rows.map((r) => r.hero);
    const idx = browseList.findIndex((w) => w.id === activeWork.id);
    if (idx < 0 || browseList.length < 2) return { prevWorkId: null, nextWorkId: null };
    return {
      prevWorkId: browseList[(idx - 1 + browseList.length) % browseList.length].id,
      nextWorkId: browseList[(idx + 1) % browseList.length].id,
    };
  }, [activeWork, rows, sameTopicWorks]);

  const navigateHome = (resetFilters = false) => {
    if (resetFilters) {
      savedScrollYRef.current = null;
      setFilters(initialFilters);
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    }
    if (window.location.hash !== '#/' && window.location.hash !== '') {
      window.location.hash = '#/';
    }
    setRoute({ kind: 'home' });
  };

  const navigateWork = (workId: string, second?: string) => {
    if (route.kind === 'home') {
      savedScrollYRef.current = window.scrollY;
    }
    const nextHash = buildWorkHash(workId, second);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(parseRouteFromHash(nextHash));
  };

  if (route.kind !== 'home') {
    return (
      <Stage
        work={activeWork}
        secondId={route.kind === 'work' ? route.second : undefined}
        sameTopicWorks={sameTopicWorks}
        prevWorkId={prevWorkId}
        nextWorkId={nextWorkId}
        onBack={() => navigateHome(false)}
        onSwitchWork={navigateWork}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-transparent text-[var(--ink)]">
      <Header
        theme={theme}
        onThemeChange={setTheme}
        onLogoClick={() => navigateHome(true)}
        onOpenSubmit={() => setSubmitOpen(true)}
      />
      <Gallery
        works={sortedWorks}
        rows={rows}
        filters={filters}
        change={setFilters}
        onOpenWork={navigateWork}
      />
      <SubmitModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
    </div>
  );
}
export default App;
