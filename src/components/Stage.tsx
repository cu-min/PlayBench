import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Columns2,
  PanelTop,
  Maximize2,
  Minimize2,
  RotateCw,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Locale, WorkItem } from '../types';
import { ShareButton } from './ShareButton';
import { resolveAssetUrl } from '../utils';
import { labelFor, topicName, trackName } from '../topics';

interface StageProps {
  work: WorkItem | null;
  sameTopicWorks: WorkItem[];
  prevWorkId: string | null;
  nextWorkId: string | null;
  onBack: () => void;
  secondId?: string;
  onSwitchWork: (workId: string, second?: string) => void;
}

export function Stage({
  work,
  sameTopicWorks,
  secondId,
  prevWorkId,
  nextWorkId,
  onBack,
  onSwitchWork,
}: StageProps) {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language.startsWith('zh') ? 'zh' : 'en';

  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fsNoticeTimerRef = useRef<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const partner = sameTopicWorks.find((w) => w.id === secondId && w.id !== work?.id)?.id;
  const [fsNotice, setFsNotice] = useState(false);

  const canFullscreen = typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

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
          target.tagName === 'SELECT' ||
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
        onSwitchWork(prevWorkId, prevWorkId === partner ? work?.id : partner);
      } else if (e.key === 'ArrowRight' && nextWorkId) {
        e.preventDefault();
        onSwitchWork(nextWorkId, nextWorkId === partner ? work?.id : partner);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, onSwitchWork, prevWorkId, nextWorkId, partner, work?.id]);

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
          <img className="pb-brand-mini hidden sm:inline" src={resolveAssetUrl('favicon.svg')} alt="" />
          {t('stage.back')}
        </button>
      </main>
    );
  }

  const zh = locale === 'zh';
  const editions = [...new Set(sameTopicWorks.map((w) => w.variant || 'standard'))];
  const track = work.variant || 'standard';
  const batch = sameTopicWorks.filter((w) => (w.variant || 'standard') === track);
  const match = sameTopicWorks.find((w) => w.id === secondId);
  const second = match?.id === work.id ? undefined : match;
  const switchMain = (id: string) => {
    if (id === work.id) return;
    onSwitchWork(id, id === second?.id ? work.id : second?.id);
  };
  const togglePair = () => {
    const alternate =
      batch.find((w) => w.id !== work.id) || sameTopicWorks.find((w) => w.id !== work.id);
    onSwitchWork(work.id, second ? undefined : alternate?.id);
    if (!second) {
      setIsLoading(true);
      setReloadKey((v) => v + 1);
    }
  };
  const selector = (current: WorkItem, isSecond = false) => (
    <div className="pb-switch">
      {second && <b>{isSecond ? 'B' : 'A'}</b>}
      <select
        aria-label={isSecond ? (zh ? '右侧模型' : 'Right model') : zh ? '当前模型' : 'Current model'}
        value={current.id}
        onChange={(e) => (isSecond ? onSwitchWork(work.id, e.target.value) : switchMain(e.target.value))}
      >
        {editions.map((edition) => {
          const options = sameTopicWorks.filter((w) => (w.variant || 'standard') === edition);
          return (
            <optgroup key={edition} label={trackName(options[0], locale)}>
              {options.map((w) => (
                <option key={w.id} value={w.id} disabled={isSecond && w.id === work.id}>
                  {labelFor(w, locale)}
                  {editions.length > 1 ? ' · ' + trackName(w, locale) : ''}
                </option>
              ))}
            </optgroup>
          );
        })}
      </select>
      {current.authorUrl && (
        <a
          href={current.authorUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={(zh ? '来源 ' : 'Source ') + current.author}
          title={[current.author, current.harness].filter(Boolean).join(' · ')}
        >
          <span>{current.author}</span>
          <ArrowUpRight size={16} />
        </a>
      )}
    </div>
  );
  const model = work.model?.trim();
  const author = work.author?.trim();
  const authorUrl = work.authorUrl?.trim();
  const showTopicSwitcher = sameTopicWorks.length > 1;
  const different = second && (second.variant || 'standard') !== track;

  return (
    <div
      ref={stageRef}
      className="flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-[var(--bg)]"
    >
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

          <h1 title={title} className="truncate text-sm font-medium tracking-tight text-[var(--ink)]">
            {showTopicSwitcher ? topicName(work, locale) : title}
          </h1>

          {author && !showTopicSwitcher ? (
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

          {model && !showTopicSwitcher ? (
            <span className="hidden shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink)] sm:inline-flex">
              {model}
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <ShareButton id={work.id} second={second?.id} label={title} />
          {showTopicSwitcher && (
            <button className="pb-dual" aria-pressed={!!second} onClick={togglePair}>
              {second ? <PanelTop size={15} /> : <Columns2 size={15} />}
              {second ? (zh ? '单屏' : 'Single') : zh ? '双屏对比' : 'Compare'}
            </button>
          )}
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

      {showTopicSwitcher && (
        <div className="pb-models" data-topic={work.topic}>
          {selector(work)}
          {second ? (
            selector(second, true)
          ) : (
            <>
              <div className="pb-tracks no-scrollbar" aria-label={zh ? '题面版本' : 'Prompt versions'}>
                {editions.length > 1 &&
                  editions.map((edition) => {
                    const tracks = sameTopicWorks.filter((w) => (w.variant || 'standard') === edition);
                    return (
                      <button
                        key={edition}
                        aria-pressed={edition === track}
                        ref={(el) => {
                          if (el && edition === track)
                            el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                        }}
                        onClick={() =>
                          switchMain((tracks.find((w) => w.model === work.model) || tracks[0]).id)
                        }
                      >
                        {trackName(tracks[0], locale)} · {tracks.length}
                      </button>
                    );
                  })}
              </div>
              <div
                className="pb-rail no-scrollbar"
                onWheel={(e) => {
                  const node = e.currentTarget;
                  if (!e.deltaX && node.scrollWidth > node.clientWidth) node.scrollLeft += e.deltaY;
                }}
              >
                {batch.map((item) => (
                  <button
                    key={item.id}
                    aria-pressed={item.id === work.id}
                    ref={(el) => {
                      if (el && item.id === work.id)
                        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                    }}
                    onClick={() => switchMain(item.id)}
                  >
                    {labelFor(item, locale)}
                  </button>
                ))}
              </div>
              {work.topic === 'spinning-heptagon' && (
                <a
                  className="pb-more"
                  href="https://oneshotlm.com/compare/bouncing-balls-heptagon/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {zh ? '更多模型 · 站外' : 'More on OneShotLM'}
                  <ArrowUpRight size={14} />
                </a>
              )}
            </>
          )}
          {different && <small>{zh ? '不同题面 · 仅作观感对照' : 'Different prompt versions'}</small>}
        </div>
      )}

      {/* Sandboxed immersive canvas */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[var(--surface-muted)]">
        {isLoading && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[var(--bg)]/80 backdrop-blur-xs">
            <span className="text-xs tracking-wide text-[var(--ink-muted)]">{t('stage.loading')}</span>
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
        <div className={second ? 'pb-pair' : 'h-full'}>
          {(second ? [work, second] : [work]).map((item, index) => (
            <iframe
              key={index + '-' + item.id + '-' + reloadKey}
              ref={index === 0 ? iframeRef : undefined}
              src={resolveAssetUrl(item.entry)}
              title={labelFor(item, locale) + ' · ' + item.title[locale]}
              sandbox="allow-scripts allow-pointer-lock"
              referrerPolicy="no-referrer"
              onLoad={index === 0 ? handleIframeLoad : undefined}
              className="block h-full w-full min-h-0 min-w-0 border-0"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
