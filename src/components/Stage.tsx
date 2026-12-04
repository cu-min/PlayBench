import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Heart, Maximize2, Minimize2, RotateCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Locale, WorkItem } from '../types';
import { buildWorkHash, resolveAssetUrl } from '../utils';

interface StageProps {
  work: WorkItem | null;
  sameTopicWorks: WorkItem[];
  prevWorkId: string | null;
  nextWorkId: string | null;
  liked: boolean;
  likeCount: number;
  onBack: () => void;
  onSwitchWork: (workId: string) => void;
  onToggleLike: (workId: string) => void;
}

export function Stage({
  work,
  sameTopicWorks,
  prevWorkId,
  nextWorkId,
  liked,
  likeCount,
  onBack,
  onSwitchWork,
  onToggleLike,
}: StageProps) {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language.startsWith('zh') ? 'zh' : 'en';

  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fsNoticeTimerRef = useRef<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fsNotice, setFsNotice] = useState(false);

  const canFullscreen =
    typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

  const title = work ? work.title[locale] || work.title.en || work.title.zh : null;

  useEffect(() => {
    setIsLoading(true);
  }, [work?.id]);

  // Sync browser tab title to active exhibit
  useEffect(() => {
    document.title = title ? `${title} · PlayBench` : 'PlayBench';
    return () => {
      document.title = 'PlayBench';
    };
  }, [title]);

  // Keyboard navigation on parent stage (Esc to return, ← → to browse prev/next exhibit)
  // Note: when focus is inside the sandboxed iframe (e.g. 2048 / arcade games), arrow keys go to the game.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (!document.fullscreenElement) {
          e.preventDefault();
          onBack();
        }
      } else if (e.key === 'ArrowLeft' && prevWorkId) {
        e.preventDefault();
        onSwitchWork(prevWorkId);
      } else if (e.key === 'ArrowRight' && nextWorkId) {
        e.preventDefault();
        onSwitchWork(nextWorkId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, onSwitchWork, prevWorkId, nextWorkId]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (fsNoticeTimerRef.current !== null) {
        window.clearTimeout(fsNoticeTimerRef.current);
      }
    };
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (stageRef.current?.requestFullscreen) {
        await stageRef.current.requestFullscreen();
      } else {
        throw new Error('Fullscreen API unavailable');
      }
      setFsNotice(false);
    } catch {
      setFsNotice(true);
      if (fsNoticeTimerRef.current !== null) {
        window.clearTimeout(fsNoticeTimerRef.current);
      }
      fsNoticeTimerRef.current = window.setTimeout(() => setFsNotice(false), 2600);
    }
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    try {
      iframeRef.current?.focus();
      iframeRef.current?.contentWindow?.focus();
    } catch {
      // Cross-origin or sandbox restrictions may block contentWindow.focus
    }
  };

  if (!work || !title) {
    return (
      <main className="flex h-[100dvh] flex-col items-center justify-center px-4 text-center">
        <p className="text-base font-medium text-[var(--ink)]">{t('stage.notFoundTitle')}</p>
        <p className="mt-1.5 text-xs text-[var(--ink-muted)]">{t('stage.notFoundHint')}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--bg)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t('stage.back')}
        </button>
      </main>
    );
  }

  const model = work.model?.trim();
  const author = work.author?.trim();
  const authorUrl = work.authorUrl?.trim();
  const showTopicSwitcher = sameTopicWorks.length > 1;
  const entryUrl = resolveAssetUrl(work.entry);

  return (
    <div
      ref={stageRef}
      className="flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-[var(--bg)]"
    >
      {/* Minimalist stage top control bar */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 sm:h-13 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label={t('stage.back')}
            title={t('stage.back')}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('stage.back')}</span>
          </button>

          <h1
            title={title}
            className="truncate text-sm font-medium tracking-tight text-[var(--ink)]"
          >
            {title}
          </h1>

          {author ? (
            authorUrl ? (
              <a
                href={authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={author}
                className="group/author hidden max-w-[180px] items-center gap-0.5 text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)] md:inline-flex"
              >
                <span className="truncate underline-offset-2 group-hover/author:underline">
                  by {author}
                </span>
                <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60 transition-transform duration-150 group-hover/author:translate-x-[1px] group-hover/author:-translate-y-[1px] group-hover/author:opacity-100" />
              </a>
            ) : (
              <span
                title={author}
                className="hidden max-w-[180px] truncate text-xs text-[var(--ink-muted)] md:inline"
              >
                by {author}
              </span>
            )
          ) : null}

          {model ? (
            <span className="hidden shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink)] sm:inline-flex">
              {model}
            </span>
          ) : null}
        </div>

        {/* Same-topic quick switcher (desktop inline) */}
        {showTopicSwitcher && (
          <nav
            aria-label={t('stage.sameTopic')}
            className="no-scrollbar hidden max-w-[40%] items-center gap-1 overflow-x-auto md:flex"
          >
            <span className="mr-1 shrink-0 text-xs text-[var(--ink-muted)]">
              {t('stage.sameTopic')}
            </span>
            {sameTopicWorks.map((item) => {
              const active = item.id === work.id;
              const label = item.model?.trim() || item.title[locale] || item.id;
              return (
                <a
                  key={item.id}
                  href={buildWorkHash(item.id)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    if (!active) onSwitchWork(item.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  {label}
                </a>
              );
            })}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleLike(work.id)}
            aria-pressed={liked}
            aria-label={liked ? t('gallery.unlike') : t('gallery.like')}
            title={liked ? t('gallery.unlike') : t('gallery.like')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium tabular-nums transition-all duration-150 active:scale-95 cursor-pointer ${
              liked
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-500'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-rose-500/35 hover:text-rose-500'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                liked ? 'scale-110 fill-rose-500 text-rose-500' : ''
              }`}
              strokeWidth={2}
            />
            <span>{likeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setReloadKey((k) => k + 1);
            }}
            aria-label={t('stage.reload')}
            title={t('stage.reload')}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('stage.reload')}</span>
          </button>

          {canFullscreen && (
            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              aria-label={isFullscreen ? t('stage.exitFullscreen') : t('stage.fullscreen')}
              title={isFullscreen ? t('stage.exitFullscreen') : t('stage.fullscreen')}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? t('stage.exitFullscreen') : t('stage.fullscreen')}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Same-topic quick switcher (mobile compact strip) */}
      {showTopicSwitcher && (
        <nav
          aria-label={t('stage.sameTopic')}
          className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 md:hidden"
        >
          <span className="shrink-0 text-xs text-[var(--ink-muted)]">
            {t('stage.sameTopic')}
          </span>
          {sameTopicWorks.map((item) => {
            const active = item.id === work.id;
            const label = item.model?.trim() || item.title[locale] || item.id;
            return (
              <a
                key={item.id}
                href={buildWorkHash(item.id)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  if (!active) onSwitchWork(item.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                }`}
              >
                {label}
              </a>
            );
          })}
        </nav>
      )}

      {/* Sandboxed immersive canvas */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[var(--surface-muted)]">
        {isLoading && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[var(--bg)]/80 backdrop-blur-xs">
            <span className="text-xs tracking-wide text-[var(--ink-muted)]">
              {t('stage.loading')}
            </span>
          </div>
        )}

        {fsNotice && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute right-3 top-3 z-20 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-1.5 text-xs text-[var(--ink)] shadow-sm"
          >
            {t('stage.fullscreenError')}
          </div>
        )}

        {/* Strict sandbox: scripts + pointer lock only (no allow-same-origin, no top-navigation, no popups) */}
        <iframe
          ref={iframeRef}
          key={`${work.id}-${reloadKey}`}
          src={entryUrl}
          title={title}
          sandbox="allow-scripts allow-pointer-lock"
          referrerPolicy="no-referrer"
          onLoad={handleIframeLoad}
          className="block h-full w-full border-0"
        />
      </div>
    </div>
  );
}
