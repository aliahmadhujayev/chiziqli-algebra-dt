import { useMemo, useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, toLatexFrac } from '../utils/mathHelpers';

/* -------------------------------------------------------------------------- */
/*  Yordamchi polinom formatlash funksiyasi                                   */
/* -------------------------------------------------------------------------- */

function formatPolyTerms(items, trailing = '') {
  const parts = [];
  for (const { coef, varPart } of items) {
    if (Math.abs(coef) < 1e-9) continue;
    const isNeg = coef < 0;
    const absVal = Math.abs(coef);
    const coefTex = !varPart
      ? toLatexFrac(absVal)
      : Math.abs(absVal - 1) < 1e-9
        ? ''
        : toLatexFrac(absVal);
    const body = `${coefTex}${varPart}`;

    if (parts.length === 0) {
      parts.push(`${isNeg ? '-' : ''}${body}`);
    } else {
      parts.push(`${isNeg ? ' - ' : ' + '}${body}`);
    }
  }

  if (trailing) {
    if (parts.length === 0) {
      parts.push(trailing);
    } else {
      parts.push(` + ${trailing}`);
    }
  }

  return parts.length ? parts.join('') : '0';
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>To&apos;la differensialli tenglama nima?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Tenglama <MathTex math="P(x, y)\,dx + Q(x, y)\,dy = 0" /> ko&apos;rinishida beriladi.
        <strong> Sodda o&apos;xshatish:</strong> agar bu tenglamaning chap tomoni qandaydir yashirin{' '}
        <MathTex math="U(x, y)" /> funksiyaning &laquo;to&apos;la hosilasi&raquo; (differensiali)
        ga teng bo&apos;lsa, ya&apos;ni <MathTex math="dU = 0" /> — u holda yechim shunchaki{' '}
        <strong>
          <MathTex math="U(x, y) = C" />
        </strong>{' '}
        bo&apos;ladi!
      </p>

      <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50/70 p-5 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          Oltin tekshiruv sharti (Eng muhim qoida!)
        </p>
        <MathTex
          math="\frac{\partial P}{\partial y} = \frac{\partial Q}{\partial x}"
          block
          className="my-2 text-2xl font-extrabold text-emerald-900 dark:text-emerald-100"
        />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          <MathTex math="P" /> dan <MathTex math="y" /> bo&apos;yicha olingan xususiy hosila{' '}
          <MathTex math="Q" /> dan <MathTex math="x" /> bo&apos;yicha olingan xususiy hosilaga
          teng bo&apos;lsa — tenglama <strong>TO&apos;LA DIFFERENSIALLI</strong>!
        </p>
      </div>

      <SectionTitle>Yechishning 3 ta oddiy qadami</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) Tekshirish"
          tex="\frac{\partial P}{\partial y} \stackrel{?}{=} \frac{\partial Q}{\partial x}"
          note="$P$ dan $y$ bo'yicha (bunda $x$ — oddiy son!), $Q$ dan $x$ bo'yicha (bunda $y$ — oddiy son!) hosila olib, tengligini ko'ramiz."
          accent="indigo"
        />
        <FormulaCard
          title="2) Integrallash"
          tex="U(x, y) = \int P\,dx + \varphi(y)"
          note="$P$ ni $x$ bo'yicha integrallab, oxiriga $+ C$ emas, balki noma'lum $\varphi(y)$ funksiyani qo'shamiz."
          accent="emerald"
        />
        <FormulaCard
          title="3) φ(y) ni topish"
          tex="\frac{\partial U}{\partial y} = Q \implies U(x, y) = C"
          note="Topilgan $U$ dan $y$ bo'yicha hosila olib $Q$ ga tenglaymiz $\to \varphi'(y)$ chiqadi, integrallab $\varphi(y)$ ni topamiz."
          accent="amber"
        />
      </div>

      <SectionTitle>Agar ∂P/∂y ≠ ∂Q/∂x bo&apos;lsa-chi? (Integrallovchi ko&apos;paytuvchi μ)</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Agar shart bajarilmasa ham umidsizlikka tushmang — tenglamaning har ikki tomonini sehrli bir{' '}
        <MathTex math="\mu(x)" /> yoki <MathTex math="\mu(y)" /> funksiyaga ko&apos;paytirsak, u
        darrov to&apos;la differensialli tenglamaga aylanib qoladi!
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Faqat x ga bog'liq μ(x)"
          tex="\frac{\frac{\partial P}{\partial y} - \frac{\partial Q}{\partial x}}{Q} = \text{faqat } x \implies \mu(x)"
          note="Shunda tenglamani $\mu(x)$ ga ko'paytiramiz."
          accent="indigo"
        />
        <FormulaCard
          title="Faqat y ga bog'liq μ(y)"
          tex="\frac{\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}}{P} = \text{faqat } y \implies \mu(y)"
          note="Shunda tenglamani $\mu(y)$ ga ko'paytiramiz."
          accent="amber"
        />
      </div>

      <TipBox title="Xususiy hosilada oltin eslatma">
        <span>
          <MathTex math="\frac{\partial}{\partial y}" /> olayotganda <strong>x ni oddiy son</strong>{' '}
          (masalan, 5) deb tasavvur qiling! Masalan, <MathTex math="x^2" /> ning <MathTex math="y" />{' '}
          bo&apos;yicha hosilasi 0, <MathTex math="2xy" /> niki esa <MathTex math="2x" /> bo&apos;ladi.
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar (2 rejim)                                          */
/* -------------------------------------------------------------------------- */

