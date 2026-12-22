import { useState, useEffect, type FormEvent } from 'react';
import { Search, ArrowRight, BookOpen } from 'lucide-react';
import type { OverviewData } from '../types';
import heroLandscape from '../assets/images/hero_ink_landscape_1797846586609.jpg';
import scholarDesk from '../assets/images/scholar_desk_scroll_1797846587265.jpg';

interface OverviewPageProps {
  onNavigate: (hash: string) => void;
  bookmarks: string[];
  memorized: string[];
}

export function OverviewPage({ onNavigate, bookmarks, memorized }: OverviewPageProps) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [deskImgError, setDeskImgError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/overview')
      .then((res) => {
        if (!res.ok) throw new Error('无法读取诗词库数据');
        return res.json();
      })
      .then((json: OverviewData) => {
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
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) onNavigate(`#/library?q=${encodeURIComponent(trimmed)}`);
    else onNavigate('#/library');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-64 bg-[var(--surface)]" />
          <div className="h-5 w-96 bg-[var(--surface)]" />
          <div className="mt-10 h-64 w-full bg-[var(--surface)]" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="font-serif-cn text-xl text-[var(--ink)]">{error || '未能加载诗词典藏'}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-sm border border-[var(--rule-strong)] px-5 py-2 text-sm text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
        >
          重新加载
        </button>
      </div>
    );
  }

  const { stats, leadPoem, featuredPoems, dynasties, collections, topAuthors, topTags } = data;

  return (
    <main className="mx-auto max-w-6xl px-6 pb-24">
      {/* Hero section with Song ink-wash painting */}
      <section className="relative overflow-hidden border-b border-[var(--rule)] pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs tracking-widest text-[var(--ink-muted)]">
                中华古诗词典藏 · {stats.dynasties} 个朝代
              </p>
              <h1 className="font-serif-cn mt-4 text-4xl font-semibold leading-[1.2] tracking-wide text-[var(--ink)] text-balance sm:text-5xl">
                历代诗词与古典文选
              </h1>
              <p className="mt-5 max-w-lg text-[15px] leading-[1.8] text-[var(--ink-secondary)]">
                直接解析本地 Markdown 典藏档案，收录原文、拼音、逐句精读、译文、注释与文学赏析。支持按朝代、合集、诗人及主题检索，并提供浏览器中文朗读与本地收藏进度。
              </p>

              <form onSubmit={handleSearch} className="mt-8 flex max-w-md items-stretch border border-[var(--rule-strong)] bg-[var(--surface-elevated)] transition-colors focus-within:border-[var(--accent)]">
                <div className="flex items-center pl-3.5 text-[var(--ink-muted)]">
                  <Search className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索篇名、诗人或诗句，如「明月」「李白」"
                  aria-label="搜索诗词"
                  className="w-full bg-transparent px-3 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-[var(--ink)] px-5 text-xs font-medium text-[var(--canvas)] transition-colors hover:bg-[var(--accent)] cursor-pointer whitespace-nowrap"
                >
                  检索
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--ink-muted)]">
                <span>热门检索</span>
                {['李白', '苏轼', '李清照', '明月', '山水田园'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => onNavigate(`#/library?q=${encodeURIComponent(term)}`)}
                    className="text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {leadPoem && (
              <div className="mt-10 border-t border-[var(--rule)] pt-6">
                <button
                  type="button"
                  onClick={() => onNavigate(`#/poem/${encodeURIComponent(leadPoem.id)}`)}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-xs text-[var(--ink-muted)]">
                      今日荐读 · {leadPoem.dynasty} · {leadPoem.author}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--accent)] whitespace-nowrap">
                      展开精读
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                  <p className="font-serif-cn mt-2 text-lg font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {leadPoem.title}
                  </p>
                  <p className="font-serif-cn mt-1 text-sm tracking-wide text-[var(--ink-secondary)]">
                    {leadPoem.originalLines.slice(0, 2).join(' ')}
                  </p>
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 w-full overflow-hidden border border-[var(--rule)] bg-[var(--surface)] sm:h-80 lg:h-full lg:min-h-[380px]">
              {!heroImgError ? (
                <img
                  src={heroLandscape}
                  alt="水墨山水长卷"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover dark:opacity-75 dark:brightness-90"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[var(--surface)]">
                  <BookOpen className="h-10 w-10 text-[var(--ink-muted)]" />
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--canvas)]/90 via-[var(--canvas)]/35 to-transparent p-5">
                <p className="font-serif-cn text-xs tracking-widest text-[var(--ink-secondary)]">
                  宋风山水意境 · 先秦至宋代典藏
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Holdings & Archive Summary Strip */}
      <section className="grid grid-cols-2 border-b border-[var(--rule)] py-7 sm:grid-cols-4">
        <div className="pr-6 sm:border-r sm:border-[var(--rule)]">
          <div className="font-serif-cn text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {stats.importedPoems}
          </div>
          <div className="mt-1 text-xs text-[var(--ink-muted)]">
            已导入作品（全库 {stats.totalArchivePoems} 篇）
          </div>
        </div>
        <div className="pl-6 sm:border-r sm:border-[var(--rule)] sm:px-6">
          <div className="font-serif-cn text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {stats.authors}
          </div>
          <div className="mt-1 text-xs text-[var(--ink-muted)]">
            诗人档案（当前含作品 {stats.authorsWithPoems} 位）
          </div>
        </div>
        <div className="mt-6 pr-6 sm:mt-0 sm:border-r sm:border-[var(--rule)] sm:px-6">
          <div className="font-serif-cn text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {stats.dynasties}
          </div>
          <div className="mt-1 text-xs text-[var(--ink-muted)]">
            涵盖朝代（先秦 — 宋）
          </div>
        </div>
        <div className="mt-6 pl-6 sm:mt-0 sm:pl-6">
          <div className="font-serif-cn text-3xl font-semibold text-[var(--ink)] tabular-nums">
            {bookmarks.length} / {memorized.length}
          </div>
          <div className="mt-1 text-xs text-[var(--ink-muted)]">
            本地收藏 / 已背诵篇目
          </div>
        </div>
      </section>

      {/* Curated Classics */}
      <section className="border-b border-[var(--rule)] py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif-cn text-2xl font-semibold text-[var(--ink)]">
              名篇选读
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              先秦至宋代流传最广的诗词篇章
            </p>
          </div>
          <a
            href="#/library"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/library');
            }}
            className="inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
          >
            浏览全部诗词
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 grid gap-x-10 gap-y-0 md:grid-cols-2">
          {featuredPoems.map((poem) => (
            <button
              key={poem.id}
              type="button"
              onClick={() => onNavigate(`#/poem/${encodeURIComponent(poem.id)}`)}
              className="group flex flex-col border-t border-[var(--rule)] py-6 text-left transition-colors hover:bg-[var(--surface)]/60 px-2 -mx-2 cursor-pointer"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif-cn text-xl font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                  {poem.title}
                </h3>
                <span className="shrink-0 text-xs text-[var(--ink-muted)] whitespace-nowrap">
                  {poem.dynasty} · {poem.author}
                </span>
              </div>
              <p className="font-serif-cn mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)] line-clamp-2">
                {poem.excerpt}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                {poem.collections.length > 0 && (
                  <>
                    <span>{poem.collections.slice(0, 2).join(' · ')}</span>
                    <span aria-hidden="true">/</span>
                  </>
                )}
                <span>{poem.hasAnalysis ? '含译注赏析' : poem.hasTranslation ? '含译注' : '原文与拼音'}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Dynasty Chronology + Scholar Desk Image */}
      <section className="border-b border-[var(--rule)] py-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="overflow-hidden border border-[var(--rule)] bg-[var(--surface)] aspect-[4/3]">
              {!deskImgError ? (
                <img
                  src={scholarDesk}
                  alt="古籍书案与宣纸卷轴"
                  referrerPolicy="no-referrer"
                  onError={() => setDeskImgError(true)}
                  className="h-full w-full object-cover dark:opacity-85"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <BookOpen className="h-10 w-10 text-[var(--ink-muted)]" />
                </div>
              )}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
              说明：本次仓库导入共包含 737 篇诗词（覆盖先秦至宋代辛弃疾）、255 位诗人简介与 6 个合集索引；元明清近代作品及原仓库 <code className="text-[var(--ink-secondary)]">audio/</code> 音频与 <code className="text-[var(--ink-secondary)]">themes/</code> 索引目录未随导入附带。主题标签已从诗词 YAML 元数据自动重建，朗读功能使用浏览器内置中文语音。
            </p>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-serif-cn text-2xl font-semibold text-[var(--ink)]">
              按朝代浏览
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              依历史时期纵览中华诗词演进
            </p>

            <div className="mt-6 border-t border-[var(--rule)]">
              {dynasties.map((d) => (
                <button
                  key={d.folder}
                  type="button"
                  onClick={() => onNavigate(`#/library?dynasty=${encodeURIComponent(d.folder)}`)}
                  className="group flex w-full items-center justify-between border-b border-[var(--rule)] py-3.5 text-left transition-colors hover:bg-[var(--surface)]/60 px-2 -mx-2 cursor-pointer"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="text-xs text-[var(--ink-muted)] tabular-nums w-6 shrink-0">
                      {String(d.order).padStart(2, '0')}
                    </span>
                    <span className="font-serif-cn text-lg font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors whitespace-nowrap">
                      {d.name}
                    </span>
                    {d.ru && (
                      <span className="hidden sm:inline text-xs text-[var(--ink-muted)] truncate">
                        {d.ru}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-[var(--ink-secondary)] tabular-nums">
                      {d.count} 篇
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Collections & Authors & Tags */}
      <section className="grid gap-14 pt-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-serif-cn text-2xl font-semibold text-[var(--ink)]">
              经典合集
            </h2>
            <a
              href="#/collections"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/collections');
              }}
              className="text-xs text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              全部合集
            </a>
          </div>
          <div className="mt-6 border-t border-[var(--rule)]">
            {collections.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => onNavigate(`#/collections/${encodeURIComponent(col.id)}`)}
                className="group flex w-full items-baseline justify-between gap-4 border-b border-[var(--rule)] py-4 text-left transition-colors hover:bg-[var(--surface)]/60 px-2 -mx-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="font-serif-cn text-lg font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {col.title}
                  </div>
                  {col.subtitle && (
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)] truncate">
                      {col.subtitle}
                    </div>
                  )}
                </div>
                <span className="shrink-0 text-xs text-[var(--ink-secondary)] tabular-nums whitespace-nowrap">
                  {col.availableCount} / {col.archiveCount} 篇
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-10">
          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif-cn text-2xl font-semibold text-[var(--ink)]">
                主要诗人
              </h2>
              <a
                href="#/authors"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#/authors');
                }}
                className="text-xs text-[var(--accent)] hover:underline whitespace-nowrap"
              >
                查看全部 {stats.authors} 位
              </a>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-[var(--rule)] pt-5">
              {topAuthors.map((author) => (
                <button
                  key={author.name}
                  type="button"
                  onClick={() => onNavigate(`#/authors/${encodeURIComponent(author.name)}`)}
                  className="text-sm text-[var(--ink)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="font-serif-cn font-medium">{author.name}</span>
                  <span className="ml-1 text-xs text-[var(--ink-muted)] tabular-nums">
                    {author.availableCount}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-serif-cn text-xl font-semibold text-[var(--ink)]">
              主题与学段标签
            </h2>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--rule)] pt-4">
              {topTags.map((tag) => (
                <button
                  key={tag.name}
                  type="button"
                  onClick={() => onNavigate(`#/library?tag=${encodeURIComponent(tag.name)}`)}
                  className="text-xs text-[var(--ink-secondary)] hover:text-[var(--accent)] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {tag.name}
                  <span className="ml-1 text-[var(--ink-muted)] tabular-nums">({tag.count})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
