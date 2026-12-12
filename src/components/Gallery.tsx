import { useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal, Columns2, Play, Search, X, Layers, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES, type CategoryId, type Locale, type WorkItem } from '../types';
import { Cover } from './Cover';
import { buildWorkHash } from '../utils';
import { categoryFor, compareEditions, groupWorks, modelCount, topicName, topics } from '../topics';
import { CategoryIcon } from './CategoryIcon';
import { ShareButton } from './ShareButton';
import { priority } from '../curation';
import popularity from '../data/popularity.json';

const opens: Record<string, number> = popularity.opens;
const ranked = Object.values(opens).some((n) => n > 0);

export interface Filters {
  category: CategoryId | 'all';
  model: string;
  query: string;
  sort: 'hot' | 'models' | 'latest' | 'opens';
  compareOnly: boolean;
}
export const initialFilters: Filters = {
  category: 'all',
  model: '',
  query: '',
  sort: 'hot',
  compareOnly: false,
};
export function galleryRows(works: WorkItem[], filters: Filters) {
  const query = filters.query.trim().toLowerCase();
  return [...groupWorks(works)]
    .flatMap(([key, items]) => {
      const cat = categoryFor(items[0]);
      if (filters.category !== 'all' && filters.category !== cat) return [];
      const count = modelCount(items);
      if (filters.compareOnly && count < 2) return [];
      const editions = [...items].sort(compareEditions);
      const matches = editions.filter(
        (w) =>
          (!filters.model || w.model === filters.model) &&
          (!query ||
            [
              w.title.zh,
              w.title.en,
              topicName(w, 'zh'),
              topicName(w, 'en'),
              w.topic === 'pelican-bicycle' ? '骑车 单车 鹈鹕骑自行车 pelican bicycle' : undefined,
              w.topic?.startsWith('spinning-')
                ? '物理 重力 碰撞 弹球 旋转 小球 bouncing ball physics'
                : undefined,
              w.model,
              w.vendor,
              w.author,
              w.id,
            ]
              .join(' ')
              .toLowerCase()
              .includes(query))
      );
      if (!matches.length) return [];
      const hero = matches.find((w) => w.id === topics[key]?.pick) || matches[0];
      const latest = items.reduce((s, w) => (s > w.addedAt ? s : w.addedAt), '');
      const listed = [...new Set([hero.model, ...editions.map((w) => w.model)].filter(Boolean))];
      const heat = items.reduce((sum, w) => sum + (opens[w.id] || 0), 0);
      return [{ key, hero, cat, count, listed, latest, items, heat }];
    })
    .sort((a, b) => {
      if (filters.sort === 'models' && b.count !== a.count) return b.count - a.count;
      if (filters.sort === 'latest' && b.latest !== a.latest) return b.latest.localeCompare(a.latest);
      if (filters.sort === 'opens' && b.heat !== a.heat) return b.heat - a.heat;
      return (
        priority(a.key) - priority(b.key) ||
        Number(!!b.hero.featured) - Number(!!a.hero.featured) ||
        b.count - a.count ||
        b.latest.localeCompare(a.latest)
      );
    });
}

interface Props {
  works: WorkItem[];
  studio: boolean;
  studioWorks: WorkItem[];
  toggleStudio: () => void;
  rows: ReturnType<typeof galleryRows>;
  filters: Filters;
  change: (value: Filters) => void;
  onOpenWork: (id: string) => void;
}

