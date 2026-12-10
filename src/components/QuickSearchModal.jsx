import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, BookOpen, Compass, ArrowRight } from 'lucide-react';
import { SECTIONS, TOPICS, getTopicNumber } from '../data/topics';
import { TOPIC_EXTRAS } from '../data/topicExtras';
import { useLanguage } from '../context/LanguageContext';

export default function QuickSearchModal({ isOpen, onClose, onSelectTopic, onNavigateView, navItems = [] }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedPages = navItems
      .filter((item) => !q || item.label.toLowerCase().includes(q) || item.id.toLowerCase().includes(q))
      .map((item) => ({
        kind: 'page',
        id: `page-${item.id}`,
        viewId: item.id,
        title: item.label,
        subtitle: t('nav.mainSectionsLabel', "Asosiy bo'limlar"),
      }));

    const matchedTopics = TOPICS.map((topic) => {
      const section = SECTIONS.find((s) => s.id === topic.sectionId);
      const bank = TOPIC_EXTRAS[topic.id]?.formulaBank || [];
      const bankText = bank.map((f) => `${f.title} ${f.formula} ${f.rule}`).join(' ');
      const num = getTopicNumber(topic);
      const haystack = `${topic.id} ${num} ${num}-mavzu ${topic.title} ${topic.shortDesc} ${section?.title || ''} ${bankText}`.toLowerCase();
      if (q && !haystack.includes(q)) return null;

      const matchedFormula = q
        ? bank.find((f) => `${f.title} ${f.formula} ${f.rule}`.toLowerCase().includes(q))
        : null;

      return {
        kind: 'topic',
        id: `topic-${topic.id}`,
        topicId: topic.id,
        title: `${num}. ${topic.title}`,
        subtitle: matchedFormula
          ? `Formula: ${matchedFormula.title} — ${matchedFormula.rule}`
          : `${section?.shortTitle || ''} — ${topic.shortDesc}`,
      };
    }).filter(Boolean);

    return [...matchedPages, ...matchedTopics].slice(0, q ? 16 : 24);
  }, [query, navItems, t]);

  if (!isOpen) return null;

  const handleChoose = (item) => {
    if (item.kind === 'topic') {
      onSelectTopic(item.topicId);
    } else {
      onNavigateView(item.viewId);
    }
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      handleChoose(results[0]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/60 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('header.searchTitle', 'Mavzular va bo‘limlarni qidirish (Ctrl+K)')}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('header.searchModalPlaceholder', "Mavzu nomi, formula yoki bo'limni yozing...")}
            className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder-slate-400 outline-none dark:text-white sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Yopish"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
              {t('header.searchEmpty', "Mos natija topilmadi. Boshqa so'z kiriting.")}
            </p>
          ) : (
            <ul className="space-y-1">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleChoose(item)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {item.kind === 'topic' ? (
                          <BookOpen className="h-4 w-4" />
                        ) : (
                          <Compass className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
          <span>{t('header.searchHint', 'Mavzuni ochish uchun bosing yoki Esc bosing')}</span>
          <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-slate-600 dark:bg-slate-900">
            Ctrl+K
          </kbd>
        </div>
      </div>
    </div>
  );
}
