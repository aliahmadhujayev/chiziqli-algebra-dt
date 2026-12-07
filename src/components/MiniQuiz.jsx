import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Timer,
  GraduationCap,
  AlertTriangle,
  Bot,
  Dices,
  Sparkles,
  BookOpenCheck,
  Send,
} from 'lucide-react';
import { RichMath } from './MathTex';
import { useTopic } from './TopicLayout';
import { useLanguage } from '../context/LanguageContext';
import { recordQuizCompletion, awardXp } from '../utils/progressStore';
import { diagnoseQuestionConcept } from '../data/topicExtras';
import { checkGeneratedAnswer, generateProblem } from '../utils/problemGenerator';

function getKnowledgeLevel(pct) {
  if (pct >= 80) {
    return {
      label: 'Yuqori',
      badgeClass: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-200',
      summary: "Ajoyib natija! Mavzuning asosiy tushunchalari va formulalarini ishonchli o'zlashtirdingiz.",
    };
  }
  if (pct >= 50) {
    return {
      label: "O'rta",
      badgeClass: 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-700 dark:bg-sky-950/70 dark:text-sky-200',
      summary: "Yaxshi boshlanish! Xato qilingan formulalarni qayta ko'rib, shaxsiy mashqni yeching.",
    };
  }
  return {
    label: "Boshlang'ich",
    badgeClass: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200',
    summary: "Nazariya va videodarsni yana bir bor ko'rib chiqib, oson darajadagi mashqlardan boshlang.",
  };
}

