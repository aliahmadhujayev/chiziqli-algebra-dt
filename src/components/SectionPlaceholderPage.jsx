import { ArrowLeft, Award, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { TOPICS } from '../data/topics';
import { useLanguage } from '../context/LanguageContext';
import { useProgress } from '../utils/progressStore';

export default function SectionPlaceholderPage({
  viewId,
  title,
  descriptionKey,
  icon: Icon,
  onSelectHome,
  onSelectTopic,
}) {
  const { t } = useLanguage();
  const progress = useProgress();
  const completedCount = Object.keys(progress.completedTopics || {}).length;
  const mistakesCount = (progress.mistakes || []).length;

  return (
    <div className="lesson-surface space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {Icon && <Icon className="h-7 w-7" />}
            </div>
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t('pages.underConstructionBadge', 'Keyingi bosqichda faollashadi')}</span>
              </span>
              <h1 className="lesson-title text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                {title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                {t(descriptionKey)}
              </p>
            </div>
          </div>

          <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {progress.role === 'teacher'
              ? t('header.teacherRole', "O'qituvchi")
              : t('header.studentRole', "O'quvchi")}
          </span>
        </div>

        {/* Jonli Progress Store statistikasi */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <Award className="h-6 w-6 text-amber-500" />
            <div>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {progress.xp} XP
              </p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('pages.xpLabel', 'Jami XP')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {completedCount} / {TOPICS.length}
              </p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('pages.completedLabel', 'Tugatilgan mavzular')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
            <AlertCircle className="h-6 w-6 text-rose-500" />
            <div>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {mistakesCount}
              </p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('pages.mistakesLabel', 'Qayd etilgan xatolar')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onSelectHome}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('pages.backToHome', 'Bosh sahifaga qaytish')}</span>
          </button>

          {viewId === 'knowledge-map' && (
            <button
              type="button"
              onClick={() => onSelectTopic(16)}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <span>16-mavzu: Fazoda tekisliklar →</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
