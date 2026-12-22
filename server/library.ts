import fs from 'node:fs';
import path from 'node:path';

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

interface Frontmatter {
  title: string;
  author: string;
  dynasty: string;
  collections: string[];
  tags: string[];
  source: string;
  pid: number;
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  return trimmed;
}

function parseFrontmatter(raw: string): { fm: Frontmatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const fm: Frontmatter = {
    title: '',
    author: '',
    dynasty: '',
    collections: [],
    tags: [],
    source: '',
    pid: 0,
  };
  if (!match) {
    return { fm, body: raw };
  }

  const lines = match[1].split(/\r?\n/);
  let currentList: 'collections' | 'tags' | null = null;

  for (const line of lines) {
    if (/^\s*-\s+/.test(line) && currentList) {
      fm[currentList].push(unquote(line.replace(/^\s*-\s+/, '')));
      continue;
    }
    const kv = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const val = kv[2].trim();
    currentList = null;

    if (key === 'title') fm.title = unquote(val);
    else if (key === 'author') fm.author = unquote(val);
    else if (key === 'dynasty') fm.dynasty = unquote(val);
    else if (key === 'source') fm.source = unquote(val);
    else if (key === 'pid') fm.pid = Number.parseInt(val, 10) || 0;
    else if (key === 'collections') {
      if (val && val !== '[]') fm.collections.push(unquote(val));
      currentList = 'collections';
    } else if (key === 'tags') {
      if (val && val !== '[]') fm.tags.push(unquote(val));
      currentList = 'tags';
    }
  }

  return { fm, body: match[2] };
}

