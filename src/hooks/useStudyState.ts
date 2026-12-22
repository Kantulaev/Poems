import { useState, useEffect, useCallback } from 'react';
import type { StudyPreferences } from '../types';

const STORAGE_BOOKMARKS = 'poetry_archive_bookmarks_v1';
const STORAGE_MEMORIZED = 'poetry_archive_memorized_v1';
const STORAGE_PREFS = 'poetry_archive_prefs_v1';
const STORAGE_RECENT = 'poetry_archive_recent_v1';

const DEFAULT_PREFS: StudyPreferences = {
  showPinyin: false,
  studyMode: false,
  fontSize: 'normal',
  theme: 'light',
};

function readStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readPrefs(): StudyPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      showPinyin: Boolean(parsed.showPinyin),
      studyMode: Boolean(parsed.studyMode),
      fontSize: parsed.fontSize === 'large' ? 'large' : 'normal',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function useStudyState() {
  const [bookmarks, setBookmarks] = useState<string[]>(() => readStringArray(STORAGE_BOOKMARKS));
  const [memorized, setMemorized] = useState<string[]>(() => readStringArray(STORAGE_MEMORIZED));
  const [recentIds, setRecentIds] = useState<string[]>(() => readStringArray(STORAGE_RECENT));
  const [prefs, setPrefs] = useState<StudyPreferences>(() => readPrefs());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MEMORIZED, JSON.stringify(memorized));
    } catch {
      // ignore storage errors
    }
  }, [memorized]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECENT, JSON.stringify(recentIds));
    } catch {
      // ignore storage errors
    }
  }, [recentIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
    const root = document.documentElement;
    if (prefs.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [prefs]);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  }, []);

  const toggleMemorized = useCallback((id: string) => {
    setMemorized((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  }, []);

  const recordRecent = useCallback((id: string) => {
    setRecentIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 20));
  }, []);

  const updatePrefs = useCallback((patch: Partial<StudyPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  return {
    bookmarks,
    memorized,
    recentIds,
    prefs,
    toggleBookmark,
    toggleMemorized,
    recordRecent,
    updatePrefs,
  };
}
