/**
 * PortfolioRagAndCache — Lightweight Client-Side RAG + LRU Response Cache
 * ════════════════════════════════════════════════════════════════════════
 * Zero external dependencies. Indexes Sanity CMS documents for fast
 * top-K retrieval and caches common portfolio queries in memory + sessionStorage.
 */

const CACHE_STORAGE_KEY = 'mini_adhy_lru_cache_v1';
const MAX_CACHE_ENTRIES = 25;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const STOPWORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'of', 'to', 'in', 'for',
  'with', 'about', 'what', 'how', 'who', 'tell', 'me', 'show', 'can', 'you',
  'your', 'adhithya', 'are', 'do', 'does', 'has', 'have', 'this', 'that'
]);

export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s+#.-]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 1 && !STOPWORDS.has(t));
}

export class PortfolioRagIndex {
  constructor() {
    this.docs = [];
    this.corpusVersion = 0;
  }

  getCorpusVersion() {
    return this.corpusVersion;
  }

  /**
   * Index Sanity collections into searchable chunks.
   */
  indexSanityData({ knowledge = [], skills = [], experiences = [], projects = [], achievements = [], milestones = [] } = {}) {
    const docs = [];

    const seen = new Set();
    const pushDoc = (type, title, text) => {
      const clean = String(text || '').trim();
      if (!clean) return;
      const key = `${type}:${clean.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      docs.push({ type, title, text: clean, tokens: new Set(tokenize(clean)) });
    };

    knowledge.forEach(k => {
      pushDoc('knowledge', k.title || k.category, `${k.category || ''} ${k.title || ''}: ${k.content || ''}`);
    });

    skills.forEach(s => {
      const list = (s.skills || []).map(sk => (typeof sk === 'string' ? sk : sk?.name)).filter(Boolean).join(', ');
      if (list) pushDoc('skill', s.title, `Skill Category ${s.title || ''}: ${list}`);
    });

    experiences.forEach(e => {
      if (Array.isArray(e.roles) && e.roles.length > 0) {
        e.roles.forEach(r => {
          pushDoc(
            'experience',
            `${r.title || 'Role'} @ ${e.organization || ''}`,
            `Experience ${r.title || ''} at ${e.organization || ''} (${r.startDate || ''} – ${r.endDate || 'Present'}): ${r.description || ''}`
          );
        });
      } else {
        pushDoc(
          'experience',
          `${e.role || ''} @ ${e.company || e.organization || ''}`,
          `Experience ${e.role || ''} at ${e.company || e.organization || ''} (${e.duration || ''}): ${e.description || ''}`
        );
      }
    });

    projects.forEach(p => {
      const isFigma = /figma/i.test(p.title || '');
      const cleanTags = isFigma
        ? (p.tags || []).filter(t => !/design system/i.test(t))
        : (p.tags || []);
      const tags = (isFigma && cleanTags.length === 0 ? ['Figma', 'Branding', 'Posters', 'Coloring', 'Ideating'] : cleanTags).join(', ');
      const desc = isFigma && /design system/i.test(p.description || '')
        ? 'Visual design work crafted in Figma — event posters, brand identity visuals, color palettes, typography pairing, and UI layouts (he is a Figma designer, not a custom design-system engineer).'
        : (p.description || '');
      pushDoc('project', isFigma ? 'Figma Design' : p.title, `Project ${isFigma ? 'Figma Design' : (p.title || '')} [${p.category || ''}] (${tags}): ${desc}`);
    });

    achievements.forEach(a => {
      pushDoc('achievement', a.title, `Achievement ${a.title || ''}: ${a.desc || a.subtitle || ''}`);
    });

    milestones.forEach(m => {
      const when = m.year || m.date || '';
      const mem = m.memory ? ` (${m.memory})` : '';
      pushDoc('milestone', m.title, `Milestone (${when}) ${m.title || ''}: ${m.description || ''}${mem}`);
    });

    this.docs = docs;
    this.corpusVersion += 1;
    return docs.length;
  }

  /**
   * Retrieve top-K most relevant documents for a user query.
   */
  search(query = '', topK = 3) {
    if (!this.docs.length) return [];
    const qTokens = tokenize(query);
    if (!qTokens.length) return [];

    const scored = [];
    for (const doc of this.docs) {
      let score = 0;
      for (const qt of qTokens) {
        if (doc.tokens.has(qt)) score += 2;
        else {
          for (const dt of doc.tokens) {
            if (dt.includes(qt) || qt.includes(dt)) {
              score += 0.75;
              break;
            }
          }
        }
      }
      if (score > 0) scored.push({ doc, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map(s => s.doc);
  }
}

export class ResponseLRUCache {
  constructor(maxEntries = MAX_CACHE_ENTRIES, ttlMs = CACHE_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
    this.map = new Map();
    this._hydrate();
  }

  _hydrate() {
    try {
      if (typeof sessionStorage === 'undefined') return;
      const raw = JSON.parse(sessionStorage.getItem(CACHE_STORAGE_KEY) || '[]');
      const now = Date.now();
      for (const [k, v] of raw) {
        if (v && now - v.ts < this.ttlMs) {
          this.map.set(k, v);
        }
      }
    } catch {}
  }

  _persist() {
    try {
      if (typeof sessionStorage === 'undefined') return;
      sessionStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify([...this.map.entries()]));
    } catch {}
  }

  makeKey(query = '', mode = 'normal') {
    return `${mode}::${String(query).toLowerCase().trim().replace(/\s+/g, ' ')}`;
  }

  get(key) {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts >= this.ttlMs) {
      this.map.delete(key);
      this._persist();
      return null;
    }
    // Refresh LRU recency
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  set(key, value) {
    if (!key || !value) return;
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, { value, ts: Date.now() });
    while (this.map.size > this.maxEntries) {
      const oldestKey = this.map.keys().next().value;
      this.map.delete(oldestKey);
    }
    this._persist();
  }

  clear() {
    this.map.clear();
    this._persist();
  }
}

export const portfolioRagIndex = new PortfolioRagIndex();
export const responseLRUCache = new ResponseLRUCache();

