import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Newspaper,
  Sparkles,
  RefreshCw,
  Clock,
  ExternalLink,
  HelpCircle,
  Bot,
  Award,
  BookOpen,
  Plus,
  Trash2,
  Atom,
} from 'lucide-react';
import { MathTex, RichMath } from '../components/MathTex';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { TOPICS, getTopicNumber } from '../data/topics';
import {
  FALLBACK_AI_ALGEBRA_NEWS,
  NEWS_REFRESH_INTERVAL_MS,
  UNSOLVED_PROBLEMS,
} from '../data/mathNewsData';
import { safeGetJson, safeSetJson } from '../utils/safeStorage';

const DIGEST_STORAGE_PREFIX = 'ku_math_news_digest_v1_';
const CUSTOM_OPEN_STORAGE_KEY = 'ku_custom_open_problems_v1';

const UI_TEXT = {
  uz: {
    badge: 'HAR 2 KUNDA AVTOMATIK YANGILANADI • AI & MATEMATIKA',
    title: 'Yangiliklar va Fanda Yechilmagan Masalalar',
    subtitle:
      "Sun'iy intellekt va chiziqli algebra / differensial tenglamalarga oid eng so'nggi ilmiy yangiliklar hamda matematikada hali javobi topilmagan mashhur ochiq muammolar.",
    tabNews: 'AI & Algebra Yangiliklari',
    tabUnsolved: 'Yechilmagan Masalalar',
    refreshBtn: 'Yangilash',
    refreshing: 'Yangilanmoqda...',
    lastUpdated: 'Oxirgi yangilanish',
    nextRefresh: 'Keyingi avtomatik yangilanish',
    sourceLive: 'Jonli ilmiy tasma (arXiv + AI)',
    sourceFallback: 'Tayanch ilmiy baza (Offline / Lokal)',
    newOpenTitle: 'Yangi qo‘shilgan ochiq muammo va gipotezalar',
    newOpenEmpty:
      'Yangi arXiv ochiq muammolari avtomatik tekshirilmoqda; topilganlari shu yerga qo‘shiladi.',
    classicOpenTitle: 'Fanda hali javobi topilmagan asosiy misol va masalalar',
    whyImportant: 'Nima uchun muhim?',
    relatedTopic: 'Darslikdagi bog‘liq mavzu',
    askAi: 'AI Ustoz bilan muhokama',
    openSource: 'Manbani ochish',
    newBadge: 'Yangi',
    addProblemBtn: 'Yangi ochiq masala qo‘shish',
    addTitlePh: 'Masala yoki gipoteza nomi...',
    addFormulaPh: 'Formula (ixtiyoriy, LaTeX, masalan: A^2 + B^2 = C^2)',
    addSummaryPh: 'Qisqacha izoh va muammo sharti...',
    saveBtn: 'Qo‘shish',
    hoursLeft: 'soat qoldi',
    dueNow: 'Yangilanish vaqti keldi',
  },
  ru: {
    badge: 'ОБНОВЛЯЕТСЯ КАЖДЫЕ 2 ДНЯ • ИИ И МАТЕМАТИКА',
    title: 'Новости и нерешённые задачи науки',
    subtitle:
      'Актуальные научные новости на стыке ИИ, линейной алгебры и дифференциальных уравнений, а также знаменитые открытые проблемы математики.',
    tabNews: 'Новости ИИ и Алгебры',
    tabUnsolved: 'Нерешённые задачи',
    refreshBtn: 'Обновить',
    refreshing: 'Обновление...',
    lastUpdated: 'Последнее обновление',
    nextRefresh: 'Следующее автообновление',
    sourceLive: 'Живая научная лента (arXiv + ИИ)',
    sourceFallback: 'Базовая подборка (Офлайн / Локально)',
    newOpenTitle: 'Новые добавленные открытые задачи и гипотезы',
    newOpenEmpty:
      'Новые открытые гипотезы с arXiv проверяются автоматически и добавляются сюда.',
    classicOpenTitle: 'Главные нерешённые задачи и проблемы математики',
    whyImportant: 'Почему это важно?',
    relatedTopic: 'Связанная тема учебника',
    askAi: 'Обсудить с AI Учителем',
    openSource: 'Открыть источник',
    newBadge: 'Новое',
    addProblemBtn: 'Добавить открытую задачу',
    addTitlePh: 'Название задачи или гипотезы...',
    addFormulaPh: 'Формула (необязательно, LaTeX)',
    addSummaryPh: 'Краткое описание проблемы...',
    saveBtn: 'Добавить',
    hoursLeft: 'ч осталось',
    dueNow: 'Пора обновить',
  },
  en: {
    badge: 'AUTO-UPDATES EVERY 2 DAYS • AI & MATHEMATICS',
    title: 'Science News & Unsolved Math Problems',
    subtitle:
      'Latest research breakthroughs combining AI with linear algebra and differential equations, plus famous open problems in mathematics that still have no proof.',
    tabNews: 'AI & Algebra News',
    tabUnsolved: 'Unsolved Open Problems',
    refreshBtn: 'Refresh',
    refreshing: 'Refreshing...',
    lastUpdated: 'Last updated',
    nextRefresh: 'Next auto-refresh',
    sourceLive: 'Live scientific feed (arXiv + AI)',
    sourceFallback: 'Curated offline digest',
    newOpenTitle: 'Newly Discovered Open Problems & Conjectures',
    newOpenEmpty:
      'Recent arXiv open-problem papers are checked automatically every 2 days and appended here.',
    classicOpenTitle: 'Famous Unsolved Problems in Mathematics',
    whyImportant: 'Why does it matter?',
    relatedTopic: 'Related textbook topic',
    askAi: 'Discuss with AI Tutor',
    openSource: 'Open paper',
    newBadge: 'New',
    addProblemBtn: 'Add open problem',
    addTitlePh: 'Problem or conjecture title...',
    addFormulaPh: 'Formula (optional, LaTeX)',
    addSummaryPh: 'Short summary and statement...',
    saveBtn: 'Add',
    hoursLeft: 'h remaining',
    dueNow: 'Due now',
  },
};