function formatTimer(seconds) {
  const safe = Math.max(0, seconds);
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function MiniQuiz({ questions = [], title }) {
  const { topic } = useTopic();
  const { t } = useLanguage();

  const [mode, setMode] = useState('practice'); // 'practice' | 'exam'
  const [answers, setAnswers] = useState({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => Math.max(60, questions.length * 45));
  const recordedRef = useRef(false);

  // Shaxsiy tavsiya mashqi holati
  const [personalProblem, setPersonalProblem] = useState(null);
  const [personalInput, setPersonalInput] = useState('');
  const [personalCheck, setPersonalCheck] = useState(null);
  const [showPersonalSteps, setShowPersonalSteps] = useState(false);

  const topicId = topic?.id || 1;
  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0,
  );
  const allAnswered = questions.length > 0 && answeredCount === questions.length;
  const isCompleted = mode === 'practice' ? allAnswered : examSubmitted;
  const percentage = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  // Diagnostika xulosalari
  const diagnostics = useMemo(() => {
    if (!isCompleted) return [];
    return questions
      .map((q, idx) => {
        const chosenIdx = answers[idx];
        if (chosenIdx === q.correctIndex) return null;
        const diagnosed = diagnoseQuestionConcept(
          topicId,
          q.question,
          q.explanation,
          q.conceptTag,
        );
        return {
          qIdx: idx,
          question: q.question,
          explanation: q.explanation,
          selectedOption: chosenIdx !== undefined ? q.options[chosenIdx] : 'Javob belgilanmagan',
          correctOption: q.options[q.correctIndex] ?? '',
          conceptTitle: diagnosed.title,
          formula: diagnosed.formula,
          rule: diagnosed.rule,
        };
      })
      .filter(Boolean);
  }, [isCompleted, questions, answers, topicId]);

  // Noyob zaif formulalar ro'yxati
  const weakFormulaCards = useMemo(() => {
    const seen = new Set();
    const list = [];
    diagnostics.forEach((d) => {
      if (!seen.has(d.conceptTitle)) {
        seen.add(d.conceptTitle);
        list.push(d);
      }
    });
    return list;
  }, [diagnostics]);

  // Imtihon taymeri
  useEffect(() => {
    if (mode !== 'exam' || examSubmitted) return undefined;
    const timerId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId);
          setExamSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerId);
  }, [mode, examSubmitted]);

  // Tugatilganda natija va xato diagnostikasini progressStore'ga saqlash
  useEffect(() => {
    if (isCompleted && !recordedRef.current && topic?.id) {
      recordedRef.current = true;
      const mistakesList = diagnostics.map((d) => ({
        conceptTag: d.conceptTitle,
        formula: d.formula,
        question: d.question,
        selectedOption: d.selectedOption,
        correctOption: d.correctOption,
      }));

      recordQuizCompletion({
        topicId: topic.id,
        topicTitle: topic.title,
        score: correctCount,
        total: questions.length,
        mistakesList,
      });

      const targetDiff = percentage < 50 ? 'easy' : percentage < 80 ? 'medium' : 'hard';
      setPersonalProblem(generateProblem(topic.id, targetDiff));
      setPersonalInput('');
      setPersonalCheck(null);
      setShowPersonalSteps(false);
    }
  }, [isCompleted, diagnostics, topic, correctCount, questions.length, percentage]);

  const handleSelect = (qIdx, optIdx) => {
    if (mode === 'practice') {
      if (answers[qIdx] !== undefined) return;
      setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
      return;
    }
    if (examSubmitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleReset = (nextMode = mode) => {
    recordedRef.current = false;
    setMode(nextMode);
    setAnswers({});
    setExamSubmitted(false);
    setSecondsLeft(Math.max(60, questions.length * 45));
    setPersonalProblem(null);
    setPersonalInput('');
    setPersonalCheck(null);
    setShowPersonalSteps(false);
  };

  const handleAskAiMistakes = (singleMistake = null) => {
    const items = singleMistake ? [singleMistake] : diagnostics.slice(0, 3);
    const detailsText = items
      .map(
        (m, i) =>
          `${i + 1}) Savol: ${m.question}\n   Mening javobim: ${m.selectedOption}\n   To'g'ri javob: ${m.correctOption}\n   Formula/Qoida: ${m.conceptTitle}`,
      )
      .join('\n\n');

    window.dispatchEvent(
      new CustomEvent('open-ai-ustoz', {
        detail: {
          prompt: `Men "${topic?.title || 'Chiziqli algebra'}" mavzusi testida quyidagi xato(lar)ni qildim. Nima uchun bunday bo'lganini sodda va qadamma-qadam tushuntirib bering:\n\n${detailsText}`,
        },
      }),
    );
  };

  const handleCheckPersonal = (e) => {
    e.preventDefault();
    if (!personalProblem) return;
    const res = checkGeneratedAnswer(personalProblem, personalInput);
    if (!res.valid) return;
    if (res.correct && !personalCheck?.correct) {
      awardXp(20);
    }
    setPersonalCheck(res);
    if (!res.correct) setShowPersonalSteps(true);
  };

  const displayTitle = title || t('quiz.defaultTitle', "Mavzu bo'yicha mini-test");
  const levelInfo = getKnowledgeLevel(percentage);

  return (
    <div className="space-y-6">
      {/* Yuqori boshqaruv paneli va rejim tanlash */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            {displayTitle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {mode === 'practice'
              ? t('quiz.subtitle', "Har bir savolda to'g'ri javobni tanlang — izoh darhol ko'rsatiladi.")
              : "Imtihon rejimi: barcha javoblarni belgilang va yakunda umumiy diagnostikani oling."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Rejim almashtirgich */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => handleReset('practice')}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                mode === 'practice'
                  ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Mashq testi
            </button>
            <button
              type="button"
              onClick={() => handleReset('exam')}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                mode === 'exam'
                  ? 'bg-white text-rose-700 shadow-sm dark:bg-slate-900 dark:text-rose-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
              <span>Imtihon rejimi</span>
            </button>
          </div>

          {/* Imtihon taymeri */}
          {mode === 'exam' && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold tabular-nums ${
                secondsLeft <= 30 && !examSubmitted
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                  : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Timer className="h-4 w-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
          )}

          {/* Natija ko'rsatkichi */}
          {(mode === 'practice' || examSubmitted) && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-bold text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
              <Award className="h-4 w-4" />
              <span>
                {t('quiz.result', 'Natija')}: {correctCount} / {questions.length}
              </span>
            </div>
          )}

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => handleReset(mode)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t('quiz.retry', 'Qayta ishlash')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Savollar ro'yxati */}
      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const selected = answers[qIdx];
          const isAnswered = selected !== undefined;
          const revealFeedback = mode === 'practice' ? isAnswered : examSubmitted;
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

                  if (mode === 'exam' && !examSubmitted && isThisSelected) {
                    btnStyle =
                      'border-indigo-600 bg-indigo-50 text-indigo-950 font-bold ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-100';
                  } else if (revealFeedback) {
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

                  const disabled = mode === 'practice' ? isAnswered : examSubmitted;

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all sm:text-base ${btnStyle}`}
                    >
                      <span>
                        <RichMath text={opt} />
                      </span>
                      {revealFeedback && isThisCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {revealFeedback && isThisSelected && !isThisCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {revealFeedback && (
                <div
                  className={`mt-3 rounded-lg border px-3.5 py-2.5 text-sm ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200'
                  }`}
                >
                  <span className="font-bold">
                    {isCorrect
                      ? t('quiz.correctPrefix', "To'g'ri! ")
                      : t('quiz.hintPrefix', 'Izoh: ')}
                  </span>
                  <RichMath text={q.explanation} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Imtihonni yakunlash tugmasi */}
      {mode === 'exam' && !examSubmitted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/80 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
          <span className="text-sm font-bold text-indigo-900 dark:text-indigo-200">
            Belgilangan savollar: {answeredCount} / {questions.length}
          </span>
          <button
            type="button"
            onClick={() => setExamSubmitted(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700"
          >
            <Send className="h-4 w-4" />
            <span>Imtihonni yakunlash va tahlil qilish</span>
          </button>
        </div>
      )}

      {/* Natija, Bilim darajasi, Xatolar diagnostikasi va Individual ta'lim */}
      {isCompleted && (
        <div className="space-y-5 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 via-white to-slate-50 p-5 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 sm:p-6">
          {/* 1. Yakuniy natija va bilim darajasi */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-indigo-100 pb-4 dark:border-slate-800">
            <div>
              <p className="text-base font-extrabold text-indigo-950 dark:text-indigo-100 sm:text-lg">
                {t('quiz.finished', 'Test yakunlandi! Siz')} {questions.length}{' '}
                {t('quiz.outOf', 'ta savoldan')} {correctCount}{' '}
                {t('quiz.correctAnswered', "tasiga to'g'ri javob berdingiz")} ({percentage}%).
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {levelInfo.summary}
              </p>
            </div>

            <div className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-extrabold ${levelInfo.badgeClass}`}>
              <GraduationCap className="h-4 w-4" />
              <span>Bilim darajasi: {levelInfo.label}</span>
            </div>
          </div>

          {/* 2. Xatolar diagnostikasi: qaysi formula/qoida noto'g'ri tushunilgan */}
          {weakFormulaCards.length > 0 ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Xatolar diagnostikasi — Qayta ko&apos;riladigan formulalar ({weakFormulaCards.length} ta)</span>
                </h4>

                <button
                  type="button"
                  onClick={() => handleAskAiMistakes()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-violet-700"
                >
                  <Bot className="h-4 w-4" />
                  <span>AI Ustozga shu xatoni tushuntirtirish</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {weakFormulaCards.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-rose-200 bg-white p-4 dark:border-rose-900/50 dark:bg-slate-950/70"
                  >
                    <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
                      <BookOpenCheck className="mr-1 inline h-3.5 w-3.5" />
                      {item.conceptTitle}
                    </p>
                    {item.formula && (
                      <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-900">
                        <RichMath text={item.formula} />
                      </div>
                    )}
                    {item.rule && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.rule}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAskAiMistakes(item)}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>Shu savol bo&apos;yicha AI Ustozdan so&apos;rash →</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <span>100% aniqlik! Ushbu testda xato aniqlanmadi. Endi murakkabroq shaxsiy mashqni sinab ko&apos;ring.</span>
            </div>
          )}

          {/* 3. Individual ta'lim tavsiyasi: shaxsiy mashq generatori */}
          {personalProblem && (
            <div className="rounded-xl border border-indigo-200 bg-white p-4 dark:border-indigo-900/50 dark:bg-slate-950/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  <Sparkles className="h-4 w-4" />
                  <span>Individual ta&apos;lim tavsiyasi — Siz uchun shaxsiy mashq ({personalProblem.difficultyLabel})</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const diff = percentage < 50 ? 'easy' : percentage < 80 ? 'medium' : 'hard';
                    setPersonalProblem(generateProblem(topicId, diff));
                    setPersonalInput('');
                    setPersonalCheck(null);
                    setShowPersonalSteps(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Dices className="h-3.5 w-3.5" />
                  <span>Yangi mashq</span>
                </button>
              </div>

              <div className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                <RichMath text={personalProblem.question} />
              </div>

              <form onSubmit={handleCheckPersonal} className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={personalInput}
                  onChange={(e) => setPersonalInput(e.target.value)}
                  placeholder={personalProblem.answerPlaceholder}
                  className="min-w-[180px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
                >
                  Tekshirish
                </button>
                <button
                  type="button"
                  onClick={() => setShowPersonalSteps((s) => !s)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {showPersonalSteps ? 'Yechimni yopish' : 'Yechimni ko‘rish'}
                </button>
              </form>

              {personalCheck && (
                <p
                  className={`mt-2.5 text-xs font-extrabold ${
                    personalCheck.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {personalCheck.correct
                    ? "To'g'ri yechdingiz! (+20 XP)"
                    : <>Mos kelmadi. To&apos;g&apos;ri javob: <RichMath text={personalProblem.canonicalAnswer} /></>}
                </p>
              )}

              {showPersonalSteps && (
                <ol className="mt-2.5 space-y-1 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {personalProblem.steps.map((s, idx) => (
                    <li key={idx}>
                      <span className="font-bold">{idx + 1}. </span>
                      <RichMath text={s} />
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
