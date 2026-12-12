import type { ThemeMode } from './types';

export const THEME_STORAGE_KEY = 'playbench.theme';
export const LANG_STORAGE_KEY = 'playbench.lang';

export type AppRoute =
  | { kind: 'home'; studio?: boolean }
  | { kind: 'work'; id: string; second?: string }
  | { kind: 'not-found' };

/** A share link preserves the entry and optionally the comparison partner. */
export function parseRouteFromHash(hash: string): AppRoute {
  if (!hash || hash === '#' || hash === '#/') return { kind: 'home' };
  if (hash === '#/studio') return { kind: 'home', studio: true };
  const match = hash.match(/^#\/work\/([^/?#]+)\/?(?:\?vs=([^/?#&]+))?$/);
  if (!match) return { kind: 'not-found' };
  try {
    const ids = match
      .slice(1)
      .filter(Boolean)
      .map((x) => decodeURIComponent(x).trim());
    if (ids.some((x) => !x || /[\\/?#\x00-\x1f]/.test(x))) return { kind: 'not-found' };
    const [id, second] = ids;
    return second && second !== id ? { kind: 'work', id, second } : { kind: 'work', id };
  } catch {
    return { kind: 'not-found' };
  }
}

export function buildWorkHash(id: string, second?: string): string {
  return (
    '#/work/' +
    encodeURIComponent(id) +
    (second && id !== second ? '?vs=' + encodeURIComponent(second) : '')
  );
}

export function shareUrl(current: string, id: string, second?: string): string {
  const url = new URL('./', current);
  url.hash = buildWorkHash(id, second);
  return url.href;
}

/**
 * Resolve a manifest-relative asset path (e.g. `works/pelican-bicycle/index.html`)
 * safely across root domains, GitHub Pages subpaths, and Nginx folders.
 */
export function resolveAssetUrl(relativePath: string, baseOverride?: string): string {
  if (/^https?:\/\//i.test(relativePath)) return relativePath;
  const clean = relativePath.replace(/^\/+/, '');
  const base = baseOverride ?? import.meta.env?.BASE_URL ?? './';
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
}

export function readStoredTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // Storage may be blocked in restricted contexts
  }
  return 'system';
}

export function resolveEffectiveTheme(mode: ThemeMode): 'light' | 'dark' {
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return mode === 'dark' || (mode === 'system' && prefersDark) ? 'dark' : 'light';
}

export function applyTheme(mode: ThemeMode): void {
  const isDark = resolveEffectiveTheme(mode) === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
}
