import { useState, useEffect } from 'react';
import { ArrowLeft, Search, ArrowRight, Bookmark, Check } from 'lucide-react';
import type { AuthorSummary, AuthorDetail } from '../types';

interface AuthorsPageProps {
  authorName?: string;
  onNavigate: (hash: string) => void;
  bookmarks: string[];
  memorized: string[];
}

export function AuthorsPage({
  authorName,
  onNavigate,
  bookmarks,
  memorized,
}: AuthorsPageProps) {
  const [authors, setAuthors] = useState<AuthorSummary[]>([]);
  const [detail, setDetail] = useState<AuthorDetail | null>(null);
  const [search, setSearch] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    if (authorName) {
      fetch(`/api/authors/${encodeURIComponent(authorName)}`)
        .then((res) => {
          if (!res.ok) throw new Error('未找到该诗人档案');
          return res.json();
        })
        .then((json: AuthorDetail) => {
          if (!cancelled) {
            setDetail(json);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : '加载失败');
            setLoading(false);
          }
        });
    } else {
      setDetail(null);
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (onlyAvailable) params.set('available', 'true');
      fetch(`/api/authors?${params.toString()}`)
        .then((res) => {
          if (!res.ok) throw new Error('诗人列表加载失败');
          return res.json();
        })
        .then((json: { items: AuthorSummary[] }) => {
          if (!cancelled) {
            setAuthors(json.items || []);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : '加载失败');
            setLoading(false);
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [authorName, search, onlyAvailable]);

  if (authorName) {
    if (loading) {
      return (
        <main className="mx-auto max-w-6xl px-6 py-16 animate-pulse space-y-6">
          <div className="h-10 w-40 bg-[var(--surface)]" />
          <div className="h-20 w-full max-w-2xl bg-[var(--surface)]" />
        </main>
      );
    }

    if (error || !detail) {
      return (
        <main className="mx-auto max-w-6xl px-6 py-24 text-center">
          <p className="font-serif-cn text-xl text-[var(--ink)]">{error || '未找到诗人'}</p>
          <button
            type="button"
            onClick={() => onNavigate('#/authors')}
            className="mt-6 border border-[var(--rule-strong)] px-5 py-2 text-sm text-[var(--ink)] cursor-pointer"
          >
            返回诗人列表
          </button>
        </main>
      );
    }

    return (
      <main className="mx-auto max-w-6xl px-6 py-12 pb-24">
        <button
          type="button"
          onClick={() => onNavigate('#/authors')}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回诗人列表
        </button>

        <header className="mt-6 border-b border-[var(--rule)] pb-8">
          <div className="flex flex-wrap items-baseline gap-4">
            <h1 className="font-serif-cn text-4xl font-semibold text-[var(--ink)]">
              {detail.name}
            </h1>
            {detail.dynasty && (
              <span className="text-sm text-[var(--ink-secondary)]">{detail.dynasty}</span>
            )}
          </div>
          {detail.bio && (
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.85] text-[var(--ink-secondary)]">
              {detail.bio}
            </p>
          )}
          <p className="mt-4 text-xs text-[var(--ink-muted)] tabular-nums">
            当前已导入作品 {detail.availableCount} 篇 · 全库收录 {detail.archiveCount} 篇
          </p>
        </header>

        {detail.poems.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif-cn text-lg text-[var(--ink)]">
              该作者的作品未包含在本次导入范围内。
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--rule)]">
            {detail.poems.map((poem, idx) => {
              const saved = bookmarks.includes(poem.id);
              const done = memorized.includes(poem.id);
              return (
                <button
                  key={poem.id}
                  type="button"
                  onClick={() => onNavigate(`#/poem/${encodeURIComponent(poem.id)}`)}
                  className="group grid w-full gap-2 py-4 text-left transition-colors hover:bg-[var(--surface)]/60 px-2 -mx-2 md:grid-cols-12 md:items-baseline md:gap-4 cursor-pointer"
                >
                  <div className="hidden text-xs text-[var(--ink-muted)] tabular-nums md:block md:col-span-1">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="flex items-baseline gap-2 md:col-span-4 min-w-0">
                    <span className="font-serif-cn text-lg font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors truncate">
                      {poem.title}
                    </span>
                    {saved && <Bookmark className="h-3.5 w-3.5 shrink-0 fill-[var(--accent)] text-[var(--accent)]" />}
                    {done && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />}
                  </div>
                  <div className="font-serif-cn text-sm text-[var(--ink-muted)] truncate md:col-span-5">
                    {poem.excerpt}
                  </div>
                  <div className="hidden text-right text-xs text-[var(--ink-muted)] md:block md:col-span-2 whitespace-nowrap truncate">
                    {poem.collections[0] || `${poem.lineCount} 行`}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 pb-24">
      <div className="border-b border-[var(--rule)] pb-8">
        <h1 className="font-serif-cn text-3xl font-semibold text-[var(--ink)]">历代诗人</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          共收录 255 位诗人及典籍作者小传
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <div className="flex w-full max-w-sm items-center border border-[var(--rule-strong)] bg-[var(--surface-elevated)] px-3 focus-within:border-[var(--accent)]">
            <Search className="h-4 w-4 text-[var(--ink-muted)] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索诗人姓名、朝代或简介"
              aria-label="搜索诗人"
              className="w-full bg-transparent px-2.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
            />
          </div>

          <div className="flex items-center border border-[var(--rule-strong)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setOnlyAvailable(true)}
              className={`px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                onlyAvailable
                  ? 'bg-[var(--ink)] text-[var(--canvas)] font-medium'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              含已导入作品
            </button>
            <button
              type="button"
              onClick={() => setOnlyAvailable(false)}
              className={`px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                !onlyAvailable
                  ? 'bg-[var(--ink)] text-[var(--canvas)] font-medium'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              全部档案
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="py-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-28 border-t border-[var(--rule)] bg-[var(--surface)]/50 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="py-20 text-center text-sm text-[var(--accent)]">{error}</div>
      ) : authors.length === 0 ? (
        <div className="py-20 text-center text-sm text-[var(--ink-muted)]">未找到匹配的诗人</div>
      ) : (
        <div className="mt-6 grid gap-x-10 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => (
            <button
              key={author.name}
              type="button"
              onClick={() => onNavigate(`#/authors/${encodeURIComponent(author.name)}`)}
              className="group flex flex-col border-t border-[var(--rule)] py-5 text-left transition-colors hover:bg-[var(--surface)]/60 px-2 -mx-2 cursor-pointer"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="font-serif-cn text-xl font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors truncate">
                    {author.name}
                  </span>
                  {author.dynasty && (
                    <span className="text-xs text-[var(--ink-muted)] shrink-0">{author.dynasty}</span>
                  )}
                </div>
                <span className="text-xs text-[var(--ink-secondary)] tabular-nums shrink-0 inline-flex items-center gap-1">
                  {author.availableCount} 篇
                  <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity text-[var(--accent)]" />
                </span>
              </div>
              {author.bio && (
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] line-clamp-2">
                  {author.bio}
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