const EXACT_STEPS = [
  {
    title: '1-qadam (Tekshiruv): ∂P/∂y va ∂Q/∂x ni hisoblab solishtiramiz',
    desc: 'Misol: (2xy + 3)·dx + (x² - 4y)·dy = 0. Chapda P dan y bo‘yicha, o‘ngda Q dan x bo‘yicha hosila olamiz:',
  },
  {
    title: '2-qadam (x bo‘yicha integrallash): P ni x bo‘yicha integrallaymiz',
    desc: 'y ni o‘zgarmas son deb qarab ∫(2xy + 3)dx ni hisoblaymiz va oxiriga + φ(y) qo‘shamiz:',
  },
  {
    title: '3-qadam (φ(y) ni topish): ∂U/∂y = Q tenglikni tuzamiz',
    desc: "Topilgan U dan y bo'yicha hosila olib, Q = x² - 4y ga tenglaymiz — bir xil x² lar qisqarib ketadi!",
  },
  {
    title: '4-qadam (Yakuniy javob): U(x, y) = C ko‘rinishida yozamiz',
    desc: 'φ(y) = -2y² ni U ga qo‘ysak, to‘la differensialli tenglamaning umumiy integrali tayyor:',
  },
];

const MU_STEPS = [
  {
    title: '1-qadam: Oddiy tenglamani tekshirib ko‘ramiz — shart bajarilmaydi!',
    desc: 'Misol: y·dx - x·dy = 0. Bu yerda P = y, Q = -x. Xususiy hosilalarni solishtiramiz:',
  },
  {
    title: '2-qadam: Sehrli integrallovchi ko‘paytuvchi μ(x) ni topamiz',
    desc: '(∂P/∂y - ∂Q/∂x) / Q nisbati faqat x ga bog‘liq chiqadi — shu orqali μ(x) = 1/x² topiladi:',
  },
  {
    title: '3-qadam: Tenglamani μ = 1/x² ga ko‘paytiramiz — endi TENG!',
    desc: 'Yangi P₁ = y/x² va Q₁ = -1/x hosil bo‘ladi. Qayta tekshirsak, ikkala hosila tenglashib qoladi!',
  },
];

