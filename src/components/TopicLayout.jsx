import { createContext, useContext, useEffect, useState } from 'react';
import {
  BookOpen,
  Box,
  Calculator,
  CheckSquare,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Construction,
  Bot,
} from 'lucide-react';
import { SECTIONS, TOPICS, getTopicNumber } from '../data/topics';
import StatusBadge from './StatusBadge';
import TopicVideoBlock from './TopicVideoBlock';
import TopicPracticeTab from './TopicPracticeTab';
import MathLab3D from './MathLab3D';
import MathExperimentsPanel from './MathExperimentsPanel';
import { useLanguage } from '../context/LanguageContext';
import { markTopicVisited } from '../utils/progressStore';
import { usePlatformSettings } from '../utils/platformSettings';

export const TopicContext = createContext({
  topic: null,
  activeTabId: 'explanation',
  setActiveTabId: () => {},
});

export function useTopic() {
  return useContext(TopicContext);
}

export const TOPIC_TABS = [
  {
    id: 'explanation',
    label: '1. Nazariya & Video',
    icon: BookOpen,
    placeholderHint:
      "Bu bo'limda mavzuning asosiy tushunchalari, ta'riflari va video ma'ruza konspekti beriladi.",
  },
  {
    id: 'visual',
    label: '2. 2D / 3D Laboratoriya',
    icon: Box,
    placeholderHint:
      "Bu bo'limda masalani yechish jarayoni 2D/3D grafiklar va interaktiv laboratoriya ko'rinishida beriladi.",
  },
  {
    id: 'practice',
    label: '3. Masalalar & Generator',
    icon: Calculator,
    placeholderHint:
      "Bu bo'limda oson, o'rta va qiyin masalalar bazasi hamda avtomatik topshiriq generatori joylashadi.",
  },
  {
    id: 'quiz',
    label: '4. Test & Diagnostika',
    icon: CheckSquare,
    placeholderHint:
      "Bu bo'limda mashq testi, imtihon rejimi va xatolarni aniqlash diagnostikasi joylashadi.",
  },
  {
    id: 'ai',
    label: '5. ✨ AI Ustoz (Kalkulyator)',
    icon: Sparkles,
    placeholderHint:
      "Bu bo'limda o'zingizning misollaringizni kiritib, qadamma-qadam yechim va AI tushuntirish olishingiz mumkin.",
  },
];

function DefaultPlaceholder({ topic, activeTab }) {
  const TabIcon = activeTab.icon;

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-800/30 sm:py-20">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
        <Construction className="h-8 w-8" />
      </div>

      <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-slate-200/80 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        <TabIcon className="h-3.5 w-3.5" />
        <span>{activeTab.label}</span>
      </span>

      <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
        Bu mavzu tez orada to&apos;ldiriladi
      </h3>

      <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
        <strong className="text-slate-800 dark:text-slate-200">{topic.title}</strong> mavzusining{' '}
        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
          &ldquo;{activeTab.label}&rdquo;
        </span>{' '}
        qismi hozircha tayyorlanmoqda.
      </p>

      <p className="mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
        {activeTab.placeholderHint}
      </p>
    </div>
  );
}

