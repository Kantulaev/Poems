import { useState, useEffect, type FormEvent } from 'react';
import { Search, X, ChevronLeft, ChevronRight, Bookmark, Check } from 'lucide-react';
import type { DynastyInfo, CollectionSummary, TagInfo, PoemsResponse } from '../types';

interface LibraryPageProps {
  queryParams: URLSearchParams;
  onNavigate: (hash: string) => void;
  bookmarks: string[];
  memorized: string[];
}

export function LibraryPage({ queryParams, onNavigate, bookmarks, memorized }: LibraryPageProps) {
  const initialQ = queryParams.get('q') || '';
  const initialDynasty = queryParams.get('dynasty') || '';
  const initialCollection = queryParams.get('collection') || '';
  const initialTag = queryParams.get('tag') || '';
  const initialAuthor = queryParams.get('author') || '';
  const initialSort = queryParams.get('sort') || 'chronological';
  const initialPage = Number.parseInt(queryParams.get('page') || '1', 10) || 1;

  const [searchInput, setSearchInput] = useState(initialQ);
  const [dynasties, setDynasties] = useState<DynastyInfo[]>([]);
  const [collections, setCollections] = useState<CollectionSummary[]>([]);
  const [tags, setTags] = useState<TagInfo[]>([]);
  const [data, setData] = useState<PoemsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchInput(initialQ);
  }, [initialQ]);

  useEffect(() => {
    Promise.all([
      fetch('/api/overview').then((r) => r.json()),
      fetch('/api/tags').then((r) => r.json()),
    ])
      .then(([overview, tagRes]) => {
        setDynasties(overview.dynasties || []);
        setCollections(overview.collections || []);
        setTags(tagRes.items || []);
      })
      .catch(() => {
        // non-fatal for filter metadata
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (initialQ) params.set('q', initialQ);
    if (initialDynasty) params.set('dynasty', initialDynasty);
    if (initialCollection) params.set('collection', initialCollection);
    if (initialTag) params.set('tag', initialTag);
    if (initialAuthor) params.set('author', initialAuthor);
    if (initialSort) params.set('sort', initialSort);
    params.set('page', String(initialPage));
    params.set('limit', '24');

    fetch(`/api/poems?${params.toString()}`)
      .then((r) => {
        if (!r.ok) throw new Error('诗词列表加载失败');
        return r.json();
      })
      .then((json: PoemsResponse) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '加载失败');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialQ, initialDynasty, initialCollection, initialTag, initialAuthor, initialSort, initialPage]);

  const updateFilter = (patch: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams(queryParams);
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === '') next.delete(k);
      else next.set(k, String(v));
    }
    if (!('page' in patch)) next.delete('page');
    const qs = next.toString();
    onNavigate(qs ? `#/library?${qs}` : '#/library');
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    updateFilter({ q: searchInput.trim() });
  };

  const hasFilters = Boolean(initialQ || initialDynasty || initialCollection || initialTag || initialAuthor);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 pb-24">
      <div className="border-b border-[var(--rule)] pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif-cn text-3xl font-semibold text-[var(--ink)]">
              诗词典藏目录
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              {data ? `共检索到 ${data.total} 篇作品` : '正在加载典藏目录...'}
              {initialAuthor ? ` · 诗人：${initialAuthor}` : ''}
              {initialTag ? ` · 标签：${initialTag}` : ''}
            </p>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => onNavigate('#/library')}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--accent)] hover:underline cursor-pointer whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              清除全部筛选
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <form
            onSubmit={handleSearch}
            className="flex items-stretch border border-[var(--rule-strong)] bg-[var(--surface-elevated)] focus-within:border-[var(--accent)] sm:col-span-2 lg:col-span-5"
          >
            <div className="flex items-center pl-3 text-[var(--ink-muted)]">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="搜索篇名、作者、原句或译文"
              aria-label="搜索诗词"
              className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => {
                  setSearchInput('');
                  updateFilter({ q: '' });
                }}
                className="px-2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              className="shrink-0 bg-[var(--ink)] px-4 text-xs font-medium text-[var(--canvas)] hover:bg-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
            >
              筛选
            </button>
          </form>

          <select
            aria-label="按朝代筛选"
            value={initialDynasty}
            onChange={(e) => updateFilter({ dynasty: e.target.value })}
            className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none lg:col-span-2"
          >
            <option value="">全部朝代</option>
            {dynasties.map((d) => (
              <option key={d.folder} value={d.folder}>
                {d.name} ({d.count})
              </option>
            ))}
          </select>

          <select
            aria-label="按合集筛选"
            value={initialCollection}
            onChange={(e) => updateFilter({ collection: e.target.value })}
            className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none lg:col-span-3"
          >
            <option value="">全部合集</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.availableCount})
              </option>
            ))}
          </select>

          <select
            aria-label="排序方式"
            value={initialSort}
            onChange={(e) => updateFilter({ sort: e.target.value })}
            className="border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3 py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none lg:col-span-2"
          >
            <option value="chronological">按朝代顺序</option>
            <option value="title">按篇名排序</option>
            <option value="author">按诗人排序</option>
            <option value="length">按篇幅短长</option>
          </select>
        </div>

        {/* Tag Strip */}
        {tags.length > 0 && (
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-xs text-[var(--ink-muted)] mr-1">标签</span>
            <select
              aria-label="按主题标签筛选"
              value={initialTag}
              onChange={(e) => updateFilter({ tag: e.target.value })}
              className="border border-[var(--rule)] bg-transparent px-2.5 py-1 text-xs text-[var(--ink-secondary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="">选择主题或学段</option>
              {tags.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name} ({t.count})
                </option>
              ))}
            </select>
            <span className="text-[var(--rule-strong)]" aria-hidden="true">|</span>
            {tags.slice(0, 8).map((t) => {
              const active = initialTag === t.name;
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => updateFilter({ tag: active ? '' : t.name })}
                  className={`shrink-0 text-xs whitespace-nowrap px-2 py-1 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--accent)]'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="py-12 space-y-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 border-b border-[var(--rule)] bg-[var(--surface)]/50 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="py-20 text-center">
          <p className="text-sm text-[var(--accent)]">{error}</p>
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif-cn text-xl text-[var(--ink)]">未找到符合条件的诗词</p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            请尝试更换关键词或清除筛选条件。
          </p>
          <button
            type="button"
            onClick={() => onNavigate('#/library')}
            className="mt-6 rounded-sm border border-[var(--rule-strong)] px-5 py-2 text-sm text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
          >
            查看全部作品
          </button>
        </div>
      ) : (
        <>
          <div className="divide-y divide-[var(--rule)]">
            {data.items.map((poem) => {
              const saved = bookmarks.includes(poem.id);
              const done = memorized.includes(poem.id);
              return (
                <button
                  key={poem.id}
                  type="button"
                  onClick={() => onNavigate(`#/poem/${encodeURIComponent(poem.id)}`)}
                  className="group grid w-full gap-2 py-5 text-left transition-colors hover:bg-[var(--surface)]/60 px-2 -mx-2 md:grid-cols-12 md:items-baseline md:gap-4 cursor-pointer"
                >
                  <div className="flex items-baseline gap-2.5 md:col-span-4 min-w-0">
                    <span className="font-serif-cn text-lg font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors truncate">
                      {poem.title}
                    </span>
                    {saved && <Bookmark className="h-3.5 w-3.5 shrink-0 fill-[var(--accent)] text-[var(--accent)]" aria-label="已收藏" />}
                    {done && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-label="已背诵" />}
                  </div>

                  <div className="text-xs text-[var(--ink-secondary)] md:col-span-2 whitespace-nowrap">
                    {poem.dynasty} · {poem.author}
                  </div>

                  <div className="font-serif-cn text-sm text-[var(--ink-muted)] truncate md:col-span-4">
                    {poem.excerpt}
                  </div>

                  <div className="hidden text-right text-xs text-[var(--ink-muted)] md:block md:col-span-2 whitespace-nowrap truncate">
                    {poem.collections[0] || poem.tags[0] || `${poem.lineCount} 行`}
                  </div>
                </button>
              );
            })}
          </div>

          {data.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-between border-t border-[var(--rule)] pt-6 text-sm">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() => updateFilter({ page: data.page - 1 })}
                className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] px-4 py-2 text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="h-4 w-4" />
                上一页
              </button>

              <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                第 {data.page} / {data.totalPages} 页 · 共 {data.total} 篇
              </span>

              <button
                type="button"
                disabled={data.page >= data.totalPages}
                onClick={() => updateFilter({ page: data.page + 1 })}
                className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] px-4 py-2 text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                下一页
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
