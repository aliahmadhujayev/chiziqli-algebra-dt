import { useState } from 'react';
import { Sparkles, HelpCircle, CheckCircle2, ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { MathTex, RichMath } from './MathTex';
import { useTopic } from './TopicLayout';
import { getTopicNumber } from '../data/topics';

/**
 * AI Ustoz bo'limi uchun qadamma-qadam o'rgatuvchi kartochkalar va interaktiv savol-javob bloki
 */
export function TeachingSteps({ title = "AI Ustoz qadamma-qadam o'rgatadi", steps = [] }) {
  const { topic } = useTopic();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-indigo-950 dark:text-indigo-100">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <h4 className="text-base font-extrabold sm:text-lg">{title}</h4>
        </div>
        <div className="flex items-center gap-2">
          {topic && (
            <span className="rounded-lg bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {getTopicNumber(topic)}-mavzu
            </span>
          )}
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent('open-ai-ustoz', {
                  detail: {
                    prompt: topic
                      ? `${getTopicNumber(topic)}-mavzu (${topic.title}) bo'yicha ushbu yechimni qo'shimcha tushuntirib bering.`
                      : '',
                  },
                }),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200 dark:hover:bg-indigo-900"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>AI Ustoz bilan jonli muhokama</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-indigo-200/90 bg-white p-4 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900/80 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                  step.isCheck
                    ? 'bg-emerald-600 text-white dark:bg-emerald-500'
                    : 'bg-indigo-600 text-white dark:bg-indigo-500'
                }`}
              >
                {step.isCheck ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
              </span>

              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white sm:text-base">
                  <RichMath text={step.title} />
                </p>
                {step.explanation && (
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    <RichMath text={step.explanation} />
                  </p>
                )}
                {step.tex && (
                  <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100">
                    <MathTex math={step.tex} block />
                  </div>
                )}
                {step.texLines && step.texLines.length > 0 && (
                  <div className="space-y-1.5 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100">
                    {step.texLines.map((line, lIdx) => (
                      <MathTex key={lIdx} math={line} block />
                    ))}
                  </div>
                )}
                {step.math && !step.tex && !step.texLines && (
                  <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-100">
                    <RichMath text={step.math} />
                  </div>
                )}
                {step.content && <div className="pt-1">{step.content}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AiAskPills({ faqs = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!faqs || faqs.length === 0) return null;

  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/60 dark:bg-sky-950/30 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-sky-950 dark:text-sky-100">
        <HelpCircle className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
        <h4 className="text-sm font-extrabold sm:text-base">
          Tushunmovchilik bormi? AI Ustozdan so&apos;rang:
        </h4>
      </div>

      <div className="space-y-2">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-sky-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-bold text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60"
              >
                <span>
                  <RichMath text={item.q} />
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                )}
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  <RichMath text={item.a} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
