import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Volume2,
  Square,
  ExternalLink,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { PoemDetail, StudyPreferences } from '../types';

interface PoemReaderProps {
  poemId: string;
  onNavigate: (hash: string) => void;
  bookmarks: string[];
  memorized: string[];
  prefs: StudyPreferences;
  onToggleBookmark: (id: string) => void;
  onToggleMemorized: (id: string) => void;
  onRecordRecent: (id: string) => void;
  onUpdatePrefs: (patch: Partial<StudyPreferences>) => void;
}

export function PoemReader({
  poemId,
  onNavigate,
  bookmarks,
  memorized,
  prefs,
  onToggleBookmark,
  onToggleMemorized,
  onRecordRecent,
  onUpdatePrefs,
}: PoemReaderProps) {
  const [poem, setPoem] = useState<PoemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [poemId, stopSpeech]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setShowNotes(false);
    setShowAnalysis(false);

    fetch(`/api/poems/${encodeURIComponent(poemId)}`)
      .then((res) => {
        if (!res.ok) throw new Error('未找到该诗词档案');
        return res.json();
      })
      .then((json: PoemDetail) => {
        if (!cancelled) {
          setPoem(json);
          setLoading(false);
          onRecordRecent(json.id);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '读取失败');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [poemId, onRecordRecent]);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !poem) {
      return;
    }
    if (speaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${poem.title}。${poem.dynasty}，${poem.author}。${poem.originalLines.join(' ')}`
    );
    utterance.lang = 'zh-CN';
    utterance.rate = 0.85;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl space-y-6 animate-pulse">
          <div className="h-4 w-32 bg-[var(--surface)]" />
          <div className="h-12 w-72 bg-[var(--surface)]" />
          <div className="h-5 w-48 bg-[var(--surface)]" />
          <div className="mt-10 space-y-4">
            <div className="h-6 w-64 bg-[var(--surface)]" />
            <div className="h-6 w-64 bg-[var(--surface)]" />
            <div className="h-6 w-64 bg-[var(--surface)]" />
            <div className="h-6 w-64 bg-[var(--surface)]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !poem) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="font-serif-cn text-2xl text-[var(--ink)]">{error || '诗词不存在'}</p>
        <button
          type="button"
          onClick={() => onNavigate('#/library')}
          className="mt-6 border border-[var(--rule-strong)] px-5 py-2 text-sm text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
        >
          返回诗词库
        </button>
      </div>
    );
  }

  const isBookmarked = bookmarks.includes(poem.id);
  const isMemorized = memorized.includes(poem.id);
  const isLarge = prefs.fontSize === 'large';
  const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 pb-24">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
        <button
          type="button"
          onClick={() => onNavigate('#/library')}
          className="inline-flex items-center gap-1 hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          诗词库
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate(`#/library?dynasty=${encodeURIComponent(poem.dynastyFolder)}`)}
          className="hover:text-[var(--ink)] cursor-pointer"
        >
          {poem.dynasty}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate(`#/authors/${encodeURIComponent(poem.author)}`)}
          className="hover:text-[var(--ink)] cursor-pointer"
        >
          {poem.author}
        </button>
      </div>

      {/* Main 70/30 Asymmetric Editorial Layout */}
      <div className="mt-8 grid gap-14 lg:grid-cols-12 lg:items-start">
        <article className="lg:col-span-8">
          {/* Title Header */}
          <header className="border-b border-[var(--rule)] pb-7">
            <h1 className="font-serif-cn text-3xl font-semibold tracking-wide text-[var(--ink)] text-balance sm:text-4xl">
              {poem.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[var(--ink-secondary)]">
              <button
                type="button"
                onClick={() => onNavigate(`#/library?dynasty=${encodeURIComponent(poem.dynastyFolder)}`)}
                className="hover:text-[var(--accent)] cursor-pointer"
              >
                {poem.dynasty}
              </button>
              <span aria-hidden="true" className="text-[var(--rule-strong)]">·</span>
              <button
                type="button"
                onClick={() => onNavigate(`#/authors/${encodeURIComponent(poem.author)}`)}
                className="font-serif-cn font-medium text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer"
              >
                {poem.author}
              </button>
              {poem.collections.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-[var(--rule-strong)]">·</span>
                  <span className="text-xs text-[var(--ink-muted)]">
                    {poem.collections.join('、')}
                  </span>
                </>
              )}
            </div>

            {/* Interactive Reading Toolbar */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {poem.hasPinyin && (
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ showPinyin: !prefs.showPinyin, studyMode: false })}
                  className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                    prefs.showPinyin && !prefs.studyMode
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                      : 'border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  拼音对照
                </button>
              )}

              {poem.studyLines.length > 0 && (
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ studyMode: !prefs.studyMode })}
                  className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                    prefs.studyMode
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                      : 'border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  逐句精读
                </button>
              )}

              {poem.russianBreakdown?.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('russian-breakdown')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 text-xs border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium transition-colors cursor-pointer whitespace-nowrap hover:bg-[var(--accent)] hover:text-white"
                >
                  Разбор RU
                </button>
              )}

              <button
                type="button"
                onClick={() => onUpdatePrefs({ fontSize: isLarge ? 'normal' : 'large' })}
                className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                  isLarge
                    ? 'border-[var(--ink)] text-[var(--ink)] font-medium'
                    : 'border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {isLarge ? '字号：大' : '字号：标准'}
              </button>

              {speechAvailable && (
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                    speaking
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {speaking ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {speaking ? '停止朗读' : '朗读'}
                </button>
              )}

              <button
                type="button"
                aria-label="切换阅读主题"
                onClick={() => onUpdatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
                className="inline-flex items-center gap-1.5 border border-[var(--rule-strong)] px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer whitespace-nowrap"
              >
                {prefs.theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {prefs.theme === 'dark' ? '宣纸' : '墨夜'}
              </button>
            </div>
          </header>

          {/* Poem Body: Study Mode vs Pinyin vs Clean Original */}
          <section className="border-b border-[var(--rule)] py-10">
            {prefs.studyMode && poem.studyLines.length > 0 ? (
              <div className="divide-y divide-[var(--rule)]">
                {poem.studyLines.map((line, idx) => (
                  <div key={idx} className="py-5 first:pt-0 last:pb-0">
                    {line.pinyin && (
                      <div className="font-mono text-xs tracking-wide text-[var(--ink-muted)]">
                        {line.pinyin}
                      </div>
                    )}
                    <div
                      className={`font-serif-cn mt-1 font-medium text-[var(--ink)] ${
                        isLarge ? 'text-2xl leading-[1.8]' : 'text-xl leading-[1.8]'
                      }`}
                    >
                      {line.text}
                    </div>
                    {line.translation && (
                      <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        <span className="text-xs text-[var(--accent)] mr-2">译</span>
                        {line.translation}
                      </p>
                    )}
                    {line.notes.map((n, ni) => (
                      <p key={ni} className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                        <span className="text-[var(--ink-secondary)] mr-2">注</span>
                        {n}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            ) : prefs.showPinyin && poem.pinyinPairs.length > 0 ? (
              <div className="space-y-5">
                {poem.pinyinPairs.map((pair, idx) => (
                  <div key={idx}>
                    {pair.pinyin && (
                      <div className="font-mono text-xs tracking-wide text-[var(--ink-muted)]">
                        {pair.pinyin}
                      </div>
                    )}
                    <div
                      className={`font-serif-cn mt-0.5 text-[var(--ink)] ${
                        isLarge ? 'text-[26px] leading-[1.7]' : 'text-[22px] leading-[1.7]'
                      }`}
                    >
                      {pair.text}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3.5 max-w-prose">
                {poem.originalLines.map((line, idx) => (
                  <p
                    key={idx}
                    className={`font-serif-cn text-[var(--ink)] tracking-wide ${
                      isLarge ? 'text-[26px] leading-[1.95]' : 'text-[21px] leading-[1.95]'
                    }`}
                  >
                    {line}
                  </p>
                ))}
              </div>
            )}
          </section>

          {/* Translation */}
          {poem.translationParagraphs.length > 0 && (
            <section
              className={`py-10 ${
                poem.russianBreakdown?.length > 0 || poem.notes.length > 0 || poem.analysisParagraphs.length > 0
                  ? 'border-b border-[var(--rule)]'
                  : ''
              }`}
            >
              <h2 className="font-serif-cn text-xl font-semibold text-[var(--ink)]">
                译文
              </h2>
              <div className="mt-4 max-w-prose space-y-3">
                {poem.translationParagraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className={`leading-[1.85] text-[var(--ink-secondary)] ${
                      isLarge ? 'text-[17px]' : 'text-[15.5px]'
                    }`}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </section>
          )}

          {/* Russian Line-by-Line Breakdown */}
          {poem.russianBreakdown?.length > 0 && (
            <section
              id="russian-breakdown"
              className={`py-10 scroll-mt-24 ${
                poem.notes.length > 0 || poem.analysisParagraphs.length > 0
                  ? 'border-b border-[var(--rule)]'
                  : ''
              }`}
            >
              <h2 className="font-serif-cn text-xl font-semibold text-[var(--ink)]">
                Построчный разбор (RU)
              </h2>
              <div className="mt-6 space-y-10">
                {poem.russianBreakdown.map((sec, sIdx) => (
                  <div key={sIdx}>
                    <h3 className="text-xs font-medium tracking-widest uppercase text-[var(--accent)] border-b border-[var(--rule)] pb-2">
                      {sec.heading}
                    </h3>
                    <div className="divide-y divide-[var(--rule)]">
                      {sec.entries.map((entry, eIdx) => (
                        <div key={eIdx} className="py-5 first:pt-4 last:pb-0 space-y-2.5">
                          <p
                            className={`font-serif-cn text-[var(--ink)] leading-[1.8] ${
                              isLarge ? 'text-xl' : 'text-[17px]'
                            }`}
                          >
                            {entry.zh}
                          </p>
                          {entry.ru && (
                            <p
                              className={`leading-[1.75] text-[var(--ink-secondary)] ${
                                isLarge ? 'text-[16px]' : 'text-[14.5px]'
                              }`}
                            >
                              {entry.ru}
                            </p>
                          )}
                          {entry.vocab.length > 0 && (
                            <ul className="pt-1 space-y-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                              {entry.vocab.map((item, vIdx) => (
                                <li key={vIdx} className="pl-3 relative before:content-['·'] before:absolute before:left-0 before:text-[var(--accent)]">
                                  {item}
                                </li>
                              ))}
                            </ul>
                          )}
                          {entry.en && (
                            <p
                              className={`pt-2 leading-[1.75] text-[var(--ink-secondary)] ${
                                isLarge ? 'text-[16px]' : 'text-[14.5px]'
                              }`}
                            >
                              {entry.en}
                            </p>
                          )}
                          {entry.vocabEn && entry.vocabEn.length > 0 && (
                            <ul className="pt-1 space-y-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                              {entry.vocabEn.map((item, vIdx) => (
                                <li key={vIdx} className="pl-3 relative before:content-['·'] before:absolute before:left-0 before:text-[var(--accent)]">
                                  {item}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Collapsible Chinese Notes & Analysis */}
          {(poem.notes.length > 0 || poem.analysisParagraphs.length > 0) && (
            <section className="py-8 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                {poem.notes.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={showNotes}
                    onClick={() => setShowNotes((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                      showNotes
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <span className="font-serif-cn text-sm">{showNotes ? '隐藏注释' : '注释'}</span>
                    {showNotes ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                )}
                {poem.analysisParagraphs.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={showAnalysis}
                    onClick={() => setShowAnalysis((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                      showAnalysis
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <span className="font-serif-cn text-sm">{showAnalysis ? '隐藏赏析' : '赏析'}</span>
                    {showAnalysis ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>

              {showNotes && poem.notes.length > 0 && (
                <div className="border-t border-[var(--rule)] pt-6">
                  <h2 className="font-serif-cn text-xl font-semibold text-[var(--ink)]">
                    注释
                  </h2>
                  <dl className="mt-5 divide-y divide-[var(--rule)]">
                    {poem.notes.map((note, idx) => (
                      <div key={idx} className="py-3 first:pt-0 last:pb-0 sm:grid sm:grid-cols-12 sm:gap-4">
                        <dt className="font-serif-cn text-sm font-semibold text-[var(--ink)] sm:col-span-3">
                          {note.term || '说明'}
                        </dt>
                        <dd className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)] sm:col-span-9 sm:mt-0">
                          {note.explanation}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {showAnalysis && poem.analysisParagraphs.length > 0 && (
                <div className="border-t border-[var(--rule)] pt-6">
                  <h2 className="font-serif-cn text-xl font-semibold text-[var(--ink)]">
                    赏析
                  </h2>
                  <div className="mt-5 max-w-prose space-y-4">
                    {poem.analysisParagraphs.map((para, idx) => (
                      <p
                        key={idx}
                        className={`leading-[1.9] text-[var(--ink-secondary)] ${
                          isLarge ? 'text-[17px]' : 'text-[15.5px]'
                        }`}
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Prev / Next Navigation */}
          <nav className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--rule)] pt-8 sm:grid-cols-2">
            {poem.prevPoem ? (
              <button
                type="button"
                onClick={() => onNavigate(`#/poem/${encodeURIComponent(poem.prevPoem!.id)}`)}
                className="group border border-[var(--rule)] p-4 text-left transition-colors hover:border-[var(--rule-strong)] cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  上一篇
                </div>
                <div className="font-serif-cn mt-1.5 text-base font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors truncate">
                  {poem.prevPoem.title}
                </div>
                <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{poem.prevPoem.author}</div>
              </button>
            ) : (
              <div />
            )}

            {poem.nextPoem && (
              <button
                type="button"
                onClick={() => onNavigate(`#/poem/${encodeURIComponent(poem.nextPoem!.id)}`)}
                className="group border border-[var(--rule)] p-4 text-right transition-colors hover:border-[var(--rule-strong)] cursor-pointer"
              >
                <div className="flex items-center justify-end gap-1.5 text-xs text-[var(--ink-muted)]">
                  下一篇
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
                <div className="font-serif-cn mt-1.5 text-base font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors truncate">
                  {poem.nextPoem.title}
                </div>
                <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{poem.nextPoem.author}</div>
              </button>
            )}
          </nav>
        </article>

        {/* Margin Rail */}
        <aside className="space-y-8 lg:col-span-4 lg:sticky lg:top-24">
          {/* Study Actions */}
          <div className="border border-[var(--rule)] bg-[var(--surface-elevated)] p-6">
            <h3 className="text-xs tracking-widest text-[var(--ink-muted)]">学习记录</h3>
            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onToggleBookmark(poem.id)}
                className={`flex w-full items-center justify-center gap-2 border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--rule-strong)] text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? '已加入收藏' : '收藏此篇'}
              </button>

              <button
                type="button"
                onClick={() => onToggleMemorized(poem.id)}
                className={`flex w-full items-center justify-center gap-2 border px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                  isMemorized
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)] font-medium'
                    : 'border-[var(--rule-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                <Check className="h-4 w-4" />
                {isMemorized ? '已标记背诵' : '标记为已背诵'}
              </button>
            </div>
          </div>

          {/* Author Card */}
          <div className="border-t border-[var(--rule)] pt-6">
            <h3 className="text-xs tracking-widest text-[var(--ink-muted)]">诗人简介</h3>
            <button
              type="button"
              onClick={() => onNavigate(`#/authors/${encodeURIComponent(poem.author)}`)}
              className="font-serif-cn mt-3 text-xl font-semibold text-[var(--ink)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              {poem.author}
            </button>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{poem.dynasty}</p>
            {poem.authorBio ? (
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {poem.authorBio}
              </p>
            ) : (
              <p className="mt-3 text-xs text-[var(--ink-muted)]">暂无详细生平简介。</p>
            )}
            <button
              type="button"
              onClick={() => onNavigate(`#/authors/${encodeURIComponent(poem.author)}`)}
              className="mt-4 inline-flex items-center gap-1 text-xs text-[var(--accent)] hover:underline cursor-pointer"
            >
              查看作者全部作品
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Archival Metadata */}
          <div className="border-t border-[var(--rule)] pt-6">
            <h3 className="text-xs tracking-widest text-[var(--ink-muted)]">典藏信息</h3>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)] shrink-0">朝代</dt>
                <dd className="text-[var(--ink)] text-right">{poem.dynasty}</dd>
              </div>
              {poem.collections.length > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--ink-muted)] shrink-0">合集</dt>
                  <dd className="text-[var(--ink)] text-right">{poem.collections.join('、')}</dd>
                </div>
              )}
              {poem.tags.length > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--ink-muted)] shrink-0">标签</dt>
                  <dd className="text-right space-x-2">
                    {poem.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onNavigate(`#/library?tag=${encodeURIComponent(tag)}`)}
                        className="text-[var(--ink-secondary)] hover:text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        {tag}
                      </button>
                    ))}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)] shrink-0">档案编号</dt>
                <dd className="text-[var(--ink-secondary)] tabular-nums">#{poem.pid || poem.id}</dd>
              </div>
              {poem.source && (
                <div className="pt-2 border-t border-[var(--rule)]">
                  <a
                    href={poem.source}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--accent)]"
                  >
                    原始出处
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}
