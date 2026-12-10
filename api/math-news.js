const REFRESH_INTERVAL_MS = 48 * 60 * 60 * 1000; // 2 kun (48 soat)
const ALLOWED_LANGS = new Set(['uz', 'ru', 'en']);
const LANG_NAMES = {
  uz: "O'zbek tili (lotin alifbosida)",
  ru: 'Русский язык',
  en: 'English',
};

const FORCE_COOLDOWN_MS = 5 * 60 * 1000; // Qo'lda yangilash uchun 5 daqiqalik himoya

function setHeaders(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const reqOrigin = req.headers?.origin;
  if (allowedOrigin && reqOrigin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  } else if (!allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
}

function getSupabaseConfig() {
  const supabaseUrl = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const supabaseSecret = String(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  ).trim();
  return { supabaseUrl, supabaseSecret };
}

function buildSupabaseHeaders(supabaseSecret, extra = {}) {
  const headers = {
    apikey: supabaseSecret,
    Accept: 'application/json',
    ...extra,
  };
  if (supabaseSecret.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseSecret}`;
  }
  return headers;
}

function getMemoryCache() {
  if (!globalThis.__kuMathNewsCache) {
    globalThis.__kuMathNewsCache = {};
  }
  return globalThis.__kuMathNewsCache;
}

async function readStoredDigest(lang) {
  const mem = getMemoryCache()[lang];
  const { supabaseUrl, supabaseSecret } = getSupabaseConfig();
  if (supabaseUrl && supabaseSecret) {
    try {
      const resp = await fetch(
        `${supabaseUrl}/rest/v1/site_settings?id=eq.math_news_${encodeURIComponent(lang)}&select=settings`,
        { headers: buildSupabaseHeaders(supabaseSecret) },
      );
      if (resp.ok) {
        const rows = await resp.json().catch(() => []);
        if (Array.isArray(rows) && rows[0]?.settings?.fetchedAt) {
          getMemoryCache()[lang] = rows[0].settings;
          return rows[0].settings;
        }
      }
    } catch {
      // ignore Supabase read error
    }
  }
  return mem || null;
}

async function writeStoredDigest(lang, digest) {
  getMemoryCache()[lang] = digest;
  const { supabaseUrl, supabaseSecret } = getSupabaseConfig();
  if (!supabaseUrl || !supabaseSecret) return false;

  try {
    const resp = await fetch(`${supabaseUrl}/rest/v1/site_settings`, {
      method: 'POST',
      headers: buildSupabaseHeaders(supabaseSecret, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      }),
      body: JSON.stringify({
        id: `math_news_${lang}`,
        settings: digest,
        updated_at: new Date().toISOString(),
      }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tagName) {
  const m = block.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i'));
  return m ? decodeXmlEntities(m[1]) : '';
}

function parseArxivAtom(xml) {
  const entries = [];
  const matches = String(xml || '').match(/<entry>([\s\S]*?)<\/entry>/gi) || [];
  for (const raw of matches) {
    const rawId = extractTag(raw, 'id');
    const title = extractTag(raw, 'title');
    const summary = extractTag(raw, 'summary');
    const published = extractTag(raw, 'published').slice(0, 10);
    const authors = (raw.match(/<name>([\s\S]*?)<\/name>/gi) || [])
      .slice(0, 2)
      .map((a) => decodeXmlEntities(a.replace(/<\/?name>/gi, '')));
    const arxivId = rawId.split('/abs/').pop() || rawId;
    if (!title || !rawId) continue;
    entries.push({
      id: `arxiv-${arxivId.replace(/[^a-zA-Z0-9.-]/g, '')}`,
      rawTitle: title,
      rawSummary: summary.slice(0, 500),
      date: published,
      authors: authors.join(', '),
      sourceUrl: rawId.replace(/^http:\/\//, 'https://'),
      sourceLabel: 'arXiv.org',
    });
  }
  return entries;
}

async function fetchArxivEntries(query, maxResults = 6) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(
      query,
    )}&sortBy=submittedDate&sortOrder=descending&max_results=${maxResults}`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'QoqonUniversity-LinearAlgebra-App/1.0' },
    });
    if (!resp.ok) return [];
    const xml = await resp.text();
    return parseArxivAtom(xml);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function summarizeWithGemini(entries, kind, lang) {
  const geminiKey = String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (!geminiKey || !entries.length) return null;

  const langLabel = LANG_NAMES[lang] || LANG_NAMES.uz;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const taskHint =
    kind === 'news'
      ? "Bular AI va chiziqli algebra / differensial tenglamalarga oid haqiqiy ilmiy maqolalar."
      : "Bular matematikada hali javobi topilmagan ochiq muammo va gipotezalarga oid haqiqiy maqolalar.";

  const prompt = [
    `${taskHint}`,
    `Har bir element uchun qisqa tushunarli sarlavha, 2 jumlali sodda xulosa (${langLabel} tilida), qisqa teg (masalan "AI + Matritsa", "Differensial tenglama" yoki "Ochiq gipoteza") va bitta qisqa KaTeX formula (masalan "A x = b" — $ belgisiz) tuzib ber.`,
    `FAQAT JSON massiv qaytar: [{"id":"...","title":"...","summary":"...","tag":"...","formula":"..."}].`,
    `Maqolalar:\n${JSON.stringify(
      entries.map((e) => ({ id: e.id, title: e.rawTitle, abstract: e.rawSummary })),
    )}`,
  ].join('\n\n');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1400,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (!resp.ok) return null;
    const data = await resp.json().catch(() => null);
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function formatItems(entries, kind, lang) {
  const aiList = await summarizeWithGemini(entries, kind, lang);
  const byId = new Map((aiList || []).map((item) => [item.id, item]));

  return entries.map((e) => {
    const ai = byId.get(e.id);
    return {
      id: e.id,
      date: e.date,
      authors: e.authors,
      sourceUrl: e.sourceUrl,
      sourceLabel: e.sourceLabel,
      tag: ai?.tag || (kind === 'news' ? 'AI & Algebra' : 'Ochiq muammo'),
      title: ai?.title || e.rawTitle,
      summary: ai?.summary || e.rawSummary,
      formula: ai?.formula || '',
      isNew: true,
    };
  });
}

export default async function handler(req, res) {
  setHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body =
    req.method === 'POST'
      ? typeof req.body === 'string'
        ? JSON.parse(req.body || '{}')
        : req.body || {}
      : {};

  const rawLang = String(body.lang || req.query?.lang || 'uz').toLowerCase();
  const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'uz';
  const force = Boolean(body.force || req.query?.force === '1' || req.query?.cron === '1');

  const existing = await readStoredDigest(lang);
  const now = Date.now();

  if (existing && !force && now - Number(existing.fetchedAt || 0) < REFRESH_INTERVAL_MS) {
    return res.status(200).json({
      ok: true,
      fromCache: true,
      ...existing,
    });
  }

  if (
    existing &&
    force &&
    req.query?.cron !== '1' &&
    now - Number(existing.fetchedAt || 0) < FORCE_COOLDOWN_MS
  ) {
    return res.status(200).json({
      ok: true,
      fromCache: true,
      cooldown: true,
      ...existing,
    });
  }

  const [rawNews, rawOpen] = await Promise.all([
    fetchArxivEntries(
      '(cat:cs.AI OR cat:cs.LG OR cat:math.NA) AND ("linear algebra" OR "matrix" OR "eigenvalue" OR "differential equation")',
      6,
    ),
    fetchArxivEntries(
      '(cat:math.GM OR cat:math.AP OR cat:math.FA OR cat:math.RA OR cat:cs.CC) AND ("open problem" OR "conjecture" OR "unsolved")',
      5,
    ),
  ]);

  if (rawNews.length === 0 && rawOpen.length === 0 && existing) {
    return res.status(200).json({
      ok: true,
      fromCache: true,
      upstreamUnavailable: true,
      ...existing,
    });
  }

  const [newsItems, freshOpenItems] = await Promise.all([
    formatItems(rawNews, 'news', lang),
    formatItems(rawOpen, 'open', lang),
  ]);

  // Avvalgi topilgan ochiq masalalar bilan birlashtirib boramiz (yangisi chiqsa qo'shiladi)
  const prevOpen = Array.isArray(existing?.openProblems) ? existing.openProblems : [];
  const openMap = new Map();
  for (const item of freshOpenItems) {
    openMap.set(item.id, { ...item, isNew: !prevOpen.some((p) => p.id === item.id) });
  }
  for (const item of prevOpen) {
    if (!openMap.has(item.id)) {
      openMap.set(item.id, { ...item, isNew: false });
    }
  }
  const mergedOpenProblems = Array.from(openMap.values()).slice(0, 18);

  const digest = {
    lang,
    fetchedAt: now,
    nextRefreshAt: now + REFRESH_INTERVAL_MS,
    refreshIntervalHours: 48,
    news: newsItems,
    openProblems: mergedOpenProblems,
  };

  await writeStoredDigest(lang, digest);

  return res.status(200).json({
    ok: true,
    fromCache: false,
    ...digest,
  });
}
