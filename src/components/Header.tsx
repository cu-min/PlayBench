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

function BrandMark() {
  return (
    <span className="pb-brand" title="小奔驰 · PlayBench" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
        <rect width="100" height="100" rx="24" fill="#ff6026" />
        <g fill="#100f12">
          <circle id="bubble" cx="63" cy="12.4" r="7" />
          <g id="flask">
            <path d="M34 23H66C74 23 74 34 66 34H64V39Q64 42 67 47L86 76Q95 93 75 93H25Q5 93 14 76L33 47Q36 42 36 39V34H34C26 34 26 23 34 23Z" />
            <g id="eyes">
              <g fill="#fff3d8">
                <ellipse cx="39" cy="63.5" rx="12" ry="14" transform="rotate(19 39 63.5)" />
                <ellipse cx="62" cy="64" rx="10" ry="12.5" transform="rotate(19 62 64)" />
              </g>
              <g id="pupils">
                <ellipse cx="46.3" cy="62" rx="5.9" ry="7" transform="rotate(18 46.3 62)" />
                <ellipse cx="68" cy="62.5" rx="5.3" ry="6.3" transform="rotate(18 68 62.5)" />
              </g>
            </g>
            <path
              d="M45 80Q49 82 54 78Q58 76 56 81C53.5 87 45 86 43.5 82Q42.5 79 45 80Z"
              fill="#fff3d8"
            />
          </g>
        </g>
      </svg>
    </span>
  );
}

export function Header({ theme, onThemeChange, onLogoClick, onOpenSubmit }: HeaderProps) {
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
          <span className="text-[17px] font-bold tracking-[-0.02em]">PlayBench</span>
        </a>

        <div className="flex shrink-0 items-center gap-2">
          {/* Fixed-width language toggle (zero shift between EN and 中) */}
          <button
            type="button"
            onClick={() => setLocale(nextLocale)}
            aria-label={t('nav.languageToggle')}
            title={t('nav.languageToggle')}
            className="inline-flex h-8 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] active:scale-95 cursor-pointer"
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] active:scale-95 cursor-pointer"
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
            aria-label={t('nav.submit')}
            className="inline-flex h-8 w-8 min-[385px]:w-[96px] shrink-0 items-center justify-center gap-1 rounded-full bg-[var(--ink)] text-xs font-medium text-[var(--bg)] shadow-xs transition-opacity hover:opacity-90 active:scale-[0.97] cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
            <span className="hidden min-[385px]:inline">{t('nav.submit')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
