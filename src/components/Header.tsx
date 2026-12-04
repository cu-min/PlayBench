import { Moon, Monitor, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { setLocale } from '../i18n';
import type { Locale, ThemeMode } from '../types';

interface HeaderProps {
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onLogoClick: () => void;
  onOpenSubmit: () => void;
}

const THEME_OPTIONS: { mode: ThemeMode; Icon: typeof Sun; key: string }[] = [
  { mode: 'light', Icon: Sun, key: 'nav.themeLight' },
  { mode: 'dark', Icon: Moon, key: 'nav.themeDark' },
  { mode: 'system', Icon: Monitor, key: 'nav.themeSystem' },
];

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

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Language toggle */}
          <button
            type="button"
            onClick={() => setLocale(nextLocale)}
            aria-label={t('nav.languageToggle')}
            title={t('nav.languageToggle')}
            className="inline-flex h-8 min-w-[2.25rem] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            {locale === 'zh' ? 'EN' : '中'}
          </button>

          {/* 3-state Theme segmented toggle */}
          <div
            role="group"
            aria-label="Theme"
            className="inline-flex h-8 items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5"
          >
            {THEME_OPTIONS.map(({ mode, Icon, key }) => {
              const active = theme === mode;
              const label = t(key);
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onThemeChange(mode)}
                  aria-pressed={active}
                  aria-label={label}
                  title={label}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              );
            })}
          </div>

          {/* Subtle Apple-style submit trigger */}
          <button
            type="button"
            onClick={onOpenSubmit}
            className="inline-flex h-8 items-center rounded-full px-3 text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)] cursor-pointer whitespace-nowrap"
          >
            {t('nav.submit')}
          </button>
        </div>
      </div>
    </header>
  );
}
