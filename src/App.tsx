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
const studioWorks = MANIFEST.works.filter((w) => w.studio);

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash(window.location.hash));
  const [filters, setFilters] = useState(initialFilters);
  const [submitOpen, setSubmitOpen] = useState(false);

  const studioRef = useRef(route.kind === 'home' && !!route.studio);
  if (route.kind === 'home') studioRef.current = !!route.studio;
  const studio = studioRef.current;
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
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  // Sync hash route (also capture scroll position if user navigates from home via browser forward/hash)
  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteFromHash(window.location.hash);
      if (next.kind === 'home' && !!next.studio !== studioRef.current) {
        setFilters(initialFilters);
        savedScrollYRef.current = null;
      }
      setRoute((prev) => {
        if (prev.kind === 'home' && next.kind !== 'home' && savedScrollYRef.current === null) {
          savedScrollYRef.current = window.scrollY;
        }
        return next;
      });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Restore saved Gallery scroll position when returning from Stage
  useLayoutEffect(() => {
    const prevKind = prevRouteKindRef.current;
    prevRouteKindRef.current = route.kind;

    if (route.kind === 'home') {
      document.title = studio ? 'PlayBench · Studio' : 'PlayBench';
      if (prevKind !== 'home' && savedScrollYRef.current !== null) {
        const y = savedScrollYRef.current;
        savedScrollYRef.current = null;
        window.scrollTo({ top: y, behavior: 'auto' });
      }
    }
  }, [route.kind, studio]);

  const sortedWorks = useMemo(() => {
    return [...MANIFEST.works].sort((a, b) =>
      String(b.addedAt || '').localeCompare(String(a.addedAt || ''))
    );
  }, []);

  const exhibits = studio ? studioWorks : sortedWorks;
  const rows = useMemo(() => galleryRows(exhibits, filters), [exhibits, filters]);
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
    const next = !resetFilters && studio ? '#/studio' : '#/';
    if (window.location.hash !== next) window.location.hash = next;
    setRoute(parseRouteFromHash(next));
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
        works={exhibits}
        studio={studio}
        studioWorks={studioWorks}
        toggleStudio={() => {
          setFilters(initialFilters);
          savedScrollYRef.current = null;
          window.location.hash = studio ? '#/' : '#/studio';
          window.scrollTo(0, 0);
        }}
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