export function Gallery({
  works,
  studio,
  studioWorks,
  toggleStudio,
  rows,
  filters: f,
  change,
  onOpenWork,
}: Props) {
  const { t, i18n } = useTranslation();
  const l: Locale = i18n.language.startsWith('zh') ? 'zh' : 'en';
  const zh = l === 'zh';
  const update = (delta: Partial<Filters>) => change({ ...f, ...delta });
  const groups = useMemo(() => [...groupWorks(works).values()], [works]);
  const models = useMemo(
    () =>
      [
        ...new Set(
          works
            .filter((w) => f.category === 'all' || categoryFor(w) === f.category)
            .map((w) => w.model)
            .filter((m): m is string => !!m)
        ),
      ].sort(new Intl.Collator('en', { numeric: true }).compare),
    [works, f.category]
  );
  const featured = studioWorks.find((w) => w.id === 'tinyworld');
  const switchText = studio ? (zh ? '全部作品' : 'All exhibits') : zh ? '本站精选' : 'Studio';
  const pairs = groups.filter((g) => modelCount(g) > 1).length;
  const gallery = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const active = Number(!!f.model) + Number(f.compareOnly) + Number(f.sort !== 'hot');
  const dismiss = () => {
    setExpanded(false);
    trigger.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!expanded) return;
    const outside = (e: Event) => {
      if (!panel.current?.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [expanded]);
  useEffect(() => {
    const images = gallery.current?.querySelectorAll<HTMLImageElement>('img[data-cover]:not([src])');
    if (!images?.length) return;
    const show = (img: HTMLImageElement) => {
      if (img.dataset.cover) img.src = img.dataset.cover;
    };
    if (!('IntersectionObserver' in window)) {
      images.forEach(show);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          show(entry.target as HTMLImageElement);
          observer.unobserve(entry.target);
        }
    });
    images.forEach((img) => observer.observe(img));
    return () => observer.disconnect();
  }, [rows]);
  const sortLabel = zh ? '排序' : 'Order';
  const modelLabel = t('gallery.modelFilterLabel');
  const title = zh ? '搜索作品或模型' : 'Search exhibits or models';
  const ranking =
    f.sort === 'opens' && ranked
      ? (zh ? '按题组累计打开次数' : 'Total exhibit opens') + ' · ' + popularity.asOf
      : zh
        ? '经典热门按公开评测题单和社区常见程度整理'
        : 'Classics are curated from public benchmarks and recurring community prompts';
  return (
    <main ref={gallery} className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="pb-intro">
        <div>
          <h1>
            {studio ? (
              zh ? (
                '本站精选'
              ) : (
                'PlayBench Studio'
              )
            ) : zh ? (
              <>
                同一道题，<em>换个模型玩。</em>
              </>
            ) : (
              <>
                One challenge, <em>many models.</em>
              </>
            )}
          </h1>
          <p>
            {studio ? (
              zh ? (
                '共 ' + works.length + ' 件原创作品'
              ) : (
                works.length + ' original works'
              )
            ) : zh ? (
              <>
                共 <b>{works.length}</b> 件作品，<b>{pairs}</b> 组多模型对比，覆盖{' '}
                <b>{modelCount(works)}</b> 个模型
              </>
            ) : (
              <>
                {works.length} exhibits · {pairs} comparisons · {modelCount(works)} models
              </>
            )}
          </p>
        </div>
        <a
          className="pb-pick"
          href={studio ? '#/' : '#/studio'}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            toggleStudio();
          }}
        >
          {!studio && featured && <Cover work={featured} deferred />}
          {studio ? <ArrowLeft size={16} /> : <Layers size={16} />}
          <span>
            {switchText}
            {!studio && (
              <small>
                {studioWorks.length} {zh ? '件作品' : 'works'}
              </small>
            )}
          </span>
        </a>
      </div>
      <div className="pb-controls">
        <nav className="pb-category no-scrollbar" aria-label={zh ? '分类' : 'Categories'}>
          {(['all', ...CATEGORIES] as const)
            .filter((cat) => !studio || cat === 'all' || groups.some((g) => categoryFor(g[0]) === cat))
            .map((cat) => {
              const active = f.category === cat;
              return (
                <button
                  key={cat}
                  aria-pressed={active}
                  onClick={() => update({ category: cat, model: '' })}
                >
                  {cat !== 'all' && <CategoryIcon category={cat} active={active} />}
                  {t('categories.' + cat)}{' '}
                  <span>
                    {cat === 'all'
                      ? groups.length
                      : groups.filter((g) => categoryFor(g[0]) === cat).length}
                  </span>
                </button>
              );
            })}
        </nav>
        <div className="pb-toolbar">
          <label className="pb-search">
            <Search size={16} />
            <input
              aria-label={title}
              value={f.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder={title}
            />
            {f.query && (
              <button
                aria-label={zh ? '清空搜索' : 'Clear search'}
                onClick={() => update({ query: '' })}
              >
                <X size={15} />
              </button>
            )}
          </label>
          <div
            className="pb-options"
            ref={panel}
            onKeyDown={(event) => {
              if (expanded && event.key === 'Escape') {
                event.preventDefault();
                dismiss();
              }
            }}
          >
            <button
              ref={trigger}
              type="button"
              className="pb-filter"
              aria-expanded={expanded}
              aria-controls={expanded ? 'filters' : undefined}
              data-active={active > 0}
              onClick={() => setExpanded(!expanded)}
            >
              <SlidersHorizontal size={15} />
              {zh ? '筛选' : 'Filters'}
              {active > 0 && <b>{active}</b>}
            </button>
            {expanded && (
              <div id="filters" className="pb-filter-panel">
                <label>
                  {modelLabel}
                  <select value={f.model} onChange={(e) => update({ model: e.target.value })}>
                    <option value="">{t('gallery.allModels')}</option>
                    {models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {sortLabel}
                  <select
                    value={f.sort}
                    onChange={(e) => update({ sort: e.target.value as Filters['sort'] })}
                  >
                    <option value="hot">{zh ? '经典热门' : 'Classics'}</option>
                    {ranked && <option value="opens">{zh ? '本站热度' : 'Site opens'}</option>}
                    <option value="models">{zh ? '模型最多' : 'Most models'}</option>
                    <option value="latest">{zh ? '最近上新' : 'Newest'}</option>
                  </select>
                </label>
                {!studio && (
                  <label>
                    <input
                      type="checkbox"
                      checked={f.compareOnly}
                      onChange={(e) => update({ compareOnly: e.target.checked })}
                    />
                    {zh ? '只看多模型对比' : 'Multiple models only'}
                  </label>
                )}
                <div>
                  <button
                    type="button"
                    disabled={!active}
                    onClick={() => update({ model: '', sort: 'hot', compareOnly: false })}
                  >
                    {zh ? '重置' : 'Reset'}
                  </button>
                  <button type="button" onClick={dismiss}>
                    {zh ? '完成' : 'Done'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {rows.length > 0 ? (
        <section
          aria-label="Exhibits"
          className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {rows.map(({ key, hero, cat, count, listed, items }, i) => {
            const name = studio ? hero.title[l] : topicName(hero, l);
            const isGroup = items.length > 1;
            const versions = new Set(items.map((w) => w.variant || 'standard')).size;
            return (
              <article
                key={key}
                className="apple-card pb-card gallery-card-enter"
                style={{ animationDelay: Math.min(i * 18, 108) + 'ms' }}
              >
                <a
                  href={buildWorkHash(hero.id)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onOpenWork(hero.id);
                  }}
                >
                  <div className="pb-poster">
                    <Cover key={hero.cover} work={hero} deferred={i > 0} priority={i === 0} />
                    {!studio && f.sort === 'hot' && i < 3 && !f.query && !f.model && (
                      <b className="pb-rank" aria-label={(zh ? '推荐顺序 ' : 'Recommended ') + (i + 1)}>
                        {i + 1}
                      </b>
                    )}
                    {isGroup && (
                      <span>
                        <Columns2 size={13} />
                        {count > 1
                          ? zh
                            ? count + ' 个模型'
                            : count + ' models'
                          : zh
                            ? '作品对照'
                            : 'Compare'}
                      </span>
                    )}
                    <i>
                      <Play fill="currentColor" size={16} />
                    </i>
                  </div>
                  <div className="pb-card-title">
                    <CategoryIcon category={cat} />
                    <h2 title={name}>{name}</h2>
                  </div>
                </a>
                <div className="pb-card-footer">
                  <div className="pb-credit">
                    {isGroup ? (
                      <span>
                        {versions > 1 && !f.model && !f.query ? (
                          zh ? (
                            items.length + ' 件作品 · ' + versions + ' 个分组'
                          ) : (
                            items.length + ' exhibits · ' + versions + ' groups'
                          )
                        ) : (
                          <>
                            {listed.length
                              ? listed.slice(0, 2).join(' · ')
                              : zh
                                ? items.length + ' 件作品'
                                : items.length + ' exhibits'}
                            {count > 2 ? '  +' + (count - 2) : ''}
                          </>
                        )}
                      </span>
                    ) : hero.model ? (
                      <span>{hero.model}</span>
                    ) : hero.authorUrl ? (
                      <a href={hero.authorUrl} rel="noopener noreferrer" target="_blank">
                        by {hero.author}
                      </a>
                    ) : (
                      <span>{hero.author}</span>
                    )}
                  </div>
                  <ShareButton work={hero} compact />
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="py-20 text-center">
          <h2>{t('gallery.emptyTitle')}</h2>
          <button className="pb-filter mx-auto mt-5" onClick={() => change(initialFilters)}>
            {t('gallery.resetFilters')}
          </button>
        </div>
      )}
      <footer className="mt-8 text-center text-xs leading-6 text-[var(--ink-muted)]">
        <p>
          {zh ? '分类按题目与单件作品计数' : 'Categories count topics and standalone works'} · {ranking}
        </p>
        <p>
          {zh ? '部分题目与作品改编自 ' : 'Selected works adapted from '}
          <a
            className="underline"
            href="https://bench.nagi.fun/"
            target="_blank"
            rel="noopener noreferrer"
          >
            NAGI BENCH
          </a>{' '}
          ·{' '}
          <a
            className="underline"
            href="https://github.com/nagi-studio/nagi-bench"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>{' '}
          ·{' '}
          <a
            className="underline"
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
          >
            CC BY 4.0
          </a>
        </p>
      </footer>
    </main>
  );
}
