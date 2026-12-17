import {
  Home,
  Sigma,
  Activity,
  GraduationCap,
  Map,
  Calculator,
  PenTool,
  Trophy,
  FlaskConical,
  ClipboardList,
  Newspaper,
  BarChart3,
  X,
} from 'lucide-react';
import { SECTIONS, TOPICS } from '../data/topics';
import StatusBadge from './StatusBadge';
import { useLanguage } from '../context/LanguageContext';

const MAIN_NAV_ITEMS = [
  { id: 'home', labelKey: 'nav.home', icon: Home },
  { id: 'knowledge-map', labelKey: 'nav.knowledgeMap', icon: Map },
  { id: 'calculator', labelKey: 'nav.calculator', icon: Calculator },
  { id: 'board', labelKey: 'nav.board', icon: PenTool },
  { id: 'arena', labelKey: 'nav.arena', icon: Trophy },
  { id: 'lab', labelKey: 'nav.lab', icon: FlaskConical },
  { id: 'independent-work', labelKey: 'nav.independentWork', icon: ClipboardList },
  { id: 'news', labelKey: 'nav.news', icon: Newspaper },
  { id: 'analytics', labelKey: 'nav.analytics', icon: BarChart3 },
];

export default function Sidebar({
  activeView,
  onSelectHome,
  onSelectTopic,
  onNavigateView,
  projectorMode,
  mobileOpen = false,
  onCloseMobile = () => {},
}) {
  const { t } = useLanguage();

  if (projectorMode) {
    return null;
  }

  const handleNavClick = (viewId) => {
    if (viewId === 'home') {
      onSelectHome();
    } else {
      onNavigateView(viewId);
    }
    onCloseMobile();
  };

  const handleTopicClick = (topicId) => {
    onSelectTopic(topicId);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}
      <aside
        className={`print:hidden fixed inset-y-0 left-0 z-50 flex h-screen w-72 max-w-[85vw] shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-out dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:z-auto lg:w-72 lg:translate-x-0 xl:w-80 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
        aria-label="Asosiy navigatsiya menyusi"
      >
      {/* Tepasida sarlavha */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm dark:bg-indigo-500">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t('app.brandTitle', 'Chiziqli Algebra & DT')}
            </h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('app.brandSubtitle', 'Interaktiv vizual darslik')}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 lg:hidden"
          aria-label="Menyuni yopish"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

        {/* Skroll qilinadigan qism: Asosiy bo'limlar + Darslar */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {/* Tepada ixcham Asosiy bo'limlar */}
          <div className="space-y-1">
            <p className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {t('nav.mainSectionsLabel', "Asosiy bo'limlar")}
            </p>
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm dark:bg-indigo-500'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{t(item.labelKey)}</span>
                </button>
              );
            })}
          </div>

          {/* 1-bo'lim va 2-bo'lim darslari */}
          <nav className="space-y-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            {SECTIONS.map((section) => {
              const sectionTopics = TOPICS.filter((topic) => topic.sectionId === section.id);
              const SectionIcon = section.number === 1 ? Sigma : Activity;

              return (
                <div key={section.id} className="space-y-1.5">
                  <div className="flex items-center gap-2 px-2.5 py-1">
                    <SectionIcon
                      className={`h-4 w-4 shrink-0 ${
                        section.number === 1
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {section.title}
                    </h2>
                  </div>

                  <ul className="space-y-1">
                    {sectionTopics.map((topic) => {
                      const isActive = activeView === topic.id;
                      return (
                        <li key={topic.id}>
                          <button
                            type="button"
                            onClick={() => handleTopicClick(topic.id)}
                            className={`group flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-all ${
                              isActive
                                ? 'bg-indigo-50 font-semibold text-indigo-900 ring-1 ring-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-100 dark:ring-indigo-700'
                                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                            }`}
                          >
                            <div className="flex min-w-0 items-start gap-2.5">
                              <span
                                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                  isActive
                                    ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                                    : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-slate-700'
                                }`}
                              >
                                {topic.number ?? topic.id}
                              </span>
                              <span className="line-clamp-2 leading-normal">{topic.title}</span>
                            </div>
                            <div className="shrink-0 pt-0.5">
                              <StatusBadge status={topic.status} compact />
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Pastki qism: Rasmiy muallif ma'lumotlari */}
        <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900/90">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            QO&apos;QON UNIVERSITETI
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
            <span>Tuzuvchi: F.Sh.Borotov,</span>
            <span className="inline-flex items-center rounded-full border border-amber-400/70 bg-gradient-to-r from-amber-100 to-sky-100 px-2 py-0.5 text-[10px] font-black tracking-wide text-amber-900 dark:border-amber-400/50 dark:from-amber-500/20 dark:to-sky-500/20 dark:text-amber-200">
              PhD
            </span>
          </div>
        <p className="mt-1.5 text-[11px] leading-relaxed font-medium text-slate-600 dark:text-slate-400">
          Raqamli texnologiyalar va matematika kafedrasi katta o&apos;qituvchisi
        </p>
      </div>
    </aside>
    </>
  );
}
