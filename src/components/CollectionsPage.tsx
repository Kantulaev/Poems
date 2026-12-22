import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check } from 'lucide-react';
import type { CollectionSummary, CollectionDetail } from '../types';

interface CollectionsPageProps {
  collectionId?: string;
  onNavigate: (hash: string) => void;
  bookmarks: string[];
  memorized: string[];
}

export function CollectionsPage({
  collectionId,
  onNavigate,
  bookmarks,
  memorized,
}: CollectionsPageProps) {
  const [list, setList] = useState<CollectionSummary[]>([]);
  const [detail, setDetail] = useState<CollectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    if (collectionId) {
      fetch(`/api/collections/${encodeURIComponent(collectionId)}`)
        .then((res) => {
          if (!res.ok) throw new Error('未找到该合集');
          return res.json();
        })
        .then((json: CollectionDetail) => {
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
      fetch('/api/collections')
        .then((res) => {
          if (!res.ok) throw new Error('合集列表加载失败');
          return res.json();
        })
        .then((json: { items: CollectionSummary[] }) => {
          if (!cancelled) {
            setList(json.items || []);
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
  }, [collectionId]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="space-y-4 animate-pulse">
          <div className="h-9 w-48 bg-[var(--surface)]" />
          <div className="h-24 w-full bg-[var(--surface)]" />
          <div className="h-24 w-full bg-[var(--surface)]" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="font-serif-cn text-xl text-[var(--ink)]">{error}</p>
        <button
          type="button"
          onClick={() => onNavigate('#/collections')}
          className="mt-6 border border-[var(--rule-strong)] px-5 py-2 text-sm text-[var(--ink)] cursor-pointer"
        >
          返回合集总览
        </button>
      </main>
    );
  }

  if (collectionId && detail) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-12 pb-24">
        <button
          type="button"
          onClick={() => onNavigate('#/collections')}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回全部合集
        </button>

        <div className="mt-6 border-b border-[var(--rule)] pb-8">
          <h1 className="font-serif-cn text-3xl font-semibold text-[var(--ink)]">
            {detail.title}
          </h1>
          {detail.subtitle && (
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">{detail.subtitle}</p>
          )}
          <p className="mt-3 text-xs text-[var(--ink-muted)] tabular-nums">
            当前已导入 {detail.availableCount} 篇 · 原合集共收录 {detail.archiveCount} 篇
          </p>
        </div>

        {detail.poems.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif-cn text-lg text-[var(--ink)]">
              该合集所收篇目不在本次导入的前 1,000 个文件中。
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              您可以返回浏览已完整导入的先秦至宋代典藏作品。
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
                  <div className="text-xs text-[var(--ink-secondary)] md:col-span-2 whitespace-nowrap">
                    {poem.dynasty} · {poem.author}
                  </div>
                  <div className="font-serif-cn text-sm text-[var(--ink-muted)] truncate md:col-span-5">
                    {poem.excerpt}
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
        <h1 className="font-serif-cn text-3xl font-semibold text-[var(--ink)]">经典合集</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          从小学必背古诗词到唐诗三百首、宋词三百首与古诗十九首
        </p>
      </div>

      <div className="divide-y divide-[var(--rule)]">
        {list.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => onNavigate(`#/collections/${encodeURIComponent(col.id)}`)}
            className="group flex w-full flex-col gap-3 py-8 text-left transition-colors hover:bg-[var(--surface)]/60 px-3 -mx-3 sm:flex-row sm:items-baseline sm:justify-between cursor-pointer"
          >
            <div className="min-w-0 max-w-2xl">
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                  {String(col.order).padStart(2, '0')}
                </span>
                <h2 className="font-serif-cn text-2xl font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                  {col.title}
                </h2>
              </div>
              {col.subtitle && (
                <p className="mt-1.5 pl-8 text-sm text-[var(--ink-secondary)]">{col.subtitle}</p>
              )}
              {col.sampleAuthors.length > 0 && (
                <p className="mt-2 pl-8 text-xs text-[var(--ink-muted)]">
                  代表诗人：{col.sampleAuthors.join('、')}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 pl-8 sm:pl-0 shrink-0">
              <span className="text-sm text-[var(--ink-secondary)] tabular-nums whitespace-nowrap">
                {col.availableCount} / {col.archiveCount} 篇
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}
