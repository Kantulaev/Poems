import { useState, useEffect } from 'react';
import { Bookmark, Check, Clock, X } from 'lucide-react';
import type { PoemSummary } from '../types';

interface SavedPageProps {
  onNavigate: (hash: string) => void;
  bookmarks: string[];
  memorized: string[];
  recentIds: string[];
  onToggleBookmark: (id: string) => void;
  onToggleMemorized: (id: string) => void;
}

type SavedTab = 'bookmarks' | 'memorized' | 'recent';

export function SavedPage({
  onNavigate,
  bookmarks,
  memorized,
  recentIds,
  onToggleBookmark,
  onToggleMemorized,
}: SavedPageProps) {
  const [tab, setTab] = useState<SavedTab>('bookmarks');
  const [poems, setPoems] = useState<PoemSummary[]>([]);
  const [loading, setLoading] = useState(false);

  const activeIds =
    tab === 'bookmarks' ? bookmarks : tab === 'memorized' ? memorized : recentIds;

  useEffect(() => {
    if (activeIds.length === 0) {
      setPoems([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/poems?ids=${encodeURIComponent(activeIds.join(','))}&limit=100`)
      .then((r) => r.json())
      .then((json: { items: PoemSummary[] }) => {
        if (!cancelled) {
          const map = new Map((json.items || []).map((p) => [p.id, p]));
          const ordered = activeIds
            .map((id) => map.get(id))
            .filter((p): p is PoemSummary => Boolean(p));
          setPoems(ordered);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPoems([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeIds.join(',')]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 pb-24">
      <div className="border-b border-[var(--rule)] pb-6">
        <h1 className="font-serif-cn text-3xl font-semibold text-[var(--ink)]">我的书架</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          收藏、背诵进度与最近阅读记录均保存在当前浏览器本地
        </p>

        <div className="mt-6 flex items-center gap-6 text-sm">
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            className={`relative inline-flex items-center gap-1.5 pb-3 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'bookmarks'
                ? 'text-[var(--accent)] font-medium'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            收藏夹
            <span className="text-xs text-[var(--ink-muted)] tabular-nums">({bookmarks.length})</span>
            {tab === 'bookmarks' && (
              <span className="absolute inset-x-0 -bottom-[25px] h-[2px] bg-[var(--accent)]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('memorized')}
            className={`relative inline-flex items-center gap-1.5 pb-3 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'memorized'
                ? 'text-[var(--accent)] font-medium'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            已背诵
            <span className="text-xs text-[var(--ink-muted)] tabular-nums">({memorized.length})</span>
            {tab === 'memorized' && (
              <span className="absolute inset-x-0 -bottom-[25px] h-[2px] bg-[var(--accent)]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('recent')}
            className={`relative inline-flex items-center gap-1.5 pb-3 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'recent'
                ? 'text-[var(--accent)] font-medium'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            最近阅读
            <span className="text-xs text-[var(--ink-muted)] tabular-nums">({recentIds.length})</span>
            {tab === 'recent' && (
              <span className="absolute inset-x-0 -bottom-[25px] h-[2px] bg-[var(--accent)]" />
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-10 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 border-b border-[var(--rule)] bg-[var(--surface)]/50 animate-pulse" />
          ))}
        </div>
      ) : poems.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif-cn text-xl text-[var(--ink)]">
            {tab === 'bookmarks'
              ? '还没有收藏的诗词'
              : tab === 'memorized'
                ? '还没有标记为已背诵的作品'
                : '还没有最近阅读记录'}
          </p>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            在诗词阅读页中可随时添加收藏或标记背诵进度。
          </p>
          <button
            type="button"
            onClick={() => onNavigate('#/library')}
            className="mt-6 border border-[var(--rule-strong)] px-5 py-2 text-sm text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
          >
            浏览诗词库
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--rule)]">
          {poems.map((poem) => (
            <div
              key={poem.id}
              className="flex items-center justify-between gap-4 py-4 hover:bg-[var(--surface)]/50 px-2 -mx-2"
            >
              <button
                type="button"
                onClick={() => onNavigate(`#/poem/${encodeURIComponent(poem.id)}`)}
                className="group min-w-0 flex-1 text-left cursor-pointer"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-serif-cn text-lg font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {poem.title}
                  </span>
                  <span className="text-xs text-[var(--ink-muted)]">
                    {poem.dynasty} · {poem.author}
                  </span>
                </div>
                <p className="font-serif-cn mt-1 text-sm text-[var(--ink-secondary)] truncate">
                  {poem.excerpt}
                </p>
              </button>

              {tab === 'bookmarks' && (
                <button
                  type="button"
                  aria-label="取消收藏"
                  onClick={() => onToggleBookmark(poem.id)}
                  className="shrink-0 p-2 text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {tab === 'memorized' && (
                <button
                  type="button"
                  aria-label="取消已背诵标记"
                  onClick={() => onToggleMemorized(poem.id)}
                  className="shrink-0 p-2 text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
