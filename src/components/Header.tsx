import { Moon, Plus, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { setLocale } from '../i18n';
import type { Locale, ThemeMode } from '../types';
import { resolveEffectiveTheme } from '../utils';

interface HeaderProps {
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onLogoClick: () => void;
  onOpenSubmit: () => void;
}

/** Geometric P-Prism brand mark (Icon 3), auto-adapting to Light & Dark surfaces */
function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--ink)] text-[var(--bg)] shadow-xs transition-transform duration-200 group-hover:scale-105"
    >
      <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
        <rect x="6.5" y="5" width="5" height="22" rx="2.5" fill="currentColor" />
        <path
          d="M14.2 6.4L25.8 13.1C26.9 13.7 26.9 15.3 25.8 15.9L14.2 22.6V6.4Z"
          fill="currentColor"
        />
        <circle cx="17.2" cy="14.5" r="2.3" fill="var(--accent)" />
      </svg>
    </span>
  );
}

export function Header({
  theme,
  onThemeChange,
  onLogoClick,
  onOpenSubmit,
}: HeaderProps) {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language.startsWith('zh') ? 'zh' : 'en';
  const nextLocale: Locale = locale === 'zh' ? 'en' : 'zh';
  const isDark = resolveEffectiveTheme(theme) === 'dark';
  const themeLabel = isDark ? t('nav.themeLight') : t('nav.themeDark');

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onLogoClick();
          }}
          className="group flex items-center gap-2.5 rounded-lg text-[var(--ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <BrandMark />
          <span className="text-[15px] font-semibold tracking-[-0.02em]">PlayBench</span>
        </a>

        <div className="flex shrink-0 items-center gap-2">
          {/* Fixed-width language toggle (zero shift between EN and 中) */}
          <button
            type="button"
            onClick={() => setLocale(nextLocale)}
            aria-label={t('nav.languageToggle')}
            title={t('nav.languageToggle')}
            className="inline-flex h-8 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] transition-all hover:border-[var(--border-strong)] active:scale-95 cursor-pointer"
          >
            {locale === 'zh' ? 'EN' : '中'}
          </button>

          {/* Single-button Light / Dark theme toggle */}
          <button
            type="button"
            onClick={() => onThemeChange(isDark ? 'light' : 'dark')}
            aria-pressed={isDark}
            aria-label={themeLabel}
            title={themeLabel}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] transition-all hover:border-[var(--border-strong)] active:scale-95 cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>

          {/* Fixed-width anchored submit button (prevents right-rail shift on locale toggle) */}
          <button
            type="button"
            onClick={onOpenSubmit}
            className="inline-flex h-8 w-[96px] shrink-0 items-center justify-center gap-1 rounded-full bg-[var(--ink)] text-xs font-medium text-[var(--bg)] shadow-xs transition-all hover:opacity-90 active:scale-[0.97] cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
            <span>{t('nav.submit')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
