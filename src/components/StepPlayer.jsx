import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { RichMath } from './MathTex';

export default function StepPlayer({ steps, title = 'Bosqichma-bosqich vizual yechim' }) {
  const [stepIdx, setStepIdx] = useState(0);

  if (!steps || steps.length === 0) return null;

  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            {title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {safeIdx + 1}-qadam / {steps.length}: <RichMath text={current.title} />
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            disabled={safeIdx === 0}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            title="Boshiga qaytish"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Boshidan</span>
          </button>

          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            disabled={safeIdx === 0}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Oldingi</span>
          </button>

          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
            disabled={safeIdx === steps.length - 1}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <span>Keyingi</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Qadam indikatorlari */}
      <div className="flex flex-wrap gap-2">
        {steps.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setStepIdx(idx)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              idx === safeIdx
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : idx < safeIdx
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {idx + 1}. <RichMath text={s.shortTitle || s.title} />
          </button>
        ))}
      </div>

      {/* Qadam mazmuni */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:p-6">
        <h4 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
          <RichMath text={current.title} />
        </h4>
        {current.description && (
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
            <RichMath text={current.description} />
          </p>
        )}
        <div className="mt-4">{current.render ? current.render() : current.content}</div>
      </div>
    </div>
  );
}
