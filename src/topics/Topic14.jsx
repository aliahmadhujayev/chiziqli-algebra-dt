import { useMemo, useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, toLatexFrac } from '../utils/mathHelpers';

/* -------------------------------------------------------------------------- */
/*  Yordamchi grafik va formatlash funksiyalari                               */
/* -------------------------------------------------------------------------- */

function makeClairautLine(c, a = -1, b = 0, xMin = -4, xMax = 4) {
  return [
    { x: xMin, y: c * xMin + a * c * c + b },
    { x: xMax, y: c * xMax + a * c * c + b },
  ];
}

function makeEnvelopeParabola(a = -1, b = 0, xMin = -4, xMax = 4, steps = 90) {
  const pts = [];
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + i * dx;
    pts.push({ x, y: -(x * x) / (4 * a) + b });
  }
  return pts;
}

function signedTermTex(coef, symbol = '', isFirst = false) {
  if (Math.abs(coef) < 1e-9) return '';
  const absVal = Math.abs(coef);
  const cStr = Math.abs(absVal - 1) < 1e-9 && symbol ? '' : toLatexFrac(absVal);
  if (isFirst) return `${coef < 0 ? '-' : ''}${cStr}${symbol}`;
  return `${coef < 0 ? ' - ' : ' + '}${cStr}${symbol}`;
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Hosilaga nisbatan yechilmagan tenglama nima?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Odatda tenglama <MathTex math="y' = \dots" /> shaklida tayyor ajratilgan bo&apos;ladi.
        Lekin ba&apos;zan <MathTex math="y'" /> tenglama ichida kvadrat yoki kub darajada qatnashib
        qoladi: masalan, <MathTex math="(y')^2 - 5y' + 6 = 0" /> yoki umumiy holda{' '}
        <MathTex math="F(x, y, y') = 0" />.
      </p>

      <div className="rounded-2xl border-2 border-indigo-300 bg-indigo-50/70 p-5 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          Oltin belgilash (Parametr kiritish)
        </p>
        <MathTex
          math="y' = p \qquad \Longleftrightarrow \qquad dy = p \cdot dx"
          block
          className="my-2 text-xl font-extrabold text-indigo-900 dark:text-indigo-100 sm:text-2xl"
        />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Hosila <MathTex math="y'" /> ni qisqa qilib <MathTex math="p" /> harfi bilan almashtirsak,
          tenglama oddiy algebraik yoki oson differensial shaklga tushadi!
        </p>
      </div>

      <SectionTitle>3 ta asosiy tur va yechish usuli</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) Ko'paytuvchilarga ajratish"
          tex="(y')^2 - 5y' + 6 = 0 \implies y'=2, \; y'=3"
          note="Agar $y'$ ga nisbatan kvadrat tenglama bo'lsa, ildizlarni topib, har bir oddiy tenglamani alohida yechamiz."
          accent="indigo"
        />
        <FormulaCard
          title="2) Lagranj tenglamasi"
          tex="y = x\cdot\varphi(p) + \psi(p)"
          note="Ikkala tomondan $x$ bo'yicha hosila olinadi ($y'$ o'rniga $p$ qo'yiladi) $\to p$ ga nisbatan chiziqli tenglama chiqadi."
          accent="amber"
        />
        <FormulaCard
          title="3) Klero tenglamasi (Eng osoni!)"
          tex="y = x\cdot y' + \psi(y') \implies y = C\cdot x + \psi(C)"
          note="Umumiy yechim 1 soniyada: shunchaki $y'$ o'rniga $C$ qo'yasiz! Maxsus yechim esa $x + \psi'(C) = 0$ dan olinadi."
          accent="emerald"
        />
      </div>

      <TipBox title="Maxsus yechim (O'rama chiziq) nima?">
        <span>
          Klero tenglamasining umumiy yechimi — bu cheksiz ko&apos;p{' '}
          <strong>to&apos;g&apos;ri chiziqlar</strong> oilasi. Ularning hammasiga bittadan nuqtada
          urinib o&apos;tuvchi egri chiziq esa <strong>o&apos;rama chiziq (maxsus yechim)</strong>{' '}
          deyiladi! Uni topish uchun umumiy yechimdan <MathTex math="C" /> bo&apos;yicha hosila
          olib 0 ga tenglaymiz.
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar (2 rejim)                                          */
/* -------------------------------------------------------------------------- */

