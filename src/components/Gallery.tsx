import { useRef, useState } from 'react';
import { ArrowUpRight, Heart, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  CATEGORIES,
  type CategoryId,
  type Locale,
  type WorkItem,
} from '../types';
import { buildWorkHash, resolveAssetUrl } from '../utils';
import { CategoryIcon } from './CategoryIcon';

interface GalleryProps {
  works: WorkItem[];
  totalWorks: WorkItem[];
  allModels: string[];
  likedIds: Set<string>;
  selectedCategory: CategoryId | 'all';
  selectedModel: string;
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onSelectModel: (model: string) => void;
  onOpenWork: (workId: string) => void;
  onToggleLike: (workId: string) => void;
  onResetFilters: () => void;
}

function FeaturedSpotlight({
  work,
  locale,
  onOpen,
}: {
  work: WorkItem;
  locale: Locale;
  onOpen: (id: string) => void;
}) {
  const { t } = useTranslation();
  const [imgFailed, setImgFailed] = useState(false);
  const title = work.title[locale] || work.title.en || work.title.zh;

  return (
    <section
      aria-label={title}
      className="grid grid-cols-1 items-center gap-7 pb-10 pt-4 lg:grid-cols-12 lg:gap-10 lg:pb-12 lg:pt-7"
    >
      {/* Left minimal editorial copy */}
      <div className="lg:col-span-5">
        <h1 className="text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-[var(--ink)] sm:text-4xl">
          {t('brand.headline')}
        </h1>

        <p className="mt-3 text-sm text-[var(--ink-muted)] sm:whitespace-nowrap">
          {t('brand.tagline')}
        </p>
      </div>

      {/* Right clickable cinema spotlight frame */}
      <div className="lg:col-span-7">
        <a
          href={buildWorkHash(work.id)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onOpen(work.id);
          }}
          className="apple-card group relative block overflow-hidden rounded-[22px] border border-[var(--border)] bg-[var(--surface)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface-muted)]">
            {!imgFailed ? (
              <img
                src={resolveAssetUrl(work.cover)}
                alt={title}
                fetchPriority="high"
                decoding="async"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center gap-2 text-sm text-[var(--ink-muted)]">
                <CategoryIcon category={work.category} className="h-4 w-4" />
                <span>{title}</span>
              </div>
            )}

            {/* Clean frosted cinema caption overlay: title + Play only */}
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/48 px-4 py-2.5 text-white backdrop-blur-md">
              <span className="truncate text-sm font-semibold tracking-tight">{title}</span>
              <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-xs font-semibold text-neutral-900 transition-transform duration-200 group-hover:scale-105">
                <Play className="h-3 w-3 fill-current" />
                {t('brand.playBadge')}
              </span>
            </div>
          </div>
        </a>
      </div>
    </section>
  );
}