function VisualSteps() {
  const [mode, setMode] = useState('exact'); // 'exact' | 'mu'
  const [stepIdx, setStepIdx] = useState(0);

  const steps = mode === 'exact' ? EXACT_STEPS : MU_STEPS;
  const current = steps[stepIdx] || steps[0];

  const handleMode = (nextMode) => {
    setMode(nextMode);
    setStepIdx(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Qadamma-qadam vizual namoyish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang va <strong>&laquo;Keyingi qadam&raquo;</strong> tugmasi bilan
            tekshiruv hamda yechish bosqichlarini ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleMode('exact')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'exact'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. To&apos;la differensialli yechish (4 qadam)
          </button>
          <button
            type="button"
            onClick={() => handleMode('mu')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'mu'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="2. Integrallovchi ko'paytuvchi ($\mu$) sehrgarligi" />
          </button>
        </div>
      </div>

      {/* Qadam tugmalari */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap gap-2">
          {steps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                stepIdx === idx
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
              }`}
            >
              {idx + 1}-qadam
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            disabled={stepIdx === 0}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            ← Orqaga
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => (s < steps.length - 1 ? s + 1 : 0))}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 sm:text-sm"
          >
            {stepIdx < steps.length - 1 ? 'Keyingi qadam →' : '↺ Boshidan boshlash'}
          </button>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900 sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
            {stepIdx + 1} / {steps.length} bosqich
          </span>
          <h4 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            {current.title}
          </h4>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{current.desc}</p>
        </div>

        {mode === 'exact' && (
          <>
            {stepIdx === 0 && (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border-2 border-sky-400 bg-sky-50 p-4 text-center dark:border-sky-700 dark:bg-sky-950/40">
                    <p className="mb-1 text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
                      Chapda: P = 2xy + 3
                    </p>
                    <MathTex math="\frac{\partial P}{\partial y} = 2x" block className="text-2xl font-extrabold" />
                  </div>
                  <div className="rounded-xl border-2 border-indigo-400 bg-indigo-50 p-4 text-center dark:border-indigo-700 dark:bg-indigo-950/40">
                    <p className="mb-1 text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">
                      O&apos;ngda: Q = x² - 4y
                    </p>
                    <MathTex math="\frac{\partial Q}{\partial x} = 2x" block className="text-2xl font-extrabold" />
                  </div>
                </div>
                <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50 p-4 text-center text-base font-extrabold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100">
                  ✓ TENG! <MathTex math="2x = 2x" /> — Demak bu tenglama TO&apos;LA DIFFERENSIALLI!
                </div>
              </div>
            )}

            {stepIdx === 1 && (
              <div className="rounded-2xl border-2 border-indigo-300 bg-indigo-50/70 p-5 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
                <MathTex
                  math="U(x, y) = \int (2xy + 3)\,dx + \varphi(y)"
                  block
                  className="text-lg sm:text-xl"
                />
                <MathTex
                  math="U(x, y) = x^2 y + 3x + \varphi(y)"
                  block
                  className="mt-3 text-xl font-extrabold text-indigo-800 dark:text-indigo-200 sm:text-2xl"
                />
              </div>
            )}

            {stepIdx === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl border-2 border-amber-300 bg-amber-50/70 p-5 text-center dark:border-amber-800 dark:bg-amber-950/40">
                  <MathTex
                    math="\frac{\partial U}{\partial y} = x^2 + \varphi'(y) \quad=\quad Q = x^2 - 4y"
                    block
                    className="text-lg sm:text-xl"
                  />
                  <MathTex
                    math="\cancel{x^2} + \varphi'(y) = \cancel{x^2} - 4y \implies \varphi'(y) = -4y"
                    block
                    className="mt-3 text-lg font-extrabold"
                  />
                </div>
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
                  <MathTex
                    math="\varphi(y) = \int (-4y)\,dy = -2y^2"
                    block
                    className="text-xl font-extrabold text-emerald-800 dark:text-emerald-200"
                  />
                </div>
              </div>
            )}

            {stepIdx === 3 && (
              <div className="rounded-2xl border-4 border-emerald-500 bg-emerald-50 p-6 text-center dark:border-emerald-600 dark:bg-emerald-950/40">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Yakuniy umumiy integral: U(x, y) = C
                </p>
                <MathTex
                  math="x^2 y + 3x - 2y^2 = C"
                  block
                  className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-100"
                />
              </div>
            )}
          </>
        )}

        {mode === 'mu' && (
          <>
            {stepIdx === 0 && (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-4 text-center dark:border-rose-800 dark:bg-rose-950/40">
                    <p className="text-xs font-extrabold uppercase text-rose-700 dark:text-rose-300">
                      P = y dan hosila:
                    </p>
                    <MathTex math="\frac{\partial P}{\partial y} = 1" block className="mt-1 text-2xl font-extrabold" />
                  </div>
                  <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-4 text-center dark:border-rose-800 dark:bg-rose-950/40">
                    <p className="text-xs font-extrabold uppercase text-rose-700 dark:text-rose-300">
                      Q = -x dan hosila:
                    </p>
                    <MathTex math="\frac{\partial Q}{\partial x} = -1" block className="mt-1 text-2xl font-extrabold" />
                  </div>
                </div>
                <div className="rounded-xl border-2 border-rose-500 bg-rose-100/80 p-4 text-center text-base font-extrabold text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-100">
                  ✗ TENG EMAS! <MathTex math="1 \neq -1" /> — Hozircha to&apos;la differensialli emas!
                </div>
              </div>
            )}

            {stepIdx === 1 && (
              <div className="space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 text-center dark:border-amber-800 dark:bg-amber-950/40">
                <MathTex
                  math="\frac{\frac{\partial P}{\partial y} - \frac{\partial Q}{\partial x}}{Q} = \frac{1 - (-1)}{-x} = -\frac{2}{x} \quad (\text{faqat } x \text{ bor!})"
                  block
                  className="text-lg"
                />
                <MathTex
                  math="\mu(x) = e^{\int \left(-\frac{2}{x}\right)dx} = e^{-2\ln|x|} = \frac{1}{x^2}"
                  block
                  className="text-xl font-extrabold text-amber-900 dark:text-amber-100"
                />
              </div>
            )}

            {stepIdx === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-800/50">
                  <MathTex
                    math="\frac{1}{x^2} \cdot (y\,dx - x\,dy) = 0 \implies \frac{y}{x^2}\,dx - \frac{1}{x}\,dy = 0"
                    block
                    className="text-lg font-extrabold"
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
                    <MathTex math="\frac{\partial P_1}{\partial y} = \frac{1}{x^2}" block className="text-xl font-extrabold" />
                  </div>
                  <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
                    <MathTex math="\frac{\partial Q_1}{\partial x} = -\left(-\frac{1}{x^2}\right) = \frac{1}{x^2}" block className="text-xl font-extrabold" />
                  </div>
                </div>
                <div className="rounded-xl border-2 border-emerald-500 bg-emerald-100/80 p-4 text-center text-base font-extrabold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-100">
                  ✓ MO‘JIZA! Endi teng: <MathTex math="d\!\left(-\frac{y}{x}\right) = 0 \implies \frac{y}{x} = C" />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3-TAB: Mini-test (5 ta amaliy savol)                                      */
/* -------------------------------------------------------------------------- */

const QUIZ_QUESTIONS = [
  {
    question:
      '$P(x, y)\\,dx + Q(x, y)\\,dy = 0$ tenglama to‘la differensialli bo‘lishi uchun qaysi shart bajarilishi kerak?',
    options: [
      '$P(x, y) = Q(x, y)$',
      '$\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$',
      '$\\frac{\\partial P}{\\partial x} = \\frac{\\partial Q}{\\partial y}$',
      '$P \\cdot Q = 0$',
    ],
    correctIndex: 1,
    explanation:
      'Eyler shartiga ko‘ra $P$ dan $y$ bo‘yicha olingan hosila $Q$ dan $x$ bo‘yicha olingan hosilaga teng bo‘lishi kerak.',
  },
  {
    question:
      'Agar $P(x, y) = 3x^2 + 2xy$ bo‘lsa, $\\frac{\\partial P}{\\partial y}$ ($y$ bo‘yicha xususiy hosila) nimaga teng?',
    options: ['$6x + 2y$', '$2x$', '$3x^2 + 2x$', '$0$'],
    correctIndex: 1,
    explanation:
      '$y$ bo‘yicha hosila olganda $x$ o‘zgarmas son deb qaraladi: $(3x^2)_y = 0$, $(2xy)_y = 2x$.',
  },
  {
    question:
      '$P$ ni $x$ bo‘yicha integrallaganda nima uchun oddiy $+C$ emas, balki $+\\varphi(y)$ qo‘shiladi?',
    options: [
      'Chunki $y$ doim $0$ ga teng',
      'Chunki $x$ bo‘yicha integrallaganda $y$ o‘zgarmas deb qaraladi ($y$ li funksiya hosilasi ham $0$)',
      'Chunki formula shuni talab qiladi',
      'Xatolikni yashirish uchun',
    ],
    correctIndex: 1,
    explanation:
      'Faqat $y$ ga bog‘liq istalgan $\\varphi(y)$ funksiyadan $x$ bo‘yicha hosila olinganda $0$ chiqadi, shuning uchun umumiy holda $\\varphi(y)$ qo‘shiladi.',
  },
  {
    question:
      'Agar $\\frac{\\partial P}{\\partial y} \\neq \\frac{\\partial Q}{\\partial x}$ chiqsa, tenglamani to‘la differensialliga aylantirish uchun nima izlanadi?',
    options: [
      'Xarakteristik tenglama',
      'Integrallovchi ko‘paytuvchi $\\mu$',
      'Diskriminant $D$',
      'Teskari matritsa',
    ],
    correctIndex: 1,
    explanation:
      'Tenglamaning har ikki tomonini maxsus integrallovchi ko‘paytuvchi $\\mu$ ga ko‘paytirib, to‘la differensialli tenglamaga keltiriladi.',
  },
  {
    question: 'To‘la differensialli tenglamaning umumiy integrali qanday ko‘rinishda yoziladi?',
    options: ['$y = C_1 x + C_2$', '$U(x, y) = C$', "$y' = C$", '$\\mu(x) = 0$'],
    correctIndex: 1,
    explanation:
      'Chunki $dU = 0$ dan potensial funksiya o‘zgarmas ekani chiqadi: $U(x, y) = C$.',
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (Polinomial tekshiruvchi va yechuvchi)                    */
/* -------------------------------------------------------------------------- */

const EXACT_PRESETS = [
  { a: 0, b: 0, c: 2, d: 3, e: 0, f: -4, g: 1, h: 0 }, // (2xy + 3)dx + (x^2 - 4y)dy = 0
  { a: 2, b: 3, c: 0, d: 1, e: 3, f: 4, g: 0, h: -2 }, // (2x + 3y + 1)dx + (3x + 4y - 2)dy = 0
  { a: 4, b: 2, c: 4, d: -5, e: 2, f: 6, g: 2, h: 1 }, // (4x + 2y + 4xy - 5)dx + (2x + 6y + 2x^2 + 1)dy = 0
];

const NOT_EXACT_PRESETS = [
  { a: 0, b: 1, c: 0, d: 0, e: -1, f: 0, g: 0, h: 0 }, // y dx - x dy = 0
  { a: 1, b: 2, c: 3, d: 0, e: 5, f: 2, g: 1, h: 0 }, // b!=e va c!=2g
  { a: 2, b: 4, c: 2, d: 1, e: 4, f: -2, g: 3, h: 0 }, // b=e, lekin c!=2g
];

function AiTutor() {
  const [coeffs, setCoeffs] = useState({
    a: '0',
    b: '0',
    c: '2',
    d: '3',
    e: '0',
    f: '-4',
    g: '1',
    h: '0',
  });

  const [solved, setSolved] = useState({
    a: 0,
    b: 0,
    c: 2,
    d: 3,
    e: 0,
    f: -4,
    g: 1,
    h: 0,
  });

  const updateField = (key, val) => {
    setCoeffs((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (preset) => {
    const strObj = {};
    Object.keys(preset).forEach((k) => {
      strObj[k] = String(preset[k]);
    });
    setCoeffs(strObj);
    setSolved(preset);
  };

  const handleSolve = (ev) => {
    ev?.preventDefault();
    setSolved({
      a: Number(coeffs.a) || 0,
      b: Number(coeffs.b) || 0,
      c: Number(coeffs.c) || 0,
      d: Number(coeffs.d) || 0,
      e: Number(coeffs.e) || 0,
      f: Number(coeffs.f) || 0,
      g: Number(coeffs.g) || 0,
      h: Number(coeffs.h) || 0,
    });
  };

  const handleClear = () => {
    const zero = { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0, h: 0 };
    applyPreset(zero);
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { a, b, c, d, e, f, g, h } = solved;

    const pTex = formatPolyTerms([
      { coef: a, varPart: 'x' },
      { coef: b, varPart: 'y' },
      { coef: c, varPart: 'xy' },
      { coef: d, varPart: '' },
    ]);

    const qTex = formatPolyTerms([
      { coef: e, varPart: 'x' },
      { coef: f, varPart: 'y' },
      { coef: g, varPart: 'x^2' },
      { coef: h, varPart: '' },
    ]);

    const dPyTex = formatPolyTerms([
      { coef: c, varPart: 'x' },
      { coef: b, varPart: '' },
    ]);

    const dQxTex = formatPolyTerms([
      { coef: 2 * g, varPart: 'x' },
      { coef: e, varPart: '' },
    ]);

    const isBEqE = Math.abs(b - e) < 1e-8;
    const isCEq2G = Math.abs(c - 2 * g) < 1e-8;
    const isExact = isBEqE && isCEq2G;

    if (!isExact) {
      const mismatches = [];
      if (!isBEqE) {
        mismatches.push(
          `Ozod son hadlar mos emas: $b = ${fmtNum(b)} \\neq e = ${fmtNum(e)}$ (to'g'rilash uchun $e = ${fmtNum(b)}$ bo'lishi kerak).`,
        );
      }
      if (!isCEq2G) {
        mismatches.push(
          `$x$ oldidagi koeffitsiyentlar mos emas: $c = ${fmtNum(c)} \\neq 2g = ${fmtNum(2 * g)}$ (to'g'rilash uchun $g = ${toLatexFrac(c / 2)}$ yoki $c = ${fmtNum(2 * g)}$ bo'lishi kerak).`,
        );
      }

      return {
        isExact: false,
        steps: [
          {
            title: '1-qadam: P(x, y) va Q(x, y) ni ajratib yozamiz',
            tex: `P(x, y) = ${pTex}, \\qquad Q(x, y) = ${qTex}`,
          },
          {
            title: '2-qadam: Xususiy hosilalarni hisoblab solishtiramiz',
            tex: `\\frac{\\partial P}{\\partial y} = ${dPyTex}, \\qquad \\frac{\\partial Q}{\\partial x} = ${dQxTex}`,
            explanation: 'Ikkala xususiy hosila aynan teng chiqmadi!',
          },
        ],
        mismatches,
        projectorNote:
          '«Diqqat qilinglar: P dan y bo‘yicha va Q dan x bo‘yicha olingan hosilalar teng chiqmadi! Demak, bu to‘la differensialli tenglama EMAS — bu yerda integrallovchi ko‘paytuvchi μ kerak bo‘ladi.»',
      };
    }

    const intPTex = formatPolyTerms(
      [
        { coef: a / 2, varPart: 'x^2' },
        { coef: b, varPart: 'xy' },
        { coef: c / 2, varPart: 'x^2 y' },
        { coef: d, varPart: 'x' },
      ],
      '\\varphi(y)',
    );

    const dUyLeftTex = formatPolyTerms(
      [
        { coef: b, varPart: 'x' },
        { coef: c / 2, varPart: 'x^2' },
      ],
      "\\varphi'(y)",
    );

    const phiPrimeTex = formatPolyTerms([
      { coef: f, varPart: 'y' },
      { coef: h, varPart: '' },
    ]);

    const phiTex = formatPolyTerms([
      { coef: f / 2, varPart: 'y^2' },
      { coef: h, varPart: 'y' },
    ]);

    const finalUTex = formatPolyTerms([
      { coef: a / 2, varPart: 'x^2' },
      { coef: b, varPart: 'xy' },
      { coef: c / 2, varPart: 'x^2 y' },
      { coef: d, varPart: 'x' },
      { coef: f / 2, varPart: 'y^2' },
      { coef: h, varPart: 'y' },
    ]);

    return {
      isExact: true,
      steps: [
        {
          title: '1-qadam: P(x, y) va Q(x, y) ni ajratib yozamiz',
          tex: `P(x, y) = ${pTex}, \\qquad Q(x, y) = ${qTex}`,
        },
        {
          title: '2-qadam: Oltin shartni tekshiramiz — ∂P/∂y = ∂Q/∂x!',
          tex: `\\frac{\\partial P}{\\partial y} = ${dPyTex} = \\frac{\\partial Q}{\\partial x} \\; \\checkmark`,
          explanation: 'Har ikkala xususiy hosila teng — tenglama TO‘LA DIFFERENSIALLI!',
        },
        {
          title: '3-qadam: P(x, y) ni x bo‘yicha integrallaymiz (+ φ(y))',
          tex: `U(x, y) = \\int (${pTex})\\,dx + \\varphi(y) = ${intPTex}`,
          explanation: '$y$ o‘zgarmas son deb qaralib $x$ bo‘yicha integrallandi.',
        },
        {
          title: '4-qadam: ∂U/∂y = Q tenglikdan φ(y) ni topamiz',
          texLines: [
            `${dUyLeftTex} = ${qTex} \\implies \\varphi'(y) = ${phiPrimeTex}`,
            `\\varphi(y) = \\int (${phiPrimeTex})\\,dy = ${phiTex}`,
          ],
          explanation: 'Bir xil $x$ va $x^2$ li hadlar qisqarib, faqat $y$ ga bog‘liq qism qoldi.',
        },
        {
          isCheck: true,
          title: '5-qadam: Yakuniy umumiy integral U(x, y) = C',
          tex: `${finalUTex} = C`,
          explanation: 'Topilgan $\\varphi(y)$ ni $U(x, y)$ ga qo‘yib yakuniy javobni oldik!',
        },
      ],
      projectorNote:
        '«Bolalar, avval ∂P/∂y = ∂Q/∂x tengligiga ishonch hosil qildik! Keyin P ni integrallab + φ(y) yozdik, U dan y bo‘yicha hosila olib Q ga tenglaganimizda esa barcha x li hadlar chiroyli qisqarib ketdi!»',
    };
  }, [solved]);

  const inputCell = (key, label, suffix) => (
    <label className="flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold dark:border-slate-700 dark:bg-slate-900">
      <span className="text-xs text-slate-400">{label}=</span>
      <input
        type="number"
        step="1"
        value={coeffs[key]}
        onChange={(ev) => updateField(key, ev.target.value)}
        className="w-12 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
      />
      {suffix && <MathTex math={suffix} />}
    </label>
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — To&apos;la Differensialli DT Tekshiruvchi va Yechuvchisi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <RichMath text="$(a x + b y + c x y + d)\,dx + (e x + f y + g x^2 + h)\,dy = 0$ shabloniga koeffitsiyentlarni kiriting." />
        </p>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-sky-100 px-2.5 py-1 text-xs font-extrabold text-sky-800 dark:bg-sky-900/60 dark:text-sky-200">
              P(x, y) · dx:
            </span>
            {inputCell('a', 'a', 'x +')}
            {inputCell('b', 'b', 'y +')}
            {inputCell('c', 'c', 'xy +')}
            {inputCell('d', 'd', '')}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
              Q(x, y) · dy:
            </span>
            {inputCell('e', 'e', 'x +')}
            {inputCell('f', 'f', 'y +')}
            {inputCell('g', 'g', 'x^2 +')}
            {inputCell('h', 'h', '')}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
          <button
            type="button"
            onClick={() =>
              applyPreset(EXACT_PRESETS[Math.floor(Math.random() * EXACT_PRESETS.length)])
            }
            className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 sm:text-sm"
          >
            🎲 To&apos;la differensialli misol
          </button>
          <button
            type="button"
            onClick={() =>
              applyPreset(NOT_EXACT_PRESETS[Math.floor(Math.random() * NOT_EXACT_PRESETS.length)])
            }
            className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200 sm:text-sm"
          >
            🎲 To&apos;la differensialli EMAS misol
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-sm"
          >
            🧹 Tozalash
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700 sm:text-sm"
          >
            ✨ Tekshir va yech!
          </button>
        </div>
      </form>

      {analysis ? (
        <div className="space-y-6">
          <TeachingSteps steps={analysis.steps} />

          {!analysis.isExact && (
            <div className="space-y-2 rounded-2xl border-2 border-rose-400 bg-rose-50 p-5 dark:border-rose-800 dark:bg-rose-950/40">
              <p className="text-base font-extrabold text-rose-800 dark:text-rose-200">
                ✗ Bu tenglama to&apos;la differensialli EMAS!
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm font-medium text-rose-900 dark:text-rose-100">
                {analysis.mismatches.map((msg, idx) => (
                  <li key={idx}>
                    <RichMath text={msg} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <TipBox title="Proyektorda nima deyish kerak?">
            <RichMath text={analysis.projectorNote} />
          </TipBox>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Koeffitsiyentlarni kiriting va <strong>«✨ Tekshir va yech!»</strong> tugmasini bosing.
        </div>
      )}

      <AiAskPills
        faqs={[
          {
            q: "Nega P ni emas, Q ni y bo'yicha integrallasa ham bo'ladimi?",
            a: "Ha! Xohlasangiz avval $U = \\int Q\\,dy + \\psi(x)$ qilib, keyin $\\frac{\\partial U}{\\partial x} = P$ dan $\\psi(x)$ ni topsangiz ham aynan bir xil javob chiqadi.",
          },
          {
            q: "Agar ∂P/∂y ≠ ∂Q/∂x bo'lsa nima qilamiz?",
            a: "U holda tenglamani integrallovchi ko'paytuvchi $\\mu(x)$ yoki $\\mu(y)$ ga ko'paytirib, to'la differensialli holatga keltiramiz.",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic13({ onSelectTopic }) {
  const topic = getTopicById(13);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <VisualSteps />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