function formatDateTime(ts, lang) {
  if (!ts) return '—';
  const locale = lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'uz-UZ';
  try {
    return new Date(ts).toLocaleString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ts).toISOString().slice(0, 16);
  }
}

export default function NewsPage({ onSelectTopic, projectorMode = false }) {
  const { lang } = useLanguage();
  const { isTeacher } = useAuth();
  const L = UI_TEXT[lang] || UI_TEXT.uz;

  const [activeTab, setActiveTab] = useState('news');
  const [loading, setLoading] = useState(false);
  const [digest, setDigest] = useState(() =>
    safeGetJson(`${DIGEST_STORAGE_PREFIX}${lang}`, null),
  );
  const [customProblems, setCustomProblems] = useState(() =>
    safeGetJson(CUSTOM_OPEN_STORAGE_KEY, []),
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [draftProblem, setDraftProblem] = useState({
    title: '',
    formula: '',
    summary: '',
  });

  const fetchDigest = useCallback(
    async ({ force = false } = {}) => {
      setLoading(true);
      try {
        const resp = await fetch('/api/math-news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lang, force }),
        });
        if (!resp.ok) throw new Error('HTTP error');
        const data = await resp.json();
        if (data?.ok) {
          const prevSaved = safeGetJson(`${DIGEST_STORAGE_PREFIX}${lang}`, null);
          const prevOpen = Array.isArray(prevSaved?.openProblems)
            ? prevSaved.openProblems
            : [];
          const incomingOpen = Array.isArray(data.openProblems)
            ? data.openProblems
            : [];

          // Yangi chiqqan ochiq masalalarni avvalgilari bilan birlashtirib saqlaymiz
          const openMap = new Map();
          for (const item of incomingOpen) {
            openMap.set(item.id, {
              ...item,
              isNew: !prevOpen.some((p) => p.id === item.id) || Boolean(item.isNew),
            });
          }
          for (const item of prevOpen) {
            if (!openMap.has(item.id)) {
              openMap.set(item.id, { ...item, isNew: false });
            }
          }

          const nextDigest = {
            lang,
            fetchedAt: data.fetchedAt || Date.now(),
            nextRefreshAt:
              data.nextRefreshAt || (data.fetchedAt || Date.now()) + NEWS_REFRESH_INTERVAL_MS,
            news: Array.isArray(data.news) ? data.news : [],
            openProblems: Array.from(openMap.values()).slice(0, 24),
            isLive: true,
          };
          setDigest(nextDigest);
          safeSetJson(`${DIGEST_STORAGE_PREFIX}${lang}`, nextDigest);
        }
      } catch {
        // Offline yoki lokal rejimda mavjud kesh yoki zaxira ro'yxat saqlanadi
        const saved = safeGetJson(`${DIGEST_STORAGE_PREFIX}${lang}`, null);
        if (saved) {
          setDigest(saved);
        } else {
          const fallbackNow = Date.now();
          setDigest({
            lang,
            fetchedAt: fallbackNow,
            nextRefreshAt: fallbackNow + NEWS_REFRESH_INTERVAL_MS,
            news: [],
            openProblems: [],
            isLive: false,
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [lang],
  );

  useEffect(() => {
    const saved = safeGetJson(`${DIGEST_STORAGE_PREFIX}${lang}`, null);
    setDigest(saved);
    const isStale =
      !saved ||
      !saved.fetchedAt ||
      Date.now() - Number(saved.fetchedAt) >= NEWS_REFRESH_INTERVAL_MS;
    if (isStale) {
      fetchDigest({ force: false });
    }
  }, [lang, fetchDigest]);

  const newsItems = useMemo(() => {
    if (digest?.news && digest.news.length > 0) {
      return digest.news;
    }
    return FALLBACK_AI_ALGEBRA_NEWS.map((item) => ({
      id: item.id,
      date: item.date,
      tag: item.tag,
      title: item.title[lang] || item.title.uz,
      summary: item.summary[lang] || item.summary.uz,
      formula: item.formula,
      sourceLabel: item.sourceLabel,
      sourceUrl: item.sourceUrl,
    }));
  }, [digest, lang]);

  const discoveredOpenProblems = useMemo(() => {
    const live = Array.isArray(digest?.openProblems) ? digest.openProblems : [];
    const custom = Array.isArray(customProblems) ? customProblems : [];
    return [...custom, ...live];
  }, [digest, customProblems]);

  const hoursRemaining = useMemo(() => {
    if (!digest?.nextRefreshAt) return 48;
    const diffMs = Number(digest.nextRefreshAt) - Date.now();
    if (diffMs <= 0) return 0;
    return Math.ceil(diffMs / (60 * 60 * 1000));
  }, [digest]);

  const handleAskAi = (title, details, formula = '') => {
    const formulaLine = formula ? `\nFormula: $${formula}$` : '';
    const prompt = `Quyidagi ilmiy mavzu / masala haqida talabalar uchun sodda va qiziqarli tushuntirish bering:\n\n**${title}**${formulaLine}\n\n${details}`;
    window.dispatchEvent(new CustomEvent('open-ai-ustoz', { detail: { prompt } }));
  };

  const handleAddCustomProblem = (e) => {
    e.preventDefault();
    if (!draftProblem.title.trim() || !draftProblem.summary.trim()) return;
    const newItem = {
      id: `custom-open-${Date.now()}`,
      isCustom: true,
      isNew: true,
      date: new Date().toISOString().slice(0, 10),
      tag: 'Ustoz qo‘shgan ochiq masala',
      title: draftProblem.title.trim(),
      formula: draftProblem.formula.trim(),
      summary: draftProblem.summary.trim(),
    };
    const next = [newItem, ...customProblems];
    setCustomProblems(next);
    safeSetJson(CUSTOM_OPEN_STORAGE_KEY, next);
    setDraftProblem({ title: '', formula: '', summary: '' });
    setShowAddForm(false);
  };

  const handleDeleteCustomProblem = (id) => {
    const next = customProblems.filter((item) => item.id !== id);
    setCustomProblems(next);
    safeSetJson(CUSTOM_OPEN_STORAGE_KEY, next);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg dark:border-slate-800 sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold tracking-wider text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{L.badge}</span>
            </div>
            <h1
              className={`font-extrabold tracking-tight ${
                projectorMode ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {L.title}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              {L.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 sm:items-end shrink-0">
            <button
              type="button"
              disabled={loading}
              onClick={() => fetchDigest({ force: true })}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-400 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? L.refreshing : L.refreshBtn}</span>
            </button>

            <div className="space-y-0.5 text-left text-xs text-slate-300 sm:text-right">
              <p className="flex items-center gap-1.5 sm:justify-end">
                <Clock className="h-3.5 w-3.5 text-cyan-300" />
                <span>
                  {L.lastUpdated}: <strong>{formatDateTime(digest?.fetchedAt, lang)}</strong>
                </span>
              </p>
              <p className="text-[11px] text-slate-400">
                {L.nextRefresh}:{' '}
                <span className="font-semibold text-amber-300">
                  {hoursRemaining > 0 ? `${hoursRemaining} ${L.hoursLeft}` : L.dueNow}
                </span>{' '}
                · {digest?.isLive && digest?.news?.length > 0 ? L.sourceLive : L.sourceFallback}
              </p>
            </div>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/15 pt-5">
          <button
            type="button"
            onClick={() => setActiveTab('news')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition cursor-pointer ${
              activeTab === 'news'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            <Newspaper className="h-4 w-4" />
            <span>{L.tabNews}</span>
            <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-200">
              {newsItems.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('unsolved')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition cursor-pointer ${
              activeTab === 'unsolved'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            <span>{L.tabUnsolved}</span>
            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-extrabold text-amber-700 dark:text-amber-200">
              {UNSOLVED_PROBLEMS.length + discoveredOpenProblems.length}
            </span>
          </button>
        </div>
      </section>

      {/* TAB 1: AI & Algebra Yangiliklari */}
      {activeTab === 'news' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {newsItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{item.tag}</span>
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {item.date}
                    {item.authors ? ` · ${item.authors}` : ''}
                  </span>
                </div>

                <h2
                  className={`font-extrabold leading-snug text-slate-900 dark:text-white ${
                    projectorMode ? 'text-xl' : 'text-lg'
                  }`}
                >
                  {item.title}
                </h2>

                {item.formula && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/70">
                    <MathTex math={item.formula} block />
                  </div>
                )}

                <div
                  className={`leading-relaxed text-slate-700 dark:text-slate-300 ${
                    projectorMode ? 'text-base' : 'text-sm'
                  }`}
                >
                  <RichMath text={item.summary} />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                {item.sourceUrl ? (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>
                      {item.sourceLabel || L.openSource}
                    </span>
                  </a>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => handleAskAi(item.title, item.summary, item.formula)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-1.5 text-xs font-extrabold text-cyan-800 transition hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 dark:hover:bg-cyan-900/60 cursor-pointer"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>{L.askAi}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* TAB 2: Fanda hali javobi topilmagan misol va masalalar */
        <div className="space-y-8">
          {/* Teacher add form for custom open problem */}
          {isTeacher && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddForm((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm hover:bg-amber-400 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{L.addProblemBtn}</span>
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleAddCustomProblem}
                  className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-800/70 dark:bg-amber-950/30"
                >
                  <input
                    type="text"
                    required
                    value={draftProblem.title}
                    onChange={(e) =>
                      setDraftProblem((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder={L.addTitlePh}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={draftProblem.formula}
                    onChange={(e) =>
                      setDraftProblem((p) => ({ ...p, formula: e.target.value }))
                    }
                    placeholder={L.addFormulaPh}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <textarea
                    rows={3}
                    required
                    value={draftProblem.summary}
                    onChange={(e) =>
                      setDraftProblem((p) => ({ ...p, summary: e.target.value }))
                    }
                    placeholder={L.addSummaryPh}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      {L.saveBtn}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Yangi qo'shilgan ochiq masalalar (arXiv dan har 2 kunda) */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Atom className="h-5 w-5 text-emerald-500" />
              <span>{L.newOpenTitle}</span>
            </h2>

            {discoveredOpenProblems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 text-center text-xs font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                {L.newOpenEmpty}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {discoveredOpenProblems.map((prob) => (
                  <article
                    key={prob.id}
                    className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-slate-900"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                            {prob.tag || 'Ochiq muammo'}
                          </span>
                          {prob.isNew && (
                            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                              {L.newBadge}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {prob.date}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {prob.title}
                      </h3>

                      {prob.formula && (
                        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
                          <MathTex math={prob.formula} block />
                        </div>
                      )}

                      <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        <RichMath text={prob.summary} />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      {prob.sourceUrl ? (
                        <a
                          href={prob.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>{prob.sourceLabel || L.openSource}</span>
                        </a>
                      ) : isTeacher && prob.isCustom ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomProblem(prob.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>O&apos;chirish</span>
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => handleAskAi(prob.title, prob.summary, prob.formula)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-1.5 text-xs font-extrabold text-cyan-800 hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 cursor-pointer"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        <span>{L.askAi}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Fanda hali javobi topilmagan klassik muammolar */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Award className="h-5 w-5 text-amber-500" />
              <span>{L.classicOpenTitle}</span>
            </h2>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {UNSOLVED_PROBLEMS.map((prob) => {
                const titleText = prob.title[lang] || prob.title.uz;
                const summaryText = prob.summary[lang] || prob.summary.uz;
                const whyText = prob.whyImportant[lang] || prob.whyImportant.uz;
                const statusText = prob.status[lang] || prob.status.uz;
                const topicMeta = TOPICS.find((tp) => tp.id === prob.topicRefId);

                return (
                  <article
                    key={prob.id}
                    className="flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-5 shadow-sm dark:border-amber-900/50 dark:bg-slate-900"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-extrabold text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                          <HelpCircle className="h-3.5 w-3.5" />
                          <span>{statusText}</span>
                        </span>
                        <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                          {prob.prize}
                        </span>
                      </div>

                      <h3
                        className={`font-extrabold text-slate-900 dark:text-white ${
                          projectorMode ? 'text-xl' : 'text-lg'
                        }`}
                      >
                        {titleText}
                      </h3>

                      <div className="overflow-x-auto rounded-xl border border-indigo-200/80 bg-indigo-50/50 px-3.5 py-2.5 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                        <MathTex math={prob.formula} block />
                      </div>

                      <p
                        className={`leading-relaxed text-slate-700 dark:text-slate-300 ${
                          projectorMode ? 'text-base' : 'text-sm'
                        }`}
                      >
                        {summaryText}
                      </p>

                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white">
                          {L.whyImportant}:{' '}
                        </strong>
                        {whyText}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                      {topicMeta && onSelectTopic ? (
                        <button
                          type="button"
                          onClick={() => onSelectTopic(topicMeta.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>
                            {L.relatedTopic}: {getTopicNumber(topicMeta)}-mavzu
                          </span>
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">
                          {prob.year}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleAskAi(titleText, summaryText, prob.formula)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-1.5 text-xs font-extrabold text-cyan-800 hover:bg-cyan-100 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200 cursor-pointer"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        <span>{L.askAi}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
