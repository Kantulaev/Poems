import { useState, useEffect, useCallback } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Header, type NavSection } from './components/Header';
import { OverviewPage } from './components/OverviewPage';
import { LibraryPage } from './components/LibraryPage';
import { PoemReader } from './components/PoemReader';
import { CollectionsPage } from './components/CollectionsPage';
import { AuthorsPage } from './components/AuthorsPage';
import { SavedPage } from './components/SavedPage';
import { useStudyState } from './hooks/useStudyState';

interface Route {
  section: NavSection;
  view: 'overview' | 'library' | 'poem' | 'collections' | 'authors' | 'saved';
  param?: string;
  query: URLSearchParams;
}

function parseHash(rawHash: string): Route {
  const cleaned = rawHash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const query = new URLSearchParams(queryPart);
  const segments = pathPart.split('/').filter(Boolean);

  if (segments[0] === 'library') {
    return { section: 'library', view: 'library', query };
  }
  if (segments[0] === 'poem' && segments[1]) {
    return { section: 'library', view: 'poem', param: decodeURIComponent(segments[1]), query };
  }
  if (segments[0] === 'collections') {
    return {
      section: 'collections',
      view: 'collections',
      param: segments[1] ? decodeURIComponent(segments[1]) : undefined,
      query,
    };
  }
  if (segments[0] === 'authors') {
    return {
      section: 'authors',
      view: 'authors',
      param: segments[1] ? decodeURIComponent(segments[1]) : undefined,
      query,
    };
  }
  if (segments[0] === 'saved') {
    return { section: 'saved', view: 'saved', query };
  }
  return { section: 'overview', view: 'overview', query };
}

export function MainApp() {
  const [hash, setHash] = useState<string>(() => window.location.hash || '#/');
  const {
    bookmarks,
    memorized,
    recentIds,
    prefs,
    toggleBookmark,
    toggleMemorized,
    recordRecent,
    updatePrefs,
  } = useStudyState();

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash || '#/');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextHash: string) => {
    if (window.location.hash === nextHash) {
      setHash(nextHash);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    window.location.hash = nextHash;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleRandomPoem = useCallback(() => {
    fetch('/api/poems/random')
      .then((res) => (res.ok ? res.json() : null))
      .then((poem) => {
        if (poem && poem.id) {
          navigate(`#/poem/${encodeURIComponent(poem.id)}`);
        }
      })
      .catch(() => {
        // ignore network error
      });
  }, [navigate]);

  const route = parseHash(hash);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--ink)]">
      <Header
        activeSection={route.section}
        onNavigate={navigate}
        onRandomPoem={handleRandomPoem}
      />

      <div className="flex-1">
        {route.view === 'overview' && (
          <OverviewPage
            onNavigate={navigate}
            bookmarks={bookmarks}
            memorized={memorized}
          />
        )}

        {route.view === 'library' && (
          <LibraryPage
            queryParams={route.query}
            onNavigate={navigate}
            bookmarks={bookmarks}
            memorized={memorized}
          />
        )}

        {route.view === 'poem' && route.param && (
          <PoemReader
            poemId={route.param}
            onNavigate={navigate}
            bookmarks={bookmarks}
            memorized={memorized}
            prefs={prefs}
            onToggleBookmark={toggleBookmark}
            onToggleMemorized={toggleMemorized}
            onRecordRecent={recordRecent}
            onUpdatePrefs={updatePrefs}
          />
        )}

        {route.view === 'collections' && (
          <CollectionsPage
            collectionId={route.param}
            onNavigate={navigate}
            bookmarks={bookmarks}
            memorized={memorized}
          />
        )}

        {route.view === 'authors' && (
          <AuthorsPage
            authorName={route.param}
            onNavigate={navigate}
            bookmarks={bookmarks}
            memorized={memorized}
          />
        )}

        {route.view === 'saved' && (
          <SavedPage
            onNavigate={navigate}
            bookmarks={bookmarks}
            memorized={memorized}
            recentIds={recentIds}
            onToggleBookmark={toggleBookmark}
            onToggleMemorized={toggleMemorized}
          />
        )}
      </div>

      <footer className="border-t border-[var(--rule)] bg-[var(--canvas)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span>中华古诗词学习库</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>数据源自本地导入的 Kantulaev/Poems Markdown 档案</span>
          </div>

          <div className="flex items-center gap-5">
            <a
              href="#/library"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/library');
              }}
              className="hover:text-[var(--ink)]"
            >
              诗词库
            </a>
            <a
              href="#/collections"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/collections');
              }}
              className="hover:text-[var(--ink)]"
            >
              合集
            </a>
            <a
              href="#/authors"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/authors');
              }}
              className="hover:text-[var(--ink)]"
            >
              诗人
            </a>
            <button
              type="button"
              onClick={() => updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
              className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
            >
              {prefs.theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {prefs.theme === 'dark' ? '浅色宣纸' : '深色墨夜'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
