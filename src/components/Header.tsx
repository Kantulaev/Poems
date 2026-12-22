import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type NavSection = 'overview' | 'library' | 'collections' | 'authors' | 'saved';

interface HeaderProps {
  activeSection: NavSection;
  onNavigate: (hash: string) => void;
  onRandomPoem: () => void;
}

const NAV_ITEMS: { key: NavSection; label: string; hash: string }[] = [
  { key: 'overview', label: '总览', hash: '#/' },
  { key: 'library', label: '诗词库', hash: '#/library' },
  { key: 'collections', label: '合集', hash: '#/collections' },
  { key: 'authors', label: '诗人', hash: '#/authors' },
  { key: 'saved', label: '收藏', hash: '#/saved' },
];

export function Header({ activeSection, onNavigate, onRandomPoem }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (hash: string) => {
    setMobileOpen(false);
    onNavigate(hash);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('#/');
          }}
          className="font-serif-cn text-xl font-semibold tracking-wider text-[var(--ink)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--accent)]"
        >
          中华古诗词
        </a>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.key;
            return (
              <a
                key={item.key}
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.hash);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[var(--accent)]" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRandomPoem}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            随机一首
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-[var(--ink)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--rule)] bg-[var(--canvas)] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.key;
              return (
                <a
                  key={item.key}
                  href={item.hash}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.hash);
                  }}
                  className={`py-2.5 text-sm font-medium border-b border-[var(--rule)]/60 ${
                    active ? 'text-[var(--accent)]' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRandomPoem();
              }}
              className="mt-3 w-full rounded-sm bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white cursor-pointer"
            >
              随机一首
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