function WorkCard({
  work,
  index,
  locale,
  categoryLabel,
  playLabel,
  likeLabel,
  unlikeLabel,
  liked,
  likeCount,
  onOpen,
  onToggleLike,
}: {
  work: WorkItem;
  index: number;
  locale: Locale;
  categoryLabel: string;
  playLabel: string;
  likeLabel: string;
  unlikeLabel: string;
  liked: boolean;
  likeCount: number;
  onOpen: (id: string) => void;
  onToggleLike: (id: string) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const title = work.title[locale] || work.title.en || work.title.zh;
  const model = work.model?.trim();
  const author = work.author?.trim();
  const authorUrl = work.authorUrl?.trim();

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}
      className="apple-card gallery-card-enter group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
    >
      <a
        href={buildWorkHash(work.id)}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          onOpen(work.id);
        }}
        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface-muted)]">
          {!imgFailed ? (
            <img
              src={resolveAssetUrl(work.cover)}
              alt={title}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center gap-1.5 text-xs tracking-wide text-[var(--ink-muted)]">
              <CategoryIcon category={work.category} className="h-3.5 w-3.5" />
              <span>{title}</span>
            </div>
          )}

          {/* Hover play pill */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/68 px-3 py-1 text-xs font-medium text-white opacity-0 backdrop-blur-md transition-all duration-200 translate-y-1 group-hover:translate-y-0 group-hover:opacity-100"
          >
            <Play className="h-3 w-3 fill-current" />
            {playLabel}
          </span>
        </div>

        {/* Category icon directly before exhibit title */}
        <div className="flex items-center gap-1.5 px-4 pt-3.5">
          <span title={categoryLabel} className="inline-flex shrink-0">
            <CategoryIcon category={work.category} className="h-4 w-4 shrink-0" />
          </span>
          <h2
            title={title}
            className="min-w-0 truncate text-[14px] font-semibold tracking-[-0.015em] text-[var(--ink)]"
          >
            {title}
          </h2>
        </div>
      </a>

      {/* Bottom meta rail: author link (left) + model pill & heart like button (right) */}
      <div className="mt-auto flex min-h-[38px] items-center justify-between gap-2 px-4 pb-3.5 pt-2.5 text-xs text-[var(--ink-muted)]">
        <div className="min-w-0 flex-1">
          {author ? (
            authorUrl ? (
              <a
                href={authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={author}
                className="group/author inline-flex max-w-full items-center gap-0.5 text-xs text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)] active:scale-[0.97]"
              >
                <span className="truncate underline-offset-2 group-hover/author:underline">
                  by {author}
                </span>
                <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60 transition-transform duration-150 group-hover/author:translate-x-[1px] group-hover/author:-translate-y-[1px] group-hover/author:opacity-100" />
              </a>
            ) : (
              <span title={author} className="block truncate text-xs text-[var(--ink-muted)]">
                by {author}
              </span>
            )
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {model ? (
            <span className="shrink-0 rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink)]">
              {model}
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => onToggleLike(work.id)}
            aria-pressed={liked}
            aria-label={liked ? unlikeLabel : likeLabel}
            title={liked ? unlikeLabel : likeLabel}
            className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full border px-2 text-xs font-medium tabular-nums transition-all duration-150 active:scale-90 cursor-pointer ${
              liked
                ? 'border-rose-500/35 bg-rose-500/10 text-rose-500'
                : 'border-[var(--border)] bg-[var(--bg)]/60 text-[var(--ink-muted)] hover:border-rose-500/35 hover:text-rose-500'
            }`}
          >
            <Heart
              className={`h-3 w-3 transition-transform duration-200 ${
                liked ? 'scale-110 fill-rose-500 text-rose-500' : ''
              }`}
              strokeWidth={2}
            />
            <span>{likeCount}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function Gallery({
  works,
  totalWorks,
  allModels,
  likedIds,
  selectedCategory,
  selectedModel,
  onSelectCategory,
  onSelectModel,
  onOpenWork,
  onToggleLike,
  onResetFilters,
}: GalleryProps) {
  const { t, i18n } = useTranslation();
  const locale: Locale = i18n.language.startsWith('zh') ? 'zh' : 'en';
  const filterAnchorRef = useRef<HTMLDivElement>(null);

  const hasActiveFilter = selectedCategory !== 'all' || selectedModel !== 'all';
  const featuredWork = totalWorks.find((w) => w.featured) ?? totalWorks[0] ?? null;

  // Avoid duplicating the featured spotlight exhibit in the unfiltered default grid
  const gridWorks =
    !hasActiveFilter && featuredWork
      ? works.filter((w) => w.id !== featuredWork.id)
      : works;

  const categoryCounts: Record<string, number> = { all: totalWorks.length };
  for (const w of totalWorks) {
    categoryCounts[w.category] = (categoryCounts[w.category] || 0) + 1;
  }

  // Track which models actually have results in the active category
  const availableModelsInCategory = new Set<string>();
  for (const w of totalWorks) {
    if (selectedCategory !== 'all' && w.category !== selectedCategory) continue;
    const m = w.model?.trim();
    if (m) availableModelsInCategory.add(m);
  }

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const scrollToFilters = () => {
    filterAnchorRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const handleCategoryClick = (cat: CategoryId | 'all') => {
    onSelectCategory(cat);
    if (cat === 'all') {
      scrollToTop();
      return;
    }

    // If active model has 0 exhibits in the newly picked category, auto-reset model to avoid empty dead-ends
    if (selectedModel !== 'all') {
      const hasMatch = totalWorks.some(
        (w) => w.category === cat && w.model?.trim() === selectedModel
      );
      if (!hasMatch) onSelectModel('all');
    }
    scrollToFilters();
  };

  const handleModelClick = (model: string) => {
    onSelectModel(model);
    if (model !== 'all') {
      scrollToFilters();
    } else if (selectedCategory === 'all') {
      scrollToTop();
    }
  };

  // Hide the model filter row while fewer than 3 distinct models exist
  const showModelFilter = allModels.length >= 3;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 lg:px-8">
      {/* Keep Hero Spotlight mounted so category switching smoothly scrolls down instead of jarring jumps */}
      {featuredWork && (
        <FeaturedSpotlight
          work={featuredWork}
          locale={locale}
          onOpen={onOpenWork}
        />
      )}

      {/* Filter Bar (scroll target when picking a specific category or model) */}
      <div
        ref={filterAnchorRef}
        className="scroll-mt-16 border-t border-[var(--border)] pt-6"
      >
        <nav aria-label="Categories" className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleCategoryClick('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs'
                : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
            }`}
          >
            {t('categories.all')}
            <span className="ml-1.5 tabular-nums opacity-65">{categoryCounts.all}</span>
          </button>

          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            const count = categoryCounts[cat] || 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                aria-pressed={active}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs'
                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                <CategoryIcon category={cat} active={active} className="h-3.5 w-3.5 shrink-0" />
                <span>{t(`categories.${cat}`)}</span>
                {count > 0 && <span className="tabular-nums opacity-60">{count}</span>}
              </button>
            );
          })}
        </nav>

        {/* Optional model filter (shown once >= 3 models exist; disables empty models in active category) */}
        {showModelFilter && (
          <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="mr-1 shrink-0 text-xs font-medium text-[var(--ink-muted)]">
              {t('gallery.modelFilterLabel')}
            </span>
            <button
              type="button"
              onClick={() => handleModelClick('all')}
              aria-pressed={selectedModel === 'all'}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selectedModel === 'all'
                  ? 'bg-[var(--surface)] text-[var(--ink)] ring-1 ring-[var(--border-strong)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'
              }`}
            >
              {t('gallery.allModels')}
            </button>
            {allModels.map((model) => {
              const active = selectedModel === model;
              const disabled =
                selectedCategory !== 'all' && !availableModelsInCategory.has(model);
              return (
                <button
                  key={model}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleModelClick(model)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    disabled
                      ? 'opacity-40 cursor-not-allowed text-[var(--ink-muted)]'
                      : active
                        ? 'bg-[var(--surface)] text-[var(--ink)] ring-1 ring-[var(--border-strong)] cursor-pointer'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] cursor-pointer'
                  }`}
                >
                  {model}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Gallery Grid (min-height keeps smooth scroll comfortable even when a category has 1 exhibit) */}
      <div className="min-h-[420px]">
        {gridWorks.length > 0 ? (
          <section
            aria-label="Exhibits"
            className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {gridWorks.map((work, index) => {
              const liked = likedIds.has(work.id);
              const likeCount = (work.likes ?? 0) + (liked ? 1 : 0);
              return (
                <WorkCard
                  key={`${selectedCategory}-${selectedModel}-${work.id}`}
                  work={work}
                  index={index}
                  locale={locale}
                  categoryLabel={t(`categories.${work.category}`)}
                  playLabel={t('brand.playBadge')}
                  likeLabel={t('gallery.like')}
                  unlikeLabel={t('gallery.unlike')}
                  liked={liked}
                  likeCount={likeCount}
                  onOpen={onOpenWork}
                  onToggleLike={onToggleLike}
                />
              );
            })}
          </section>
        ) : (
          <div className="mt-20 flex flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-[var(--ink)]">{t('gallery.emptyTitle')}</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{t('gallery.emptyHint')}</p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  onResetFilters();
                  scrollToTop();
                }}
                className="mt-4 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                {t('gallery.resetFilters')}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
