import {
  ArrowRight,
  BookOpen,
  Layers,
  Activity,
  Sigma,
  Sparkles,
  CheckSquare,
  Box,
  Calculator,
  Compass,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { SECTIONS, TOPICS, TOPIC_STATUS, getTopicNumber } from '../data/topics';
import StatusBadge from './StatusBadge';
import { RichMath } from './MathTex';
import { useLanguage } from '../context/LanguageContext';
import { useProgress } from '../utils/progressStore';
import { usePlatformSettings } from '../utils/platformSettings';

export default function Dashboard({ onSelectTopic, projectorMode }) {
  const readyCount = TOPICS.filter((tItem) => tItem.status === TOPIC_STATUS.READY).length;
  const { t } = useLanguage();
  const progress = useProgress();
  const { aiTabEnabled } = usePlatformSettings();

  const completedCount = Object.keys(progress.completedTopics || {}).length;
  const progressPct = Math.round((completedCount / TOPICS.length) * 100);
  const quizEntries = Object.values(progress.quizResults || {});
  const avgQuizPct = quizEntries.length
    ? Math.round(quizEntries.reduce((s, r) => s + (r.percentage || 0), 0) / quizEntries.length)
    : 0;

  const levelBadge =
    avgQuizPct >= 80
      ? { label: 'Yuqori', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' }
      : avgQuizPct >= 50
        ? { label: "O'rta", cls: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200' }
        : { label: "Boshlang'ich", cls: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' };

  const weakFormulas = [];
  const seenTags = new Set();
  for (const m of progress.mistakes || []) {
    const tag = m.conceptTag || m.topicTitle;
    if (tag && !seenTags.has(tag)) {
      seenTags.add(tag);
      weakFormulas.push({ tag, formula: m.formula || '' });
    }
    if (weakFormulas.length >= 3) break;
  }

  const weakTopic = TOPICS.find(
    (tp) => progress.quizResults?.[tp.id] && progress.quizResults[tp.id].percentage < 80,
  );
  const nextUnfinished = TOPICS.find((tp) => !progress.completedTopics?.[tp.id]);
  const recommendedTopic = weakTopic || nextUnfinished || TOPICS[0];

  return (
    <div className="lesson-surface space-y-5 sm:space-y-8">
      {/* Individual ta'lim paneli */}
      <section className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-white to-emerald-50/60 p-4 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/40 dark:via-slate-900 dark:to-emerald-950/20 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                <Compass className="h-3.5 w-3.5" />
                <span>Individual ta&apos;lim paneli</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${levelBadge.cls}`}>
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Bilim darajasi: {levelBadge.label}</span>
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {progress.xp || 0} XP
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="h-2.5 flex-1 max-w-md overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                {completedCount}/{TOPICS.length} mavzu ({progressPct}%)
              </span>
            </div>

            {weakFormulas.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
                <span className="inline-flex items-center gap-1 font-bold text-rose-700 dark:text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>Takrorlash zarur:</span>
                </span>
                {weakFormulas.map((wf, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 dark:border-rose-900/50 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <span>{wf.tag}</span>
                    {wf.formula && (
                      <span className="text-xs text-indigo-700 dark:text-indigo-300">
                        <RichMath text={wf.formula} />
                      </span>
                    )}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Test va generator mashqlarini yeching — zaif formulalar va shaxsiy tavsiyalar shu yerda shakllanadi.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectTopic(recommendedTopic.id)}
            className="flex shrink-0 items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-white px-5 py-3.5 text-left shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-indigo-800 dark:bg-slate-900 dark:hover:border-indigo-600"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Tavsiya etilgan keyingi mavzu
              </p>
              <p className="mt-1 text-sm font-extrabold leading-normal text-slate-900 dark:text-white">
                {getTopicNumber(recommendedTopic)}. {recommendedTopic.title}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          </button>
        </div>
      </section>
      {/* Fan haqida qisqa ma'lumot */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-2.5 sm:space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{t('app.platformBadge', "O'quv platformasi")}</span>
            </div>

            <h1 className="lesson-title text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
              {t('app.heroTitle', 'Chiziqli algebra va differensial tenglamalar')}
            </h1>

            <p className="lesson-subtitle text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              {t('app.heroSubtitle')}
            </p>
          </div>

          {/* Qisqa statistika */}
          <div className="grid shrink-0 grid-cols-3 gap-2 sm:gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-center dark:border-slate-800 dark:bg-slate-800/60 sm:px-4 sm:py-3">
              <p className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {TOPICS.length}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t('app.totalTopics', 'Jami mavzu')}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-center dark:border-slate-800 dark:bg-slate-800/60 sm:px-4 sm:py-3">
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {SECTIONS.length}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t('app.mainSections', "Asosiy bo'lim")}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-center dark:border-slate-800 dark:bg-slate-800/60 sm:px-4 sm:py-3">
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {readyCount}
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t('app.readyLessons', 'Tayyor dars')}
              </p>
            </div>
          </div>
        </div>

        {/* O'quv bosqichlari haqida qisqa eslatma */}
        <div
          className={`mt-5 grid grid-cols-2 gap-2 border-t border-slate-200 pt-5 dark:border-slate-800 sm:mt-6 sm:pt-6 sm:gap-2.5 lg:grid-cols-3 ${
            aiTabEnabled ? 'xl:grid-cols-5' : 'xl:grid-cols-4'
          }`}
        >
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-slate-800/50 sm:gap-2.5 sm:px-3 sm:py-2.5">
            <BookOpen className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span className="text-[11px] sm:text-xs font-bold leading-snug text-slate-800 dark:text-slate-200">
              {t('topicLayout.tabExplanation', '1. Nazariya & Video')}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-slate-800/50 sm:gap-2.5 sm:px-3 sm:py-2.5">
            <Box className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span className="text-[11px] sm:text-xs font-bold leading-snug text-slate-800 dark:text-slate-200">
              {t('topicLayout.tabVisual', '2. 2D / 3D Laboratoriya')}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-slate-800/50 sm:gap-2.5 sm:px-3 sm:py-2.5">
            <Calculator className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="text-[11px] sm:text-xs font-bold leading-snug text-slate-800 dark:text-slate-200">
              {t('topicLayout.tabPractice', '3. Masalalar & Generator')}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-slate-800/50 sm:gap-2.5 sm:px-3 sm:py-2.5">
            <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[11px] sm:text-xs font-bold leading-snug text-slate-800 dark:text-slate-200">
              {t('topicLayout.tabQuiz', '4. Test & Diagnostika')}
            </span>
          </div>
          {aiTabEnabled && (
            <div className="col-span-2 sm:col-span-1 flex items-center gap-2 rounded-xl bg-slate-50 px-2.5 py-2 dark:bg-slate-800/50 sm:gap-2.5 sm:px-3 sm:py-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
              <span className="text-[11px] sm:text-xs font-bold leading-snug text-slate-800 dark:text-slate-200">
                {t('topicLayout.tabAi', '5. ✨ AI Ustoz (Kalkulyator)')}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 2 ta bo'lim bo'yicha kartochkalar */}
      <div className="space-y-5 sm:space-y-8">
        {SECTIONS.map((section) => {
          const sectionTopics = TOPICS.filter((topic) => topic.sectionId === section.id);
          const isAlgebra = section.number === 1;
          const SectionIcon = isAlgebra ? Sigma : Activity;

          return (
            <section
              key={section.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7"
            >
              {/* Bo'lim sarlavhasi */}
              <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      isAlgebra
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    <SectionIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                      {section.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
                      {section.description}
                    </p>
                  </div>
                </div>

                <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:self-center">
                  <Layers className="h-4 w-4" />
                  <span>{sectionTopics.length} {t('app.topicsCountSuffix', 'ta mavzu')}</span>
                </div>
              </div>

              {/* Mavzular kartochkalari */}
              <div
                className={`grid gap-4 ${
                  projectorMode
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                }`}
              >
                {sectionTopics.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onSelectTopic(topic.id)}
                    className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-white hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-500 dark:hover:bg-slate-800/80 sm:p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2.5 text-sm font-extrabold ${
                            isAlgebra
                              ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                              : 'bg-emerald-600 text-white dark:bg-emerald-500'
                          }`}
                        >
                          {topic.number ?? topic.id}-mavzu
                        </span>
                        <StatusBadge status={topic.status} />
                      </div>

                      <h3 className="text-base font-bold leading-normal text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300 sm:text-lg">
                        {topic.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {topic.shortDesc}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-sm font-semibold text-indigo-600 dark:border-slate-700/70 dark:text-indigo-400">
                      <span>{t('app.openTopic', 'Mavzuni ochish')}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Rasmiy universitet va muallif bloki (Footer) */}
      <footer className="rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
              QO&apos;QON UNIVERSITETI
            </p>
            <div className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <span>Tuzuvchi: F.Sh.Borotov,</span>
              <span className="inline-flex items-center rounded-full border border-amber-400/70 bg-gradient-to-r from-amber-100 to-sky-100 px-2.5 py-0.5 text-xs font-black tracking-wide text-amber-900 dark:border-amber-400/50 dark:from-amber-500/20 dark:to-sky-500/20 dark:text-amber-200">
                PhD
              </span>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Raqamli texnologiyalar va matematika kafedrasi katta o&apos;qituvchisi
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            Interaktiv vizual o&apos;quv darslik • {TOPICS.length} ta mavzu
          </div>
        </div>
      </footer>
    </div>
  );
}
