import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLibrary } from './server/library.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = __dirname;
const isProd = process.env.NODE_ENV === 'production';
const PORT = Number.parseInt(process.env.PORT || '3000', 10);

const library = createLibrary(rootDir);

const CURATED_PIDS = [1079, 1081, 1085, 1089, 1094, 1102, 1135, 1180];

function pickFeaturedPoems() {
  const byTitle = ['静夜思', '春晓', '水调歌头·明月几时有', '登高', '春江花月夜', '声声慢·寻寻觅觅', '将进酒', '念奴娇·赤壁怀古'];
  const picked = [];
  const used = new Set<string>();

  for (const t of byTitle) {
    const found = library.poems.find((p) => p.title === t || p.title.startsWith(t));
    if (found && !used.has(found.id)) {
      used.add(found.id);
      picked.push(found);
    }
  }
  if (picked.length < 6) {
    for (const pid of CURATED_PIDS) {
      const found = library.poemById.get(String(pid));
      if (found && !used.has(found.id)) {
        used.add(found.id);
        picked.push(library.poems.find((p) => p.id === found.id)!);
      }
      if (picked.length >= 6) break;
    }
  }
  return picked.slice(0, 6);
}

async function start() {
  const app = express();
  app.use(express.json());

  app.get('/api/overview', (_req, res) => {
    const leadPoem = library.poems.find((p) => p.title === '静夜思') || library.poems[0] || null;
    const leadDetail = leadPoem ? library.poemById.get(leadPoem.id) : null;

    res.json({
      stats: {
        importedPoems: library.importedPoemCount,
        totalArchivePoems: library.totalArchiveWorks,
        authors: library.authors.length,
        authorsWithPoems: library.authors.filter((a) => a.availableCount > 0).length,
        dynasties: library.dynasties.length,
        collections: library.collections.length,
        tags: library.tags.length,
        hasLocalAudio: library.missingAudioCount === 0,
      },
      leadPoem: leadDetail
        ? {
            id: leadDetail.id,
            title: leadDetail.title,
            author: leadDetail.author,
            dynasty: leadDetail.dynasty,
            originalLines: leadDetail.originalLines.slice(0, 4),
            translation: leadDetail.translationParagraphs.slice(0, 4),
            pinyinLines: leadDetail.pinyinPairs.slice(0, 5),
          }
        : null,
      featuredPoems: pickFeaturedPoems(),
      dynasties: library.dynasties,
      collections: library.collections,
      topAuthors: library.authors.filter((a) => a.availableCount > 0).slice(0, 12),
      topTags: library.tags.slice(0, 18),
    });
  });

  app.get('/api/poems/random', (req, res) => {
    const dynasty = typeof req.query.dynasty === 'string' ? req.query.dynasty.trim() : '';
    const collection = typeof req.query.collection === 'string' ? req.query.collection.trim() : '';
    let pool = library.poems;

    if (dynasty) {
      pool = pool.filter((p) => p.dynastyFolder === dynasty || p.dynasty === dynasty);
    }
    if (collection) {
      const col = library.collectionById.get(collection);
      if (col) pool = col.poems;
    }
    if (pool.length === 0) {
      return res.status(404).json({ error: 'No matching poems' });
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return res.json(chosen);
  });

  app.get('/api/poems', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const dynasty = typeof req.query.dynasty === 'string' ? req.query.dynasty.trim() : '';
    const author = typeof req.query.author === 'string' ? req.query.author.trim() : '';
    const collection = typeof req.query.collection === 'string' ? req.query.collection.trim() : '';
    const tag = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';
    const idsParam = typeof req.query.ids === 'string' ? req.query.ids.trim() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'chronological';
    const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || '24'), 10) || 24));

    let items = library.poems;

    if (idsParam) {
      const wanted = new Set(idsParam.split(',').map((s) => s.trim()).filter(Boolean));
      items = items.filter((p) => wanted.has(p.id));
    }
    if (dynasty) {
      items = items.filter((p) => p.dynastyFolder === dynasty || p.dynasty === dynasty);
    }
    if (author) {
      items = items.filter((p) => p.author === author);
    }
    if (collection) {
      const col = library.collectionById.get(collection);
      if (col) {
        const colIds = new Set(col.poems.map((p) => p.id));
        items = items.filter((p) => colIds.has(p.id));
      } else {
        items = items.filter((p) => p.collections.includes(collection));
      }
    }
    if (tag) {
      items = items.filter((p) => p.tags.includes(tag));
    }
    if (q) {
      const terms = q.split(/\s+/).filter(Boolean);
      items = items.filter((p) => {
        const haystack = library.poemSearchText.get(p.id) || '';
        return terms.every((t) => haystack.includes(t));
      });
    }

    if (sort === 'title') {
      items = [...items].sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
    } else if (sort === 'author') {
      items = [...items].sort(
        (a, b) => a.author.localeCompare(b.author, 'zh-CN') || a.title.localeCompare(b.title, 'zh-CN')
      );
    } else if (sort === 'length') {
      items = [...items].sort((a, b) => a.lineCount - b.lineCount);
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const pageItems = items.slice(startIdx, startIdx + limit);

    res.json({
      items: pageItems,
      total,
      page: safePage,
      limit,
      totalPages,
    });
  });

  app.get('/api/poems/:id', (req, res) => {
    const poem = library.poemById.get(req.params.id);
    if (!poem) {
      return res.status(404).json({ error: 'Poem not found' });
    }
    return res.json(poem);
  });

  app.get('/api/authors', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const dynasty = typeof req.query.dynasty === 'string' ? req.query.dynasty.trim() : '';
    const onlyAvailable = req.query.available === 'true';

    let items = library.authors;
    if (onlyAvailable) {
      items = items.filter((a) => a.availableCount > 0);
    }
    if (dynasty) {
      items = items.filter((a) => a.dynasty === dynasty);
    }
    if (q) {
      items = items.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.dynasty.toLowerCase().includes(q) ||
          a.bio.toLowerCase().includes(q)
      );
    }

    res.json({
      items,
      total: items.length,
    });
  });

  app.get('/api/authors/:name', (req, res) => {
    const detail = library.authorByName.get(req.params.name);
    if (!detail) {
      return res.status(404).json({ error: 'Author not found' });
    }
    return res.json(detail);
  });

  app.get('/api/collections', (_req, res) => {
    res.json({ items: library.collections });
  });

  app.get('/api/collections/:id', (req, res) => {
    const detail = library.collectionById.get(req.params.id);
    if (!detail) {
      return res.status(404).json({ error: 'Collection not found' });
    }
    return res.json(detail);
  });

  app.get('/api/tags', (_req, res) => {
    res.json({ items: library.tags });
  });

  if (!isProd && fs.existsSync(path.join(rootDir, 'vite.config.ts'))) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(rootDir, 'dist');
    app.use(express.static(distDir));
    app.use('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[Poetry Archive] Serving ${library.importedPoemCount} poems, ${library.authors.length} authors, ${library.collections.length} collections on http://0.0.0.0:${PORT}`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
