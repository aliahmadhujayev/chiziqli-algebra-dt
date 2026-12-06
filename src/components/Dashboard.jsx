import {
  ArrowRight,
  BookOpen,
  Layers,
  Activity,
  Sigma,
  Sparkles,
  CheckSquare,
  Eye,
} from 'lucide-react';
import { SECTIONS, TOPICS, TOPIC_STATUS } from '../data/topics';
import StatusBadge from './StatusBadge';

export default function Dashboard({ onSelectTopic, projectorMode }) {
  const readyCount = TOPICS.filter((t) => t.status === TOPIC_STATUS.READY).length;

  return (
    <div className="lesson-surface space-y-8">
      {/* Fan haqida qisqa ma'lumot */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
              <BookOpen className="h-3.5 w-3.5" />
              <span>O&apos;quv platformasi</span>
            </div>

            <h1 className="lesson-title text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
              Chiziqli algebra va differensial tenglamalar
            </h1>

            <p className="lesson-subtitle text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Talabalar va o&apos;qituvchilar uchun mo&apos;ljallangan interaktiv vizual darslik. Har
              bir mavzu sodda nazariya, bosqichma-bosqich vizual tushuntirish, tezkor mini-test va
              interaktiv kalkulyator yordamida o&apos;zlashtiriladi.
            </p>
          </div>

          {/* Qisqa statistika */}
          <div className="grid shrink-0 grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {TOPICS.length}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Jami mavzu
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {SECTIONS.length}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Asosiy bo&apos;lim
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {readyCount}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Tayyor dars
              </p>
            </div>
          </div>
        </div>

        {/* 4 ta o'quv bosqichi haqida qisqa eslatma */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 dark:border-slate-800 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/50">
            <BookOpen className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              1. Sodda tushuntirish
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/50">
            <Eye className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              2. Vizual qadamlar
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/50">
            <CheckSquare className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              3. Mini-test
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/50">
            <Sparkles className="h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              4. AI Ustoz (Kalkulyator)
            </span>
          </div>
        </div>
      </section>

      {/* 2 ta bo'lim bo'yicha kartochkalar */}
      <div className="space-y-8">
        {SECTIONS.map((section) => {
          const sectionTopics = TOPICS.filter((topic) => topic.sectionId === section.id);
          const isAlgebra = section.number === 1;
          const SectionIcon = isAlgebra ? Sigma : Activity;

          return (
            <section
              key={section.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7"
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
                  <span>{sectionTopics.length} ta mavzu</span>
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
                          {topic.id}-mavzu
                        </span>
                        <StatusBadge status={topic.status} />
                      </div>

                      <h3 className="text-base font-bold leading-snug text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300 sm:text-lg">
                        {topic.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {topic.shortDesc}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-sm font-semibold text-indigo-600 dark:border-slate-700/70 dark:text-indigo-400">
                      <span>Mavzuni ochish</span>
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
