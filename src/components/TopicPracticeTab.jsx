import { useEffect, useState } from 'react';
import {
  Dices,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Bot,
  BookCheck,
  Sparkles,
} from 'lucide-react';
import { DIFFICULTY_META, checkGeneratedAnswer, generateProblem } from '../utils/problemGenerator';
import { getTopicExtras } from '../data/topicExtras';
import { RichMath } from './MathTex';
import { awardXp } from '../utils/progressStore';

export default function TopicPracticeTab({ topic }) {
  const extras = getTopicExtras(topic?.id);
  const curatedProblems = extras?.problems || [];

  const [difficulty, setDifficulty] = useState('medium');
  const [generated, setGenerated] = useState(() => generateProblem(topic?.id || 1, 'medium'));
  const [userAnswer, setUserAnswer] = useState('');
  const [checkResult, setCheckResult] = useState(null);
  const [showGenSteps, setShowGenSteps] = useState(false);

  const [filterDiff, setFilterDiff] = useState('all');
  const [openHints, setOpenHints] = useState({});
  const [openSolutions, setOpenSolutions] = useState({});

  useEffect(() => {
    setGenerated(generateProblem(topic?.id || 1, difficulty));
    setUserAnswer('');
    setCheckResult(null);
    setShowGenSteps(false);
    setOpenHints({});
    setOpenSolutions({});
  }, [topic?.id]);

  const handleNewProblem = (nextDiff = difficulty) => {
    setDifficulty(nextDiff);
    setGenerated(generateProblem(topic?.id || 1, nextDiff));
    setUserAnswer('');
    setCheckResult(null);
    setShowGenSteps(false);
  };

  const handleCheck = (e) => {
    e.preventDefault();
    const res = checkGeneratedAnswer(generated, userAnswer);
    if (!res.valid) return;
    if (res.correct && !checkResult?.correct) {
      awardXp(20);
    }
    setCheckResult(res);
    if (!res.correct) {
      setShowGenSteps(true);
    }
  };

  const handleAskAi = (questionText) => {
    window.dispatchEvent(
      new CustomEvent('open-ai-ustoz', {
        detail: {
          prompt: `Ushbu masalani bosqichma-bosqich tushuntirib bering: ${questionText}`,
        },
      }),
    );
  };

  const filteredCurated =
    filterDiff === 'all'
      ? curatedProblems
      : curatedProblems.filter((p) => p.difficulty === filterDiff);

  return (
    <div className="space-y-8">
      {/* 1. Avtomatik topshiriq generatori */}
      <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/60 p-5 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 pb-4 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Cheksiz mashqlar · Aniq hisoblangan yechim</span>
            </div>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              Avtomatik topshiriq generatori
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Qiyinlik darajasini tanlang va cheksiz yangi parametrli masalalarni yechib tekshiring.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['easy', 'medium', 'hard']).map((diffKey) => {
              const meta = DIFFICULTY_META[diffKey];
              const active = difficulty === diffKey;
              return (
                <button
                  key={diffKey}
                  type="button"
                  onClick={() => handleNewProblem(diffKey)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleNewProblem(difficulty)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700"
            >
              <Dices className="h-4 w-4" />
              <span>Yangi masala yaratish</span>
            </button>
          </div>
        </div>

        {/* Yaratilgan masala kartochkasi */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
              Tushuncha: {generated.conceptTag}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${DIFFICULTY_META[generated.difficulty]?.badgeClass}`}>
              {generated.difficultyLabel}
            </span>
          </div>

          <div className="mt-3 text-base font-bold leading-relaxed text-slate-900 dark:text-white">
            <RichMath text={generated.question} />
          </div>

          {/* Javob tekshirish formasi */}
          <form onSubmit={handleCheck} className="mt-4 flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder={generated.answerPlaceholder || 'Javobni kiriting'}
              className="min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700"
            >
              Tekshirish
            </button>
            <button
              type="button"
              onClick={() => setShowGenSteps((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {showGenSteps ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <span>{showGenSteps ? 'Yechimni yopish' : 'Yechimni ko‘rish'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleAskAi(generated.question)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2.5 text-xs font-bold text-violet-800 hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-200"
            >
              <Bot className="h-4 w-4" />
              <span>AI Ustozdan so&apos;rash</span>
            </button>
          </form>

          {checkResult && (
            <div
              className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-bold ${
                checkResult.correct
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
              }`}
            >
              {checkResult.correct ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              )}
              <div>
                {checkResult.correct ? (
                  <span>Barakalla! Javobingiz to‘g‘ri (+20 XP).</span>
                ) : (
                  <span>
                    Javob mos kelmadi. To‘g‘ri javob: <RichMath text={generated.canonicalAnswer} />. Quyidagi bosqichma-bosqich yechimni ko‘rib chiqing.
                  </span>
                )}
              </div>
            </div>
          )}

          {showGenSteps && (
            <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 text-xs font-extrabold text-slate-700 dark:border-slate-800 dark:text-slate-200">
                <span>Bosqichma-bosqich yechim</span>
                <span>
                  To&apos;g&apos;ri javob: <RichMath text={generated.canonicalAnswer} />
                </span>
              </div>
              <ol className="space-y-2 pt-1 text-sm text-slate-700 dark:text-slate-300">
                {generated.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-extrabold text-white">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">
                      <RichMath text={step} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {/* 2. Mavzuga oid saralangan masalalar bazasi */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
              <BookCheck className="h-5 w-5 text-emerald-600" />
              <span>Amaliy masalalar bazasi ({curatedProblems.length} ta)</span>
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Oson, o&apos;rta va qiyin darajali klassik masalalar — har biri yechim qadamlari bilan.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'Barchasi' },
              { id: 'easy', label: 'Oson' },
              { id: 'medium', label: "O'rta" },
              { id: 'hard', label: 'Qiyin' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilterDiff(item.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  filterDiff === item.id
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-indigo-500 dark:bg-indigo-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredCurated.map((prob, idx) => {
            const hintOpen = Boolean(openHints[prob.id]);
            const solOpen = Boolean(openSolutions[prob.id]);
            const badgeMeta = DIFFICULTY_META[prob.difficulty] || DIFFICULTY_META.medium;

            return (
              <article
                key={prob.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {idx + 1}. {prob.title}
                  </h4>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${badgeMeta.badgeClass}`}>
                    {badgeMeta.label}
                  </span>
                </div>

                <div className="mt-2.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base">
                  <RichMath text={prob.statement} />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenHints((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>{hintOpen ? "Ko'rsatmani yopish" : "Ko'rsatma (Hint)"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOpenSolutions((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200"
                  >
                    {solOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    <span>{solOpen ? 'Yechimni yopish' : 'Bosqichma-bosqich yechim'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAskAi(prob.statement)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Bot className="h-3.5 w-3.5 text-violet-600" />
                    <span>AI Ustoz</span>
                  </button>
                </div>

                {hintOpen && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                    <span className="font-extrabold">Maslahat: </span>
                    <RichMath text={prob.hint} />
                  </div>
                )}

                {solOpen && (
                  <div className="mt-3 space-y-2 rounded-xl border border-emerald-200 bg-white p-4 dark:border-emerald-900/50 dark:bg-slate-900">
                    <div className="border-b border-slate-100 pb-2 text-xs font-extrabold text-emerald-700 dark:border-slate-800 dark:text-emerald-300">
                      Javob: <RichMath text={prob.answer} />
                    </div>
                    <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {prob.steps.map((st, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-extrabold text-white">
                            {sIdx + 1}
                          </span>
                          <span>
                            <RichMath text={st} />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
