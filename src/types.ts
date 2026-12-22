export interface PoemSummary {
  id: string;
  pid: number;
  title: string;
  author: string;
  dynasty: string;
  dynastyFolder: string;
  dynastyOrder: number;
  dynastyRu: string;
  collections: string[];
  tags: string[];
  excerpt: string;
  lineCount: number;
  hasPinyin: boolean;
  hasTranslation: boolean;
  hasNotes: boolean;
  hasAnalysis: boolean;
  source: string;
}

export interface PinyinPair {
  pinyin: string;
  text: string;
}

export interface StudyLine {
  text: string;
  pinyin: string;
  translation: string;
  notes: string[];
}

export interface NoteItem {
  term: string;
  explanation: string;
}

export interface RussianEntry {
  zh: string;
  ru: string;
  vocab: string[];
  en?: string;
  vocabEn?: string[];
}

export interface RussianSection {
  heading: string;
  entries: RussianEntry[];
}

export interface PoemDetail extends PoemSummary {
  originalLines: string[];
  pinyinPairs: PinyinPair[];
  studyLines: StudyLine[];
  translationParagraphs: string[];
  notes: NoteItem[];
  analysisParagraphs: string[];
  russianBreakdown: RussianSection[];
  authorBio: string;
  prevPoem: { id: string; title: string; author: string } | null;
  nextPoem: { id: string; title: string; author: string } | null;
}

export interface AuthorSummary {
  name: string;
  dynasty: string;
  bio: string;
  archiveCount: number;
  availableCount: number;
}

export interface AuthorDetail extends AuthorSummary {
  poems: PoemSummary[];
}

export interface CollectionSummary {
  id: string;
  title: string;
  subtitle: string;
  order: number;
  archiveCount: number;
  availableCount: number;
  sampleAuthors: string[];
}

export interface CollectionDetail extends CollectionSummary {
  poems: PoemSummary[];
}

export interface DynastyInfo {
  folder: string;
  order: number;
  name: string;
  ru: string;
  count: number;
}

export interface TagInfo {
  name: string;
  count: number;
}

export interface OverviewData {
  stats: {
    importedPoems: number;
    totalArchivePoems: number;
    authors: number;
    authorsWithPoems: number;
    dynasties: number;
    collections: number;
    tags: number;
    hasLocalAudio: boolean;
  };
  leadPoem: {
    id: string;
    title: string;
    author: string;
    dynasty: string;
    originalLines: string[];
    translation: string[];
    pinyinLines: PinyinPair[];
  } | null;
  featuredPoems: PoemSummary[];
  dynasties: DynastyInfo[];
  collections: CollectionSummary[];
  topAuthors: AuthorSummary[];
  topTags: TagInfo[];
}

export interface PoemsResponse {
  items: PoemSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type ReadingFontSize = 'normal' | 'large';
export type ThemeMode = 'light' | 'dark';

export interface StudyPreferences {
  showPinyin: boolean;
  studyMode: boolean;
  fontSize: ReadingFontSize;
  theme: ThemeMode;
}
