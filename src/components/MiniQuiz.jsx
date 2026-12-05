import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { RichMath } from './MathTex';

export default function MiniQuiz({ questions, title = "Mavzu bo'yicha mini-test" }) {
  const [answers, setAnswers] = useState({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0,
  );
  const allAnswered = answeredCount === questions.length;

  const handleSelect = (qIdx, optIdx) => {
    if (answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            {title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Har bir savolda to&apos;g&apos;ri javobni tanlang — izoh darhol ko&apos;rsatiladi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-bold text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
            <Award className="h-4 w-4" />
            <span>
              Natija: {correctCount} / {questions.length}
            </span>
          </div>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Qayta ishlash</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const selected = answers[qIdx];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={qIdx}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:p-5"
            >
              <p className="font-bold text-slate-900 dark:text-white">
                {qIdx + 1}. <RichMath text={q.question} />
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  const isThisCorrect = q.correctIndex === optIdx;

                  let btnStyle =
                    'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500';

                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
                    } else if (isThisSelected) {
                      btnStyle =
                        'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
                    } else {
                      btnStyle =
                        'border-slate-200 bg-white/60 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all sm:text-base ${btnStyle}`}
                    >
                      <span>
                        <RichMath text={opt} />
                      </span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3 rounded-lg border px-3.5 py-2.5 text-sm ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200'
                  }`}
                >
                  <span className="font-bold">
                    {isCorrect ? "To'g'ri! " : 'Izoh: '}
                  </span>
                  <RichMath text={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allAnswered && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-center dark:border-indigo-800 dark:bg-indigo-950/50">
          <p className="text-base font-extrabold text-indigo-950 dark:text-indigo-100">
            Test yakunlandi! Siz {questions.length} ta savoldan {correctCount} tasiga to&apos;g&apos;ri
            javob berdingiz (
            {Math.round((correctCount / questions.length) * 100)}%).
          </p>
        </div>
      )}
    </div>
  );
}
