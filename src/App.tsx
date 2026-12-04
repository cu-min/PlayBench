import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import manifestData from './data/works.json';
import { Gallery } from './components/Gallery';
import { Header } from './components/Header';
import { Stage } from './components/Stage';
import { SubmitModal } from './components/SubmitModal';
import type { CategoryId, ThemeMode, WorksManifest } from './types';
import {
  applyTheme,
  buildWorkHash,
  parseRouteFromHash,
  readLikedIds,
  readStoredTheme,
  THEME_STORAGE_KEY,
  writeLikedIds,
  type AppRoute,
} from './utils';

const MANIFEST = manifestData as WorksManifest;

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromHash(window.location.hash)
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [selectedModel, setSelectedModel] = useState<string>('all');
  const [likedIds, setLikedIds] = useState<Set<string>>(() => readLikedIds());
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
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  // Sync hash route (also capture scroll position if user navigates from home via browser forward/hash)
  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteFromHash(window.location.hash);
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
      document.title = 'PlayBench';
      if (prevKind !== 'home' && savedScrollYRef.current !== null) {
        const y = savedScrollYRef.current;
        savedScrollYRef.current = null;
        window.scrollTo({ top: y, behavior: 'auto' });
      }
    }
  }, [route.kind]);

  const handleToggleLike = (workId: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(workId)) {
        next.delete(workId);
      } else {
        next.add(workId);
      }
      writeLikedIds(next);
      return next;
    });
  };

  // Default sort: likes count descending, tie-breaker newest addedAt first
  const sortedWorks = useMemo(() => {
    return [...MANIFEST.works].sort((a, b) => {
      const aLikes = (a.likes ?? 0) + (likedIds.has(a.id) ? 1 : 0);
      const bLikes = (b.likes ?? 0) + (likedIds.has(b.id) ? 1 : 0);
      if (bLikes !== aLikes) return bLikes - aLikes;
      return String(b.addedAt || '').localeCompare(String(a.addedAt || ''));
    });
  }, [likedIds]);

  // Only extract non-empty models so untagged works never produce placeholder options
  const allModels = useMemo(() => {
    const set = new Set<string>();
    for (const w of sortedWorks) {
      const m = w.model?.trim();
      if (m) set.add(m);
    }
    return Array.from(set);
  }, [sortedWorks]);

  const filteredWorks = useMemo(() => {
    return sortedWorks.filter((w) => {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
      if (selectedModel !== 'all' && w.model?.trim() !== selectedModel) return false;
      return true;
    });
  }, [sortedWorks, selectedCategory, selectedModel]);

  const activeWork = useMemo(() => {
    if (route.kind !== 'work') return null;
    return sortedWorks.find((w) => w.id === route.id) ?? null;
  }, [sortedWorks, route]);

  const sameTopicWorks = useMemo(() => {
    const topic = activeWork?.topic?.trim();
    if (!topic) return [];
    return sortedWorks.filter((w) => w.topic?.trim() === topic);
  }, [sortedWorks, activeWork]);

  // Previous / Next exhibit IDs for ← → keyboard browsing inside Stage
  const { prevWorkId, nextWorkId } = useMemo(() => {
    if (!activeWork) return { prevWorkId: null, nextWorkId: null };
    const browseList = filteredWorks.some((w) => w.id === activeWork.id)
      ? filteredWorks
      : sortedWorks;
    const idx = browseList.findIndex((w) => w.id === activeWork.id);
    if (idx < 0 || browseList.length < 2) return { prevWorkId: null, nextWorkId: null };
    return {
      prevWorkId: browseList[(idx - 1 + browseList.length) % browseList.length].id,
      nextWorkId: browseList[(idx + 1) % browseList.length].id,
    };
  }, [activeWork, filteredWorks, sortedWorks]);

  const navigateHome = (resetFilters = false) => {
    if (resetFilters) {
      savedScrollYRef.current = null;
      setSelectedCategory('all');
      setSelectedModel('all');
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    }
    if (window.location.hash !== '#/' && window.location.hash !== '') {
      window.location.hash = '#/';
    }
    setRoute({ kind: 'home' });
  };

  const navigateWork = (workId: string) => {
    if (route.kind === 'home') {
      savedScrollYRef.current = window.scrollY;
    }
    const nextHash = buildWorkHash(workId);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute({ kind: 'work', id: workId });
  };

  if (route.kind !== 'home') {
    const activeLiked = activeWork ? likedIds.has(activeWork.id) : false;
    const activeLikeCount = activeWork ? (activeWork.likes ?? 0) + (activeLiked ? 1 : 0) : 0;
    return (
      <Stage
        work={activeWork}
        sameTopicWorks={sameTopicWorks}
        prevWorkId={prevWorkId}
        nextWorkId={nextWorkId}
        liked={activeLiked}
        likeCount={activeLikeCount}
        onBack={() => navigateHome(false)}
        onSwitchWork={navigateWork}
        onToggleLike={handleToggleLike}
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
        works={filteredWorks}
        totalWorks={sortedWorks}
        allModels={allModels}
        likedIds={likedIds}
        selectedCategory={selectedCategory}
        selectedModel={selectedModel}
        onSelectCategory={setSelectedCategory}
        onSelectModel={setSelectedModel}
        onOpenWork={navigateWork}
        onToggleLike={handleToggleLike}
        onResetFilters={() => {
          setSelectedCategory('all');
          setSelectedModel('all');
        }}
      />
      <SubmitModal open={submitOpen} onClose={() => setSubmitOpen(false)} />
    </div>
  );
}
export default App;
