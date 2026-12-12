import { useMemo } from 'react';
import { ArrowUpRight, ArrowUpDown, ChevronDown, Columns2, Flame, Play, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES, type CategoryId, type Locale, type WorkItem } from '../types';
import { buildWorkHash, resolveAssetUrl } from '../utils';
import { categoryFor, compareEditions, groupWorks, modelCount, topicName, topics } from '../topics';
import { CategoryIcon } from './CategoryIcon';
import popularity from '../data/popularity.json';

const opens: Record<string, number> = popularity.opens;
const ranked = Object.values(opens).some((n) => n > 0);

export interface Filters {
  category: CategoryId | 'all';
  model: string;
  query: string;
  sort: 'hot' | 'models' | 'latest';
  compareOnly: boolean;
}
export const initialFilters: Filters = {
  category: 'all',
  model: '',
  query: '',
  sort: 'hot',
  compareOnly: false,
};
const order = Object.keys(topics);
const rank = (key: string) => (order.includes(key) ? order.indexOf(key) : order.length);

export function galleryRows(works: WorkItem[], filters: Filters) {
  const query = filters.query.trim().toLowerCase();
  return [...groupWorks(works)]
    .flatMap(([key, items]) => {
      const cat = categoryFor(items[0]);
      if (filters.category !== 'all' && filters.category !== cat) return [];
      const count = modelCount(items);
      if (filters.compareOnly && count < 2) return [];
      const matches = items.filter(
        (w) =>
          (!filters.model || w.model === filters.model) &&
          (!query ||
            [
              w.title.zh,
              w.title.en,
              topicName(w, 'zh'),
              topicName(w, 'en'),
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
      matches.sort(compareEditions);
      const hero = matches.find((w) => w.id === topics[key]?.pick) || matches[0];
      const latest = items.reduce((s, w) => (s > w.addedAt ? s : w.addedAt), '');
      const listed = [
        ...new Set(
          [hero.model, ...[...items].sort(compareEditions).map((w) => w.model)].filter(Boolean)
        ),
      ];
      const heat = items.reduce((sum, w) => sum + (opens[w.id] || 0), 0);
      return [{ key, hero, cat, count, listed, latest, items, heat }];
    })
    .sort((a, b) => {
      if (filters.sort === 'models' && b.count !== a.count) return b.count - a.count;
      if (filters.sort === 'latest' && b.latest !== a.latest) return b.latest.localeCompare(a.latest);
      if (filters.sort === 'hot' && b.heat !== a.heat) return b.heat - a.heat;
      return (
        rank(a.key) - rank(b.key) ||
        Number(!!b.hero.featured) - Number(!!a.hero.featured) ||
        b.count - a.count ||
        b.latest.localeCompare(a.latest)
      );
    });
}

interface Props {
  works: WorkItem[];
  rows: ReturnType<typeof galleryRows>;
  filters: Filters;
  change: (value: Filters) => void;
  onOpenWork: (id: string) => void;
}

export function Gallery({ works, rows, filters: f, change, onOpenWork }: Props) {
  const { t, i18n } = useTranslation();
  const l: Locale = i18n.language.startsWith('zh') ? 'zh' : 'en';
  const zh = l === 'zh';
  const update = (delta: Partial<Filters>) => change({ ...f, ...delta });
  const groups = useMemo(() => [...groupWorks(works).values()], [works]);
  const models = [
    ...new Set(
      works
        .filter((w) => f.category === 'all' || categoryFor(w) === f.category)
        .map((w) => w.model)
        .filter((m): m is string => !!m)
    ),
  ].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const featured = works.find((w) => w.featured);
  const pairs = groups.filter((g) => modelCount(g) > 1).length;
  const sortLabel = zh ? '排序' : 'Order';
  const modelLabel = t('gallery.modelFilterLabel');
  const title = zh ? '搜索题目、作品或模型' : 'Search topics, exhibits or models';
  const ranking = ranked
    ? (zh ? '按题目下所有版本的打开次数汇总' : 'Ranked by total opens across versions') +
      ' · ' +
      popularity.asOf
    : zh
      ? '暂无访问统计，热门按编辑推荐排序'
      : 'Popular picks are curated until usage data is available';
  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="pb-intro">
        <div>
          <h1>{zh ? '同一道题，换个模型玩。' : 'One challenge, many models.'}</h1>
          <p>
            {zh ? (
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
        {featured && (
          <button className="pb-pick" onClick={() => onOpenWork(featured.id)}>
            <img src={resolveAssetUrl(featured.cover)} alt="" />
            <span>
              <small>{zh ? '精选试玩' : 'Spotlight'}</small>
              {featured.title[l]}
            </span>
            <Play size={16} fill="currentColor" />
          </button>
        )}
      </div>
      <nav className="pb-category no-scrollbar" aria-label={zh ? '分类' : 'Categories'}>
        {(['all', ...CATEGORIES] as const).map((cat) => {
          const active = f.category === cat;
          return (
            <button key={cat} aria-pressed={active} onClick={() => update({ category: cat, model: '' })}>
              {cat !== 'all' && <CategoryIcon category={cat} active={active} />}
              {t('categories.' + cat)}{' '}
              <span>
                {cat === 'all' ? groups.length : groups.filter((g) => categoryFor(g[0]) === cat).length}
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
            <button aria-label={zh ? '清空搜索' : 'Clear search'} onClick={() => update({ query: '' })}>
              <X size={15} />
            </button>
          )}
        </label>
        <label className="pb-select">
          <select
            aria-label={modelLabel}
            value={f.model}
            onChange={(e) => update({ model: e.target.value })}
          >
            <option value="">{t('gallery.allModels')}</option>
            {models.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
        <button
          className="pb-filter"
          aria-pressed={f.compareOnly}
          onClick={() => update({ compareOnly: !f.compareOnly })}
        >
          <Columns2 size={15} />
          {zh ? '只看同题' : 'Compare only'}
        </button>
        <label className="pb-select sort" title={ranking}>
          {f.sort === 'hot' ? <Flame size={15} color="#ef7435" /> : <ArrowUpDown size={14} />}
          <select
            aria-label={sortLabel}
            value={f.sort}
            onChange={(e) => update({ sort: e.target.value as Filters['sort'] })}
          >
            <option value="hot">{zh ? '热门推荐' : 'Popular picks'}</option>
            <option value="models">{zh ? '模型最多' : 'Most models'}</option>
            <option value="latest">{zh ? '最近上新' : 'Newest'}</option>
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      {rows.length > 0 ? (
        <section
          aria-label="Exhibits"
          className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {rows.map(({ key, hero, cat, count, listed, items }, i) => {
            const name = topicName(hero, l);
            const isGroup = items.length > 1;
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
                    <img loading="lazy" decoding="async" src={resolveAssetUrl(hero.cover)} alt={name} />
                    {isGroup && (
                      <span>
                        <Columns2 size={13} />
                        {count > 1
                          ? zh
                            ? count + ' 个模型'
                            : count + ' models'
                          : zh
                            ? '同题作品'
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
                    <ArrowUpRight size={16} />
                  </div>
                </a>
                <div className="pb-credit">
                  {isGroup ? (
                    <span>
                      {listed.slice(0, 2).join('  ·  ')}
                      {count > 2 ? '  +' + (count - 2) : ''}
                    </span>
                  ) : hero.model ? (
                    <span>{hero.model}</span>
                  ) : hero.authorUrl ? (
                    <a href={hero.authorUrl} rel="noopener noreferrer" target="_blank">
                      by {hero.author} ↗
                    </a>
                  ) : (
                    <span>{hero.author}</span>
                  )}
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