function extractSections(body: string): Record<string, string> {
  const sections: Record<string, string> = {};
  const parts = body.split(/\r?\n(?=##\s+)/);
  for (const part of parts) {
    const headerMatch = part.match(/^##\s+([^\r\n]+)\r?\n([\s\S]*)$/);
    if (!headerMatch) continue;
    const heading = headerMatch[1].trim();
    sections[heading] = headerMatch[2].trim();
  }
  return sections;
}

function findSection(sections: Record<string, string>, keyword: string): string {
  for (const [k, v] of Object.entries(sections)) {
    if (k.includes(keyword)) return v;
  }
  return '';
}

function stripDetails(text: string): string {
  return text.replace(/<details>[\s\S]*?<\/details>/gi, '').trim();
}

function parsePinyinPairs(rawSection: string): PinyinPair[] {
  const main = stripDetails(rawSection);
  const blocks = main.split(/\r?\n(?:\s*>\s*\r?\n|\s*\r?\n)+/);
  const pairs: PinyinPair[] = [];

  for (const block of blocks) {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.replace(/^>\s?/, '').trim())
      .filter(Boolean);

    if (lines.length === 0) continue;

    let pendingPinyin = '';
    for (const line of lines) {
      const pinyinMatch = line.match(/^`([^`]+)`$/);
      if (pinyinMatch) {
        pendingPinyin = pinyinMatch[1].trim();
      } else {
        const cleanText = line.replace(/^\*\*|\*\*$/g, '').trim();
        if (cleanText) {
          pairs.push({ pinyin: pendingPinyin, text: cleanText });
          pendingPinyin = '';
        }
      }
    }
  }

  return pairs;
}

function parseStudyLines(rawSection: string): StudyLine[] {
  const detailsMatch = rawSection.match(/<details>[\s\S]*?<\/summary>\s*([\s\S]*?)<\/details>/i);
  if (!detailsMatch) return [];

  const inner = detailsMatch[1].trim();
  const blocks = inner.split(/\r?\n\s*\r?\n+/);
  const items: StudyLine[] = [];
  let current: StudyLine | null = null;

  for (const block of blocks) {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    for (const line of lines) {
      if (line.startsWith('**') && line.endsWith('**')) {
        if (current) items.push(current);
        current = {
          text: line.slice(2, -2).trim(),
          pinyin: '',
          translation: '',
          notes: [],
        };
      } else if (line.startsWith('`') && line.endsWith('`') && current) {
        current.pinyin = line.slice(1, -1).trim();
      } else if (/^-\s*\*\*译\*\*[：:]\s*/.test(line) && current) {
        current.translation = line.replace(/^-\s*\*\*译\*\*[：:]\s*/, '').trim();
      } else if (/^-\s*\*\*注\*\*[：:]\s*/.test(line) && current) {
        current.notes.push(line.replace(/^-\s*\*\*注\*\*[：:]\s*/, '').trim());
      } else if (current && !line.startsWith('-')) {
        if (!current.text) current.text = line;
        else if (!current.translation && !current.notes.length) {
          current.text += line;
        }
      }
    }
  }

  if (current) items.push(current);
  return items;
}

function parseNotes(rawSection: string): NoteItem[] {
  if (!rawSection) return [];
  const items: NoteItem[] = [];
  const lines = rawSection.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const boldMatch = line.match(/^-\s*\*\*([^*]+)\*\*[：:]?\s*(.*)$/);
    if (boldMatch) {
      items.push({ term: boldMatch[1].trim(), explanation: boldMatch[2].trim() });
    } else if (line.startsWith('- ')) {
      const rest = line.slice(2).trim();
      const colonIdx = rest.search(/[：:]/);
      if (colonIdx > 0 && colonIdx < 24) {
        items.push({
          term: rest.slice(0, colonIdx).trim(),
          explanation: rest.slice(colonIdx + 1).trim(),
        });
      } else {
        items.push({ term: '', explanation: rest });
      }
    } else if (items.length > 0) {
      items[items.length - 1].explanation += ' ' + line;
    } else {
      items.push({ term: '', explanation: line });
    }
  }

  return items;
}

function parseParagraphs(rawSection: string): string[] {
  if (!rawSection) return [];
  return rawSection
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function parseRussianBreakdown(rawSection: string): RussianSection[] {
  if (!rawSection) return [];
  const sections: RussianSection[] = [];
  const parts = rawSection.split(/(?:^|\r?\n)###\s+/);

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const headerMatch = trimmed.match(/^([^\r\n]+)\r?\n([\s\S]*)$/);
    if (!headerMatch) continue;

    const heading = headerMatch[1].trim();
    const blocks = headerMatch[2].split(/\r?\n---\s*(?:\r?\n|$)/);
    const entries: RussianEntry[] = [];

    for (const block of blocks) {
      const b = block.trim();
      if (!b) continue;

      const ruParagraphs: string[] = [];
      const enParagraphs: string[] = [];
      const vocab: string[] = [];
      const vocabEn: string[] = [];
      let currentPara: string[] = [];
      let inEnglish = false;
      let sawRuVocab = false;

      const flushPara = () => {
        if (currentPara.length > 0) {
          const text = currentPara.join(' ').trim();
          if (inEnglish) enParagraphs.push(text);
          else ruParagraphs.push(text);
          currentPara = [];
        }
      };

      for (const rawLine of b.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) {
          flushPara();
          continue;
        }
        if (line.startsWith('* ') || line.startsWith('- ')) {
          flushPara();
          if (inEnglish) vocabEn.push(line.slice(2).trim());
          else {
            sawRuVocab = true;
            vocab.push(line.slice(2).trim());
          }
        } else {
          if (sawRuVocab && !inEnglish) {
            inEnglish = true;
          }
          currentPara.push(line);
        }
      }
      flushPara();

      if (ruParagraphs.length >= 2) {
        const entry: RussianEntry = {
          zh: ruParagraphs[0],
          ru: ruParagraphs[1],
          vocab,
        };
        if (enParagraphs.length > 0) {
          entry.en = enParagraphs.join(' ');
        } else if (ruParagraphs.length >= 3) {
          entry.en = ruParagraphs.slice(2).join(' ');
        } else if (ruParagraphs.length > 2) {
          entry.ru = ruParagraphs.slice(1).join(' ');
        }
        if (vocabEn.length > 0) entry.vocabEn = vocabEn;
        entries.push(entry);
      } else if (ruParagraphs.length === 1) {
        const entry: RussianEntry = { zh: ruParagraphs[0], ru: '', vocab };
        if (enParagraphs.length > 0) entry.en = enParagraphs.join(' ');
        if (vocabEn.length > 0) entry.vocabEn = vocabEn;
        entries.push(entry);
      }
    }

    if (entries.length > 0) {
      sections.push({ heading, entries });
    }
  }

  return sections;
}

function parseDynastyFolder(folder: string): { order: number; name: string; ru: string } {
  const m = folder.match(/^(\d+)_([^_]+)_(.+)$/);
  if (!m) return { order: 99, name: folder, ru: '' };
  return {
    order: Number.parseInt(m[1], 10) || 99,
    name: m[2],
    ru: m[3].replace(/_/g, ' '),
  };
}

function walkMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdownFiles(full));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

function makePoemId(pid: number, relPath: string): string {
  if (pid > 0) return String(pid);
  return Buffer.from(relPath, 'utf8').toString('base64url');
}

export interface Library {
  poems: PoemSummary[];
  poemById: Map<string, PoemDetail>;
  poemSearchText: Map<string, string>;
  authors: AuthorSummary[];
  authorByName: Map<string, AuthorDetail>;
  collections: CollectionSummary[];
  collectionById: Map<string, CollectionDetail>;
  dynasties: DynastyInfo[];
  tags: TagInfo[];
  totalArchiveWorks: number;
  importedPoemCount: number;
  missingAudioCount: number;
}

export function createLibrary(rootDir: string): Library {
  const archiveDir = path.join(rootDir, 'Poems_all');
  const poemsDir = path.join(archiveDir, 'poems');
  const authorsDir = path.join(archiveDir, 'authors');
  const collectionsDir = path.join(archiveDir, 'collections');

  // 1. Parse authors first so we can attach biographies to poems
  const authorMeta = new Map<string, { name: string; dynasty: string; bio: string; archiveCount: number }>();
  if (fs.existsSync(authorsDir)) {
    for (const file of fs.readdirSync(authorsDir)) {
      if (!file.endsWith('.md')) continue;
      const name = file.slice(0, -3);
      const raw = fs.readFileSync(path.join(authorsDir, file), 'utf8');
      const dynastyMatch = raw.match(/\*\*朝代\*\*[：:]\s*([^\s｜|]+)/);
      const countMatch = raw.match(/\*\*收录作品\*\*[：:]\s*(\d+)/);
      const bioMatch = raw.match(/##\s+简介\r?\n+([\s\S]*?)(?=\r?\n##\s+|$)/);
      const bio = bioMatch ? bioMatch[1].trim() : '';
      authorMeta.set(name, {
        name,
        dynasty: dynastyMatch ? dynastyMatch[1].trim() : '',
        bio,
        archiveCount: countMatch ? Number.parseInt(countMatch[1], 10) : 0,
      });
    }
  }

  // 2. Parse all poems
  const poemFiles = walkMarkdownFiles(poemsDir);
  const rawPoems: {
    summary: PoemSummary;
    detail: PoemDetail;
    searchText: string;
    relPath: string;
  }[] = [];

  const dynastyCounts = new Map<string, DynastyInfo>();
  const tagCounts = new Map<string, number>();
  const poemsByRelPath = new Map<string, PoemSummary>();
  const poemsByAuthor = new Map<string, PoemSummary[]>();

  for (const fullPath of poemFiles) {
    const relPath = path.relative(archiveDir, fullPath).split(path.sep).join('/');
    const parts = relPath.split('/');
    const dynastyFolder = parts[1] || '';
    const dInfo = parseDynastyFolder(dynastyFolder);

    const raw = fs.readFileSync(fullPath, 'utf8');
    const { fm, body } = parseFrontmatter(raw);
    const sections = extractSections(body);

    const originalRaw = findSection(sections, '原文');
    const originalLines = parseParagraphs(originalRaw);
    const pinyinRaw = findSection(sections, '拼音');
    const pinyinPairs = pinyinRaw ? parsePinyinPairs(pinyinRaw) : [];
    const studyLines = pinyinRaw ? parseStudyLines(pinyinRaw) : [];
    const translationRaw = findSection(sections, '译文');
    const translationParagraphs = parseParagraphs(translationRaw);
    const notesRaw = findSection(sections, '注释');
    const notes = parseNotes(notesRaw);
    const analysisRaw = findSection(sections, '赏析');
    const analysisParagraphs = parseParagraphs(analysisRaw);
    const russianRaw = findSection(sections, 'Построчный разбор');
    const russianBreakdown = parseRussianBreakdown(russianRaw);

    const id = makePoemId(fm.pid, relPath);
    const title = fm.title || path.basename(fullPath, '.md');
    const author = fm.author || parts[2] || '佚名';
    const dynasty = fm.dynasty || dInfo.name;
    const excerpt = originalLines.slice(0, 2).join(' ').slice(0, 72);

    const summary: PoemSummary = {
      id,
      pid: fm.pid,
      title,
      author,
      dynasty,
      dynastyFolder,
      dynastyOrder: dInfo.order,
      dynastyRu: dInfo.ru,
      collections: fm.collections,
      tags: fm.tags,
      excerpt,
      lineCount: originalLines.length,
      hasPinyin: pinyinPairs.length > 0,
      hasTranslation: translationParagraphs.length > 0,
      hasNotes: notes.length > 0,
      hasAnalysis: analysisParagraphs.length > 0,
      source: fm.source,
    };

    const detail: PoemDetail = {
      ...summary,
      originalLines,
      pinyinPairs,
      studyLines,
      translationParagraphs,
      notes,
      analysisParagraphs,
      russianBreakdown,
      authorBio: authorMeta.get(author)?.bio || '',
      prevPoem: null,
      nextPoem: null,
    };

    const searchText = [
      title,
      author,
      dynasty,
      dInfo.ru,
      fm.collections.join(' '),
      fm.tags.join(' '),
      originalLines.join(' '),
      translationParagraphs.join(' '),
    ]
      .join('\n')
      .toLowerCase();

    rawPoems.push({ summary, detail, searchText, relPath });
    poemsByRelPath.set(relPath, summary);

    const existingDyn = dynastyCounts.get(dynastyFolder);
    if (existingDyn) {
      existingDyn.count += 1;
    } else {
      dynastyCounts.set(dynastyFolder, {
        folder: dynastyFolder,
        order: dInfo.order,
        name: dInfo.name,
        ru: dInfo.ru,
        count: 1,
      });
    }

    for (const tag of fm.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }

    const authorList = poemsByAuthor.get(author) || [];
    authorList.push(summary);
    poemsByAuthor.set(author, authorList);
  }

  // Sort chronologically by dynasty order, then author, then title
  rawPoems.sort((a, b) => {
    if (a.summary.dynastyOrder !== b.summary.dynastyOrder) {
      return a.summary.dynastyOrder - b.summary.dynastyOrder;
    }
    const authCmp = a.summary.author.localeCompare(b.summary.author, 'zh-CN');
    if (authCmp !== 0) return authCmp;
    return a.summary.title.localeCompare(b.summary.title, 'zh-CN');
  });

  // Wire prev/next links in reading order
  const poems: PoemSummary[] = [];
  const poemById = new Map<string, PoemDetail>();
  const poemSearchText = new Map<string, string>();

  for (let i = 0; i < rawPoems.length; i++) {
    const item = rawPoems[i];
    if (i > 0) {
      const p = rawPoems[i - 1].summary;
      item.detail.prevPoem = { id: p.id, title: p.title, author: p.author };
    }
    if (i < rawPoems.length - 1) {
      const n = rawPoems[i + 1].summary;
      item.detail.nextPoem = { id: n.id, title: n.title, author: n.author };
    }
    poems.push(item.summary);
    poemById.set(item.summary.id, item.detail);
    poemSearchText.set(item.summary.id, item.searchText);
  }

  // 3. Build author index
  const authors: AuthorSummary[] = [];
  const authorByName = new Map<string, AuthorDetail>();
  const allAuthorNames = new Set<string>([...authorMeta.keys(), ...poemsByAuthor.keys()]);

  for (const name of allAuthorNames) {
    const meta = authorMeta.get(name);
    const list = (poemsByAuthor.get(name) || []).sort((a, b) =>
      a.title.localeCompare(b.title, 'zh-CN')
    );
    const detail: AuthorDetail = {
      name,
      dynasty: meta?.dynasty || list[0]?.dynasty || '',
      bio: meta?.bio || '',
      archiveCount: meta?.archiveCount || list.length,
      availableCount: list.length,
      poems: list,
    };
    authors.push({
      name: detail.name,
      dynasty: detail.dynasty,
      bio: detail.bio,
      archiveCount: detail.archiveCount,
      availableCount: detail.availableCount,
    });
    authorByName.set(name, detail);
  }

  authors.sort((a, b) => {
    if (b.availableCount !== a.availableCount) return b.availableCount - a.availableCount;
    if (b.archiveCount !== a.archiveCount) return b.archiveCount - a.archiveCount;
    return a.name.localeCompare(b.name, 'zh-CN');
  });

  // 4. Parse collections
  const collections: CollectionSummary[] = [];
  const collectionById = new Map<string, CollectionDetail>();

  if (fs.existsSync(collectionsDir)) {
    const files = fs
      .readdirSync(collectionsDir)
      .filter((f) => f.endsWith('.md'))
      .sort();

    for (const file of files) {
      const id = file.slice(0, -3);
      const orderMatch = id.match(/^(\d+)_/);
      const order = orderMatch ? Number.parseInt(orderMatch[1], 10) : 99;
      const raw = fs.readFileSync(path.join(collectionsDir, file), 'utf8');
      const headingMatch = raw.match(/^#\s+([^\r\n]+)/m);
      const rawTitle = headingMatch ? headingMatch[1].trim() : id;
      const parenMatch = rawTitle.match(/^([^（(]+)[（(]([^）)]+)[）)]$/);
      const title = parenMatch ? parenMatch[1].trim() : rawTitle;
      const subtitle = parenMatch ? parenMatch[2].trim() : '';
      const countMatch = raw.match(/共收录\s*\*\*(\d+)\*\*/);
      const archiveCount = countMatch ? Number.parseInt(countMatch[1], 10) : 0;

      const matchedPoems: PoemSummary[] = [];
      const seenIds = new Set<string>();
      const linkRegex = /\(\.\.\/(poems\/[^)]+\.md)\)/g;
      let m: RegExpExecArray | null;
      while ((m = linkRegex.exec(raw)) !== null) {
        try {
          const decoded = decodeURIComponent(m[1]);
          const found = poemsByRelPath.get(decoded);
          if (found && !seenIds.has(found.id)) {
            seenIds.add(found.id);
            matchedPoems.push(found);
          }
        } catch {
          // ignore malformed URI sequence
        }
      }

      const sampleAuthors: string[] = [];
      const authorSeen = new Set<string>();
      for (const p of matchedPoems) {
        if (!authorSeen.has(p.author)) {
          authorSeen.add(p.author);
          sampleAuthors.push(p.author);
        }
        if (sampleAuthors.length >= 4) break;
      }

      const detail: CollectionDetail = {
        id,
        title,
        subtitle,
        order,
        archiveCount,
        availableCount: matchedPoems.length,
        sampleAuthors,
        poems: matchedPoems,
      };
      collections.push({
        id: detail.id,
        title: detail.title,
        subtitle: detail.subtitle,
        order: detail.order,
        archiveCount: detail.archiveCount,
        availableCount: detail.availableCount,
        sampleAuthors: detail.sampleAuthors,
      });
      collectionById.set(id, detail);
    }
  }

  const dynasties = Array.from(dynastyCounts.values()).sort((a, b) => a.order - b.order);
  const tags = Array.from(tagCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));

  return {
    poems,
    poemById,
    poemSearchText,
    authors,
    authorByName,
    collections,
    collectionById,
    dynasties,
    tags,
    totalArchiveWorks: 913,
    importedPoemCount: poems.length,
    missingAudioCount: fs.existsSync(path.join(archiveDir, 'audio')) ? 0 : poems.length,
  };
}