export default function TopicLayout({
  topic,
  onSelectTopic,
  tabsContent = {},
  children,
}) {
  const [activeTabId, setActiveTabId] = useState(TOPIC_TABS[0].id);
  const { t } = useLanguage();
  const { aiTabEnabled } = usePlatformSettings();

  useEffect(() => {
    if (topic?.id) {
      markTopicVisited(topic.id);
    }
  }, [topic?.id]);

  useEffect(() => {
    if (!aiTabEnabled && activeTabId === 'ai') {
      setActiveTabId(TOPIC_TABS[0].id);
    }
  }, [aiTabEnabled, activeTabId]);

  if (!topic) {
    return null;
  }

  const allLocalizedTabs = [
    { ...TOPIC_TABS[0], label: t('topicLayout.tabExplanation', TOPIC_TABS[0].label) },
    { ...TOPIC_TABS[1], label: t('topicLayout.tabVisual', TOPIC_TABS[1].label) },
    { ...TOPIC_TABS[2], label: t('topicLayout.tabPractice', TOPIC_TABS[2].label) },
    { ...TOPIC_TABS[3], label: t('topicLayout.tabQuiz', TOPIC_TABS[3].label) },
    { ...TOPIC_TABS[4], label: t('topicLayout.tabAi', TOPIC_TABS[4].label) },
  ];
  const localizedTabs = aiTabEnabled
    ? allLocalizedTabs
    : allLocalizedTabs.filter((tab) => tab.id !== 'ai');

  const effectiveTabId = !aiTabEnabled && activeTabId === 'ai' ? TOPIC_TABS[0].id : activeTabId;

  const section = SECTIONS.find((s) => s.id === topic.sectionId);
  const currentIndex = TOPICS.findIndex((tItem) => tItem.id === topic.id);
  const prevTopic = currentIndex > 0 ? TOPICS[currentIndex - 1] : null;
  const nextTopic = currentIndex < TOPICS.length - 1 ? TOPICS[currentIndex + 1] : null;
  const activeTab = localizedTabs.find((tab) => tab.id === effectiveTabId) || localizedTabs[0];

  const renderTabContent = () => {
    if (effectiveTabId === 'practice') {
      const customPractice = tabsContent.practice;
      if (customPractice) {
        return typeof customPractice === 'function'
          ? customPractice({ topic, activeTab })
          : customPractice;
      }
      return <TopicPracticeTab topic={topic} />;
    }

    const customContent = tabsContent[effectiveTabId];
    if (customContent) {
      const rendered =
        typeof customContent === 'function' ? customContent({ topic, activeTab }) : customContent;

      if (effectiveTabId === 'explanation') {
        return (
          <>
            {rendered}
            <TopicVideoBlock topic={topic} />
          </>
        );
      }

      if (effectiveTabId === 'visual') {
        return (
          <div className="space-y-8">
            {rendered}
            <div className="space-y-6 border-t border-slate-200 pt-6 dark:border-slate-800">
              <MathLab3D topicId={topic.id} />
              <MathExperimentsPanel topicId={topic.id} />
            </div>
          </div>
        );
      }

      if (effectiveTabId === 'ai') {
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50 px-4 py-3.5 dark:border-violet-900/60 dark:from-violet-950/50 dark:to-indigo-950/40">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {getTopicNumber(topic)}-mavzu bo&apos;yicha jonli AI Ustoz
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Savol yozing, ovozda so&apos;rang yoki daftardagi masalani suratga olib yuklang.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent('open-ai-ustoz', {
                      detail: {
                        prompt: `${topic.title} mavzusi bo'yicha asosiy formulalarni sodda misol bilan tushuntirib bering.`,
                      },
                    }),
                  )
                }
                className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-violet-700"
              >
                AI Ustozni ochish →
              </button>
            </div>
            {rendered}
          </div>
        );
      }

      return rendered;
    }

    if (children) {
      return children;
    }
    return <DefaultPlaceholder topic={topic} activeTab={activeTab} />;
  };

  return (
    <TopicContext.Provider value={{ topic, activeTabId, setActiveTabId }}>
    <div className="lesson-surface space-y-4 sm:space-y-6">
      {/* Mavzu sarlavhasi kartochkasi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1 text-sm font-extrabold text-white dark:bg-indigo-500">
              {getTopicNumber(topic)}{t('topicLayout.topicLabel', '-mavzu')}
            </span>
            {section && (
              <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {section.title}
              </span>
            )}
          </div>
          <StatusBadge status={topic.status} />
        </div>

        <h1 className="lesson-title mt-3 sm:mt-4 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {topic.title}
        </h1>

        <p className="lesson-subtitle mt-1.5 sm:mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
          {topic.shortDesc}
        </p>

        {/* Mavzu ichidagi tablar */}
        <div
          className={`mt-4 sm:mt-6 flex gap-2 overflow-x-auto pb-1.5 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3 ${
            aiTabEnabled ? 'xl:grid-cols-5' : 'xl:grid-cols-4'
          }`}
          role="tablist"
          aria-label="Mavzu bo'limlari"
        >
          {localizedTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = effectiveTabId === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTabId(tab.id)}
                className={`lesson-tab-btn shrink-0 sm:shrink flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-bold whitespace-nowrap transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm dark:border-indigo-500 dark:bg-indigo-500'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tanlangan tab mazmuni */}
      <section
        role="tabpanel"
        aria-label={activeTab.label}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7"
      >
        {renderTabContent()}
      </section>

      {/* Oldingi va keyingi mavzularga o'tish */}
      {onSelectTopic && (
        <nav
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          aria-label="Mavzular bo'yicha o'tish"
        >
          {prevTopic ? (
            <button
              type="button"
              onClick={() => onSelectTopic(prevTopic.id)}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t('topicLayout.prevTopic', 'Oldingi mavzu')}
                </p>
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {getTopicNumber(prevTopic)}. {prevTopic.title}
                </p>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextTopic && (
            <button
              type="button"
              onClick={() => onSelectTopic(nextTopic.id)}
              className="flex items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-right transition-colors hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600 dark:hover:bg-slate-800"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t('topicLayout.nextTopic', 'Keyingi mavzu')}
                </p>
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {getTopicNumber(nextTopic)}. {nextTopic.title}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" />
            </button>
          )}
        </nav>
      )}
    </div>
    </TopicContext.Provider>
  );
}