const CLAIRAUT_STEP_LABELS = [
  "1-qadam: y' o'rniga C qo'yib umumiy yechimni (to'g'ri chiziqlar) olamiz",
  '2-qadam: C bo‘yicha hosila olib maxsus yechimni (o‘rama parabola) topamiz',
  '3-qadam: Interaktiv SVG grafikda urinma to‘g‘ri chiziqni sirpantiring!',
];

const PARAM_STEP_LABELS = [
  "1-qadam: y' = p parametr kiritamiz (Misol: y = (y')² + 2y')",
  '2-qadam: Differensial olamiz (dy = p·dx dan foydalanamiz)',
  '3-qadam: Parametrik umumiy yechim va ko‘paytuvchili misol eslatmasi',
];

function VisualSteps() {
  const [mode, setMode] = useState('clairaut'); // 'clairaut' | 'param'
  const [stepIdx, setStepIdx] = useState(2);
  const [cVal, setCVal] = useState(1);

  const stepLabels = mode === 'clairaut' ? CLAIRAUT_STEP_LABELS : PARAM_STEP_LABELS;

  const handleMode = (nextMode) => {
    setMode(nextMode);
    setStepIdx(nextMode === 'clairaut' ? 2 : 0);
  };

  // Klero: y = x*y' - (y')^2 -> a = -1, b = 0 -> parabola y = x^2 / 4, urinma nuqta (2C, C^2)
  const ghostLines = useMemo(
    () =>
      [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((c) => ({
        color: '#94a3b8',
        strokeWidth: 1.4,
        dashed: true,
        points: makeClairautLine(c, -1, 0),
      })),
    [],
  );

  const envelopeCurve = useMemo(
    () => ({
      color: '#ef4444',
      strokeWidth: 3.6,
      points: makeEnvelopeParabola(-1, 0),
    }),
    [],
  );

  const activeTangent = useMemo(
    () => ({
      color: '#4f46e5',
      strokeWidth: 3.2,
      points: makeClairautLine(cVal, -1, 0),
    }),
    [cVal],
  );

  const tangentPt = {
    x: 2 * cVal,
    y: cVal * cVal,
    color: '#ef4444',
    label: `Urinish (${fmtNum(2 * cVal)}, ${fmtNum(cVal * cVal)})`,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Qadamma-qadam vizual namoyish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang va Klero o&apos;rama chizig&apos;i yoki parametr kiritish usulini jonli
            kuzating.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleMode('clairaut')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'clairaut'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Klero va O&apos;rama chiziq (SVG Grafik)
          </button>
          <button
            type="button"
            onClick={() => handleMode('param')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'param'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="2. Parametr kiritish ($y' = p$)" />
          </button>
        </div>
      </div>

      {/* Qadam tugmalari */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap gap-2">
          {stepLabels.map((_, idx) => (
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
            onClick={() => setStepIdx((s) => (s < stepLabels.length - 1 ? s + 1 : 0))}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 sm:text-sm"
          >
            {stepIdx < stepLabels.length - 1 ? 'Keyingi qadam →' : '↺ Boshidan boshlash'}
          </button>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900 sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
            {stepIdx + 1} / {stepLabels.length} bosqich
          </span>
          <h4 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            {stepLabels[stepIdx]}
          </h4>
        </div>

        {mode === 'clairaut' && (
          <>
            {stepIdx === 0 && (
              <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
                <p className="mb-2 text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">
                  Misol: y = x·y&apos; - (y&apos;)²
                </p>
                <MathTex
                  math="y = x \cdot y' - (y')^2 \quad \xrightarrow{y' \to C} \quad y = C\cdot x - C^2"
                  block
                  className="text-xl font-extrabold"
                />
                <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Har bir <MathTex math="C" /> soniga tekislikda bitta to&apos;g&apos;ri chiziq mos
                  keladi!
                </p>
              </div>
            )}

            {stepIdx === 1 && (
              <div className="space-y-4 rounded-2xl border-2 border-rose-300 bg-rose-50/70 p-5 text-center dark:border-rose-800 dark:bg-rose-950/40">
                <p className="text-xs font-extrabold uppercase text-rose-700 dark:text-rose-300">
                  C bo&apos;yicha hosila olib 0 ga tenglaymiz:
                </p>
                <MathTex
                  math="\frac{d}{dC}(C x - C^2) = x - 2C = 0 \implies C = \frac{x}{2}"
                  block
                  className="text-lg font-extrabold"
                />
                <div className="rounded-xl bg-white p-4 dark:bg-slate-900">
                  <MathTex
                    math="y = \left(\frac{x}{2}\right)x - \left(\frac{x}{2}\right)^2 = \frac{x^2}{4}"
                    block
                    className="text-xl font-extrabold text-rose-600 dark:text-rose-400"
                  />
                  <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-400">
                    Bu parabola — barcha to&apos;g&apos;ri chiziqlarni o&apos;rab turuvchi maxsus yechim!
                  </p>
                </div>
              </div>
            )}

            {stepIdx === 2 && (
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="space-y-4 lg:col-span-2">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-extrabold">Urinma chiziq C:</span>
                      <span className="rounded-lg bg-indigo-600 px-3 py-1 text-sm font-extrabold text-white">
                        C = {fmtNum(cVal)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="-3"
                      max="3"
                      step="0.25"
                      value={cVal}
                      onChange={(e) => setCVal(Number(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                    <MathTex
                      math={`y = ${fmtNum(cVal)}x - (${fmtNum(cVal)})^2`}
                      block
                      className="mt-3 text-base font-extrabold text-indigo-800 dark:text-indigo-200"
                    />
                  </div>
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100">
                    Slayderni suring! Ko&apos;k to&apos;g&apos;ri chiziq qizil{' '}
                    <MathTex math="y = \frac{x^2}{4}" /> parabolaga har doim{' '}
                    <strong>aynan bitta nuqtada</strong> urinib sirpanadi. Kulrang izlar esa butun
                    o&apos;rama oilani ko&apos;rsatadi!
                  </div>
                </div>
                <div className="lg:col-span-3">
                  <OdeGraph
                    xMin={-4}
                    xMax={4}
                    yMin={-3}
                    yMax={5}
                    curves={[...ghostLines, envelopeCurve, activeTangent]}
                    points={[tangentPt]}
                    caption="Qizil: maxsus o'rama parabola y = x²/4 | Ko'k: urinma chiziq"
                  />
                </div>
              </div>
            )}
          </>
        )}

        {mode === 'param' && (
          <>
            {stepIdx === 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50 p-4 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
                  <p className="text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">
                    1-misol: y = (y&apos;)² + 2y&apos;
                  </p>
                  <MathTex math="y' = p \implies y = p^2 + 2p" block className="mt-2 text-xl font-extrabold" />
                </div>
                <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
                  <p className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    2-misol (Kvadrat): (y&apos;)² - 4 = 0
                  </p>
                  <MathTex math="p^2 - 4 = 0 \implies p_1 = 2, \; p_2 = -2" block className="mt-2 text-xl font-extrabold" />
                </div>
              </div>
            )}

            {stepIdx === 1 && (
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 text-center dark:border-amber-800 dark:bg-amber-950/40">
                <p className="mb-2 text-xs font-extrabold uppercase text-amber-700 dark:text-amber-300">
                  Har ikki tomondan differensial olamiz (dy = p·dx):
                </p>
                <MathTex
                  math="dy = (2p + 2)\,dp \quad \Longrightarrow \quad p\,dx = (2p + 2)\,dp"
                  block
                  className="text-lg font-extrabold sm:text-xl"
                />
                <MathTex
                  math="dx = \left(2 + \frac{2}{p}\right)dp"
                  block
                  className="mt-3 text-xl font-extrabold text-indigo-700 dark:text-indigo-300"
                />
              </div>
            )}

            {stepIdx === 2 && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-5 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
                  <p className="mb-1 text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    Integrallab x(p) ni topamiz:
                  </p>
                  <MathTex
                    math="\begin{cases} x = 2p + 2\ln|p| + C \\ y = p^2 + 2p \end{cases}"
                    block
                    className="my-2 text-lg font-extrabold"
                  />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Bu parametrik ko&apos;rinishdagi aniq umumiy yechim!
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-indigo-300 bg-indigo-50 p-5 text-center dark:border-indigo-700 dark:bg-indigo-950/40">
                  <p className="mb-1 text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">
                    (y&apos;)² - 4 = 0 ning yechimlari:
                  </p>
                  <MathTex
                    math="y = 2x + C \quad \text{va} \quad y = -2x + C"
                    block
                    className="my-3 text-lg font-extrabold"
                  />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Ya&apos;ni <MathTex math="(y - 2x - C)(y + 2x - C) = 0" />.
                  </p>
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
    question: 'Hosilaga nisbatan yechilmagan tenglamalarda qaysi parametr kiritiladi?',
    options: ['$p = y^2$', "$p = y'$", '$p = x + y$', '$p = C$'],
    correctIndex: 1,
    explanation:
      "Birinchi hosila $y'$ ni qulaylik uchun $p$ harfi bilan belgilaymiz ($dy = p\\,dx$).",
  },
  {
    question: "$(y')^2 - 9 = 0$ tenglama qanday ikkita oddiy tenglamaga ajraladi?",
    options: [
      "$y' = 9$ va $y' = 0$",
      "$y' = 3$ va $y' = -3$",
      "$y = 3$ va $y = -3$",
      "$y'' = 3$ va $y'' = -3$",
    ],
    correctIndex: 1,
    explanation: "$(y' - 3)(y' + 3) = 0 \\implies y' = 3$ va $y' = -3$ bo‘ladi.",
  },
  {
    question:
      "Klero tenglamasi $y = x\\cdot y' + \\psi(y')$ ning umumiy yechimini topishning eng tezkor usuli qanday?",
    options: [
      'Diskriminant hisoblash',
      "$y'$ o'rniga $C$ qo'yish: $y = C\\cdot x + \\psi(C)$",
      'Ikkala tomonni nolga tenglash',
      '$y = x^2$ deb olish',
    ],
    correctIndex: 1,
    explanation:
      "Klero tenglamasining o'ziga xos mo'jizasi — umumiy yechimda $y'$ shunchaki o'zgarmas $C$ ga aylanadi!",
  },
  {
    question: 'Klero tenglamasining umumiy yechimi geometrik jihatdan nimani ifodalaydi?',
    options: [
      'Konsentrik aylanalar oilasini',
      'To‘g‘ri chiziqlar oilasini',
      'Faqat bitta nuqtani',
      'Sinusoidalar oilasini',
    ],
    correctIndex: 1,
    explanation:
      '$y = C\\cdot x + \\psi(C)$ da har bir $C$ ga bitta to‘g‘ri chiziq tenglamasi ($y = kx + b$) mos keladi.',
  },
  {
    question:
      'Klero tenglamasining maxsus yechimi umumiy yechim to‘g‘ri chiziqlariga nisbatan qanday chiziq bo‘ladi?',
    options: [
      'Ularga perpendikulyar chiziq',
      'O‘rama chiziq — barcha to‘g‘ri chiziqlarga urinma',
      'Ularga parallel chiziq',
      'Asimptota',
    ],
    correctIndex: 1,
    explanation:
      'Maxsus yechim — oiladagi barcha to‘g‘ri chiziqlarga urinma bo‘lib o‘tuvchi o‘rama egri chiziqdir.',
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (Klero va Kvadrat tenglama kalkulyatori)                  */
/* -------------------------------------------------------------------------- */

const RANDOM_CLAIRAUT = [
  { a: -1, b: 0 },
  { a: 1, b: 2 },
  { a: -2, b: 1 },
  { a: 0.5, b: -1 },
];

const RANDOM_QUAD = [
  { a: 1, b: -5, c: 6 },
  { a: 1, b: 0, c: -9 },
  { a: 1, b: -1, c: -6 },
  { a: 2, b: -6, c: 4 },
];

function AiTutor() {
  const [mode, setMode] = useState('clairaut'); // 'clairaut' | 'quadratic'
  const [aInput, setAInput] = useState('-1');
  const [bInput, setBInput] = useState('2');
  const [cInput, setCInput] = useState('6');

  const [solved, setSolved] = useState({
    mode: 'clairaut',
    a: -1,
    b: 2,
    c: 6,
  });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'clairaut') {
      setAInput('-1');
      setBInput('2');
      setSolved({ mode: 'clairaut', a: -1, b: 2, c: 0 });
    } else {
      setAInput('1');
      setBInput('-5');
      setCInput('6');
      setSolved({ mode: 'quadratic', a: 1, b: -5, c: 6 });
    }
  };

  const handleSolve = (e) => {
    e?.preventDefault();
    setSolved({
      mode,
      a: Number(aInput) || 0,
      b: Number(bInput) || 0,
      c: Number(cInput) || 0,
    });
  };

  const handleRandom = () => {
    if (mode === 'clairaut') {
      const pick = RANDOM_CLAIRAUT[Math.floor(Math.random() * RANDOM_CLAIRAUT.length)];
      setAInput(String(pick.a));
      setBInput(String(pick.b));
      setSolved({ mode: 'clairaut', a: pick.a, b: pick.b, c: 0 });
    } else {
      const pick = RANDOM_QUAD[Math.floor(Math.random() * RANDOM_QUAD.length)];
      setAInput(String(pick.a));
      setBInput(String(pick.b));
      setCInput(String(pick.c));
      setSolved({ mode: 'quadratic', ...pick });
    }
  };

  const handleClear = () => {
    setAInput('1');
    setBInput('0');
    setCInput('0');
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { mode: m, a, b, c } = solved;

    if (Math.abs(a) < 1e-9) {
      return { error: 'a koeffitsiyenti 0 bo‘lishi mumkin emas! Iltimos, a ≠ 0 kiriting.' };
    }

    if (m === 'clairaut') {
      // y = x*y' + a*(y')^2 + b
      const aTex = toLatexFrac(a);
      const bTerm = b === 0 ? '' : ` ${b > 0 ? '+' : '-'} ${toLatexFrac(Math.abs(b))}`;
      const genTex = `y = C x${signedTermTex(a, 'C^2', false)}${bTerm}`;

      const coefEnv = -1 / (4 * a);
      const envTex = `y = ${toLatexFrac(coefEnv)} x^2${bTerm}`;
      const twoATex = toLatexFrac(2 * a);

      const envelope = {
        color: '#ef4444',
        strokeWidth: 3.6,
        points: makeEnvelopeParabola(a, b, -4, 4),
      };
      const tangents = [-2, -1, 0, 1, 2].map((cv, idx) => ({
        color: idx === 3 ? '#4f46e5' : '#94a3b8',
        strokeWidth: idx === 3 ? 2.8 : 1.5,
        dashed: idx !== 3,
        points: makeClairautLine(cv, a, b, -4, 4),
      }));

      const allY = [...envelope.points, ...tangents.flatMap((t) => t.points)].map((p) => p.y);
      const yMin = Math.max(-12, Math.floor(Math.min(...allY, -3) - 1));
      const yMax = Math.min(12, Math.ceil(Math.max(...allY, 3) + 1));

      const steps = [
        {
          title: "1-qadam: Klero tenglamasida y' o'rniga C qo'yamiz",
          tex: `y = x\\cdot y'${signedTermTex(a, "(y')^2", false)}${bTerm} \\quad\\Longrightarrow\\quad ${genTex}`,
          explanation: 'Bu to‘g‘ri chiziqlar oilasi ko‘rinishidagi umumiy yechim!',
        },
        {
          title: '2-qadam: C bo‘yicha hosila olib 0 ga tenglaymiz',
          tex: `\\frac{d}{dC}\\left(C x${signedTermTex(a, 'C^2', false)}${bTerm}\\right) = x + (${twoATex})C = 0 \\implies C = -\\frac{x}{${twoATex}}`,
          explanation: 'Urinish nuqtasida $C$ ni $x$ orqali topib oldik.',
        },
        {
          isCheck: true,
          title: '3-qadam: Topilgan C ni qo‘yib maxsus yechimni (o‘rama parabola) olamiz',
          tex: `y = x\\left(-\\frac{x}{${twoATex}}\\right) + (${aTex})\\left(-\\frac{x}{${twoATex}}\\right)^2${bTerm} \\implies ${envTex}`,
          explanation:
            'Qizil parabola oiladagi barcha to‘g‘ri chiziqlarga urinma bo‘lib o‘tadi!',
        },
      ];

      return {
        steps,
        curves: [...tangents, envelope],
        points: [{ x: -2 * a * 1, y: a * 1 + b + (-2 * a * 1), color: '#ef4444', label: 'C=1 urinish' }].map(
          () => ({
            x: -2 * a,
            y: 1 * (-2 * a) + a + b,
            color: '#ef4444',
            label: `C=1 (${fmtNum(-2 * a)}, ${fmtNum(-a + b)})`,
          }),
        ),
        xMin: -4,
        xMax: 4,
        yMin,
        yMax,
        caption: `Qizil: maxsus yechim y = ${fmtNum(coefEnv)}x² ${b >= 0 ? '+' : '-'} ${fmtNum(Math.abs(b))} | Ko'k: C=1 urinma`,
        projectorNote:
          '«Klero tenglamasini ko‘rishimiz bilan 1 soniyada y′ o‘rniga C yozib umumiy yechimni olamiz! Keyin C bo‘yicha hosila olib nolga tenglasak, barcha chiziqlarni o‘rab turuvchi qizil parabola chiqadi.»',
      };
    }

    // Kvadrat ko'rinish: a*(y')^2 + b*y' + c = 0
    const quadEqTex = `${signedTermTex(a, "(y')^2", true)}${signedTermTex(b, "y'", false)}${signedTermTex(c, '', false)} = 0`;
    const disc = b * b - 4 * a * c;
    const discTex = `D = (${fmtNum(b)})^2 - 4\\cdot(${fmtNum(a)})\\cdot(${fmtNum(c)}) = ${fmtNum(disc)}`;

    if (disc < -1e-9) {
      return {
        steps: [
          {
            title: "1-qadam: y' = p deb belgilab kvadrat tenglama tuzamiz",
            tex: `${quadEqTex} \\quad\\implies\\quad ${signedTermTex(a, 'p^2', true)}${signedTermTex(b, 'p', false)}${signedTermTex(c, '', false)} = 0`,
          },
          {
            title: '2-qadam: Diskriminant manfiy (D < 0) chiqdi!',
            tex: discTex,
            explanation:
              "Haqiqiy $p$ ildizlar mavjud emas — demak bu tenglamaning haqiqiy yechimlari yo'q!",
          },
        ],
        curves: null,
        projectorNote:
          '«Diskriminant D < 0 chiqdi! Demak, hech qanday haqiqiy hosila qiymati bu tenglamani qanoatlantirmaydi — haqiqiy yechim mavjud emas.»',
      };
    }

    const sqrtD = Math.sqrt(Math.max(0, disc));
    const p1 = (-b - sqrtD) / (2 * a);
    const p2 = (-b + sqrtD) / (2 * a);
    const p1Tex = toLatexFrac(p1);
    const p2Tex = toLatexFrac(p2);

    const factor1 = `y${signedTermTex(-p1, 'x', false)} - C`;
    const factor2 = `y${signedTermTex(-p2, 'x', false)} - C`;

    const isSame = Math.abs(p1 - p2) < 1e-8;
    const genCombTex = isSame
      ? `y = ${p1Tex}x + C`
      : `(${factor1})(${factor2}) = 0`;

    const cLines = [-1, 0, 1].flatMap((cv, i) => [
      {
        color: i === 1 ? '#4f46e5' : '#94a3b8',
        strokeWidth: i === 1 ? 3 : 1.4,
        dashed: i !== 1,
        points: [
          { x: -3, y: p1 * -3 + cv },
          { x: 3, y: p1 * 3 + cv },
        ],
      },
      ...(isSame
        ? []
        : [
            {
              color: i === 1 ? '#10b981' : '#cbd5e1',
              strokeWidth: i === 1 ? 3 : 1.4,
              dashed: i !== 1,
              points: [
                { x: -3, y: p2 * -3 + cv },
                { x: 3, y: p2 * 3 + cv },
              ],
            },
          ]),
    ]);

    const steps = [
      {
        title: "1-qadam: y' = p parametrini kiritamiz",
        tex: `${quadEqTex} \\quad\\implies\\quad ${signedTermTex(a, 'p^2', true)}${signedTermTex(b, 'p', false)}${signedTermTex(c, '', false)} = 0`,
        explanation: 'Endi buni $p$ ga nisbatan oddiy kvadrat tenglama sifatida yechamiz.',
      },
      {
        title: '2-qadam: Diskriminant D va p₁, p₂ ildizlarni topamiz',
        texLines: [
          discTex,
          isSame ? `p_1 = p_2 = ${p1Tex}` : `p_1 = ${p1Tex}, \\qquad p_2 = ${p2Tex}`,
        ],
        explanation: isSame
          ? 'Bitta takroriy ildiz chiqdi.'
          : 'Tenglama ikkita oddiy 1-tartibli tenglamaga ajraldi!',
      },
      {
        isCheck: true,
        title: '3-qadam: Har birini integrallab umumiy yechimni yozamiz',
        texLines: isSame
          ? [`y' = ${p1Tex} \\implies y = ${p1Tex}x + C`]
          : [
              `y' = ${p1Tex} \\implies y = ${p1Tex}x + C, \\qquad y' = ${p2Tex} \\implies y = ${p2Tex}x + C`,
              `\\text{Yakuniy umumiy yechim: } ${genCombTex}`,
            ],
        explanation: "Ikkala to'g'ri chiziqlar oilasi birgalikda umumiy yechimni beradi.",
      },
    ];

    return {
      steps,
      curves: cLines,
      points: [],
      xMin: -3,
      xMax: 3,
      yMin: -6,
      yMax: 6,
      caption: isSame
        ? `y = ${fmtNum(p1)}x + C parallel to'g'ri chiziqlar`
        : `Ko'k: p₁=${fmtNum(p1)} oilasi | Yashil: p₂=${fmtNum(p2)} oilasi`,
      projectorNote:
        '«Bolalar, bu yerda y′ kvadrat darajada turibdi — shunchaki y′ ni p harfi bilan belgilab maktab usulida diskriminant bilan p₁, p₂ ni topdik va har birini alohida integrallab qo‘ydik!»',
    };
  }, [solved]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            AI Ustoz — Klero va Kvadrat DT Yechuvchisi
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang va koeffitsiyentlarni kiriting — tizim umumiy hamda maxsus yechimni
            tushuntiradi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchMode('clairaut')}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'clairaut'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Klero tenglamasi
          </button>
          <button
            type="button"
            onClick={() => switchMode('quadratic')}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'quadratic'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Kvadrat ko&apos;rinishdagi DT
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        {mode === 'clairaut' ? (
          <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
            <MathTex math="y = x \cdot y' +" />
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">a =</span>
              <input
                type="number"
                step="0.5"
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="\cdot (y')^2 +" />
            </label>
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">b =</span>
              <input
                type="number"
                step="1"
                value={bInput}
                onChange={(e) => setBInput(e.target.value)}
                className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
            </label>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">a =</span>
              <input
                type="number"
                step="1"
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                className="w-14 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="\cdot (y')^2 +" />
            </label>
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">b =</span>
              <input
                type="number"
                step="1"
                value={bInput}
                onChange={(e) => setBInput(e.target.value)}
                className="w-14 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="\cdot y' +" />
            </label>
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">c =</span>
              <input
                type="number"
                step="1"
                value={cInput}
                onChange={(e) => setCInput(e.target.value)}
                className="w-14 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="= 0" />
            </label>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleRandom}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            🎲 Tasodifiy misol
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            🧹 Tozalash
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700"
          >
            ✨ Yech va tushuntir!
          </button>
        </div>
      </form>

      {analysis?.error ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-bold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {analysis.error}
        </div>
      ) : analysis ? (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-5">
            <div className={analysis.curves ? 'lg:col-span-3' : 'lg:col-span-5'}>
              <TeachingSteps steps={analysis.steps} />
            </div>
            {analysis.curves && (
              <div className="lg:col-span-2">
                <OdeGraph
                  xMin={analysis.xMin}
                  xMax={analysis.xMax}
                  yMin={analysis.yMin}
                  yMax={analysis.yMax}
                  curves={analysis.curves}
                  points={analysis.points}
                  caption={analysis.caption}
                />
              </div>
            )}
          </div>

          <TipBox title="Proyektorda nima deyish kerak?">
            <RichMath text={analysis.projectorNote} />
          </TipBox>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Koeffitsiyentlarni kiriting va <strong>«✨ Yech va tushuntir!»</strong> tugmasini bosing.
        </div>
      )}

      <AiAskPills
        faqs={[
          {
            q: 'Maxsus yechim umumiy yechimdan C ni tanlab olinadimi?',
            a: "Yo'q! Maxsus yechim — hech qanday $C$ qiymatiga mos kelmaydigan, lekin oiladagi barcha chiziqlarga urinma bo'lib o'tadigan alohida egri chiziqdir (shuning uchun ham u «maxsus» deyiladi).",
          },
          {
            q: 'Lagranj va Klero tenglamalari bir-biridan nimasi bilan farq qiladi?',
            a: "Kleroda $y'$ oldida faqat $x$ turadi ($y = x y' + \\psi(y')$). Lagranjda esa $x$ ga $y'$ ning boshqa funksiyasi $\\varphi(y')$ ko'paytiriladi ($y = x\\varphi(y') + \\psi(y')$).",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic14({ onSelectTopic }) {
  const topic = getTopicById(14);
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
