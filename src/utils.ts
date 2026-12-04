import type { ThemeMode } from './types';

export const THEME_STORAGE_KEY = 'playbench.theme';
export const LANG_STORAGE_KEY = 'playbench.lang';
export const LIKES_STORAGE_KEY = 'playbench.likes';

export type AppRoute =
  | { kind: 'home' }
  | { kind: 'work'; id: string }
  | { kind: 'not-found' };

/**
 * Strictly parse hash routes:
 * - "", "#", "#/" -> home
 * - "#/work/<single-segment>" -> work
 * - everything else (empty id, extra segments, malformed percent-encoding) -> not-found
 */
export function parseRouteFromHash(hash: string): AppRoute {
  if (!hash || hash === '#' || hash === '#/') {
    return { kind: 'home' };
  }
  const match = hash.match(/^#\/work\/([^/?#]+)\/?$/);
  if (!match) {
    return { kind: 'not-found' };
  }
  try {
    const id = decodeURIComponent(match[1]).trim();
    return id ? { kind: 'work', id } : { kind: 'not-found' };
  } catch {
    return { kind: 'not-found' };
  }
}

export function buildWorkHash(workId: string): string {
  return `#/work/${encodeURIComponent(workId)}`;
}

/**
 * Resolve a manifest-relative asset path (e.g. `works/pelican-bicycle/index.html`)
 * safely across root domains, GitHub Pages subpaths, and Nginx folders.
 */
export function resolveAssetUrl(
  relativePath: string,
  baseOverride?: string
): string {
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
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return mode === 'dark' || (mode === 'system' && prefersDark) ? 'dark' : 'light';
}

export function applyTheme(mode: ThemeMode): void {
  const isDark = resolveEffectiveTheme(mode) === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
}

export function readLikedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id): id is string => typeof id === 'string' && id.length > 0));
    }
  } catch {
    // Storage may be blocked or malformed
  }
  return new Set();
}

export function writeLikedIds(ids: Set<string>): void {
  try {
    localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Storage may be blocked in restricted contexts
  }
}
