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
/*  Yordamchi matematik funksiyalar                                           */
/* -------------------------------------------------------------------------- */

function signedCoeffTerm(coef, symbol, isFirst = false) {
  if (Math.abs(coef) < 1e-9) return '';
  const absVal = Math.abs(coef);
  const cStr = Math.abs(absVal - 1) < 1e-9 && symbol ? '' : toLatexFrac(absVal);
  if (isFirst) return `${coef < 0 ? '-' : ''}${cStr}${symbol}`;
  return `${coef < 0 ? ' - ' : ' + '}${cStr}${symbol}`;
}

function expArgTex(k) {
  if (Math.abs(k - 1) < 1e-9) return 'x';
  if (Math.abs(k + 1) < 1e-9) return '-x';
  return `${toLatexFrac(k)}x`;
}

function buildSecondOrderPts(evalFn, xMin, xMax, steps = 160) {
  const pts = [];
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + i * dx;
    const y = evalFn(x);
    if (Number.isFinite(y) && Math.abs(y) <= 25) {
      pts.push({ x, y });
    }
  }
  return pts;
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Ikkinchi tartibli differensial tenglama nima?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Ichida ikkinchi hosila <MathTex math="y''" /> qatnashadigan tenglama{' '}
        <strong>ikkinchi tartibli differensial tenglama</strong> deyiladi. 1-tartibli tenglamada
        bitta <MathTex math="C" /> bo&apos;lsa, ikkinchi tartibli tenglamaning umumiy yechimida har
        doim <strong>IKKITA</strong> ixtiyoriy o&apos;zgarmas son —{' '}
        <MathTex math="C_1" /> va <MathTex math="C_2" /> bo&apos;ladi!
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Eng sodda holat: y'' = f(x)"
          tex="y'' = 6x \xrightarrow{\int} y' = 3x^2 + C_1 \xrightarrow{\int} y = x^3 + C_1 x + C_2"
          note="Ikki marta ketma-ket integrallanadi (masalan, fizikada tezlanishdan tezlikka, tezlikdan yo'lga o'tish)."
          accent="indigo"
        />
        <FormulaCard
          title="Asosiy mavzu: O'zgarmas koeffitsiyentli"
          tex="y'' + p \cdot y' + q \cdot y = 0"
          note="Bu tenglama tebranishlar (prujina, mayatnik) va elektr zanjirlarni tasvirlaydi. $p$ va $q$ — oddiy sonlar."
          accent="emerald"
        />
      </div>

      <SectionTitle>Oltin kalit: Xarakteristik tenglama</SectionTitle>
      <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800/70 dark:bg-indigo-950/30">
        <p className="mb-3 text-center text-sm font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          Hosila o&apos;rniga k darajasini qo&apos;yamiz!
        </p>
        <div className="grid items-center gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-indigo-200 bg-white p-3 text-center dark:border-indigo-800 dark:bg-slate-900">
            <MathTex math="y'' \longrightarrow k^2" block className="text-lg font-extrabold" />
          </div>
          <div className="rounded-xl border border-indigo-200 bg-white p-3 text-center dark:border-indigo-800 dark:bg-slate-900">
            <MathTex math="y' \longrightarrow k" block className="text-lg font-extrabold" />
          </div>
          <div className="rounded-xl border border-indigo-200 bg-white p-3 text-center dark:border-indigo-800 dark:bg-slate-900">
            <MathTex math="y \longrightarrow 1" block className="text-lg font-extrabold" />
          </div>
        </div>
        <MathTex
          math="y'' + p\cdot y' + q\cdot y = 0 \quad \Longrightarrow \quad k^2 + p\cdot k + q = 0"
          block
          className="mt-4 text-lg font-extrabold sm:text-xl"
        />
        <p className="mt-2 text-center text-sm font-medium text-slate-700 dark:text-slate-300">
          Shunchaki maktabdagi oddiy kvadrat tenglama diskriminantini hisoblaymiz:{' '}
          <MathTex math="D = p^2 - 4q" />!
        </p>
      </div>

      <SectionTitle>Diskriminant bo&apos;yicha 3 ta holat</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) D > 0 (Ikki har xil ildiz)"
          tex="y = C_1 e^{k_1 x} + C_2 e^{k_2 x}"
          note="$k_1 \neq k_2$ haqiqiy ildizlar chiqadi. Grafik silliq o'sadi yoki so'nadi (tebranish yo'q)."
          accent="indigo"
        />
        <FormulaCard
          title="2) D = 0 (Bitta karrali ildiz)"
          tex="y = (C_1 + C_2 x)\,e^{kx}"
          note="$k_1 = k_2 = k$ bitta ildiz chiqsa, ikkinchi hadga albatta $x$ ko'paytiriladi!"
          accent="emerald"
        />
        <FormulaCard
          title="3) D < 0 (Kompleks ildiz: α ± iβ)"
          tex="y = e^{\alpha x}\big(C_1\cos(\beta x) + C_2\sin(\beta x)\big)"
          note="Diskriminant manfiy bo'lsa, $\sin$ va $\cos$ paydo bo'lib, to'lqin (tebranish) hosil qiladi!"
          accent="amber"
        />
      </div>

      <TipBox title="Boshlang'ich shartlar (Koshi masalasi)">
        <span>
          <MathTex math="C_1" /> va <MathTex math="C_2" /> ni topish uchun <strong>2 ta</strong>{' '}
          shart kerak: funksiyaning qiymati <MathTex math="y(x_0)" /> va uning tezligi (hosilasi){' '}
          <MathTex math="y'(x_0)" />!
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar ("3 xil ildiz — 3 xil grafik")                     */
/* -------------------------------------------------------------------------- */

const PRESET_EXAMPLES = [
  {
    id: 'd_pos',
    label: "1. D > 0 (Eksponensial o'sish/so'nish)",
    eqTex: "y'' - 3y' + 2y = 0",
    charParts: { a: "y''", b: "- 3y'", c: '+ 2y', k2: 'k^2', k1: '- 3k', k0: '+ 2' },
    p: -3,
    q: 2,
    disc: 1,
    discTex: 'D = (-3)^2 - 4(1)(2) = 9 - 8 = 1 > 0',
    rootsTex: 'k_1 = 1, \\qquad k_2 = 2',
    formulaTex: 'y = C_1 e^{x} + C_2 e^{2x}',
    evalFn: (x, c1, c2) => c1 * Math.exp(x) + c2 * Math.exp(2 * x),
    xMin: -2,
    xMax: 1.8,
    yMin: -6,
    yMax: 8,
    defaultC1: 1,
    defaultC2: 0.5,
  },
  {
    id: 'd_zero',
    label: '2. D = 0 (Karrali ildiz)',
    eqTex: "y'' - 4y' + 4y = 0",
    charParts: { a: "y''", b: "- 4y'", c: '+ 4y', k2: 'k^2', k1: '- 4k', k0: '+ 4' },
    p: -4,
    q: 4,
    disc: 0,
    discTex: 'D = (-4)^2 - 4(1)(4) = 16 - 16 = 0',
    rootsTex: 'k_1 = k_2 = \\frac{4}{2} = 2',
    formulaTex: 'y = (C_1 + C_2 x)\\,e^{2x}',
    evalFn: (x, c1, c2) => (c1 + c2 * x) * Math.exp(2 * x),
    xMin: -2,
    xMax: 1.5,
    yMin: -5,
    yMax: 7,
    defaultC1: 1,
    defaultC2: 1,
  },
  {
    id: 'd_neg',
    label: "3. D < 0 (So'nuvchi tebranish)",
    eqTex: "y'' + 2y' + 5y = 0",
    charParts: { a: "y''", b: "+ 2y'", c: '+ 5y', k2: 'k^2', k1: '+ 2k', k0: '+ 5' },
    p: 2,
    q: 5,
    disc: -16,
    discTex: 'D = 2^2 - 4(1)(5) = 4 - 20 = -16 < 0',
    rootsTex: 'k_{1,2} = -1 \\pm 2i \\quad (\\alpha = -1, \\; \\beta = 2)',
    formulaTex: 'y = e^{-x}\\big(C_1\\cos(2x) + C_2\\sin(2x)\\big)',
    evalFn: (x, c1, c2) => Math.exp(-x) * (c1 * Math.cos(2 * x) + c2 * Math.sin(2 * x)),
    xMin: -0.5,
    xMax: 4,
    yMin: -4,
    yMax: 4,
    defaultC1: 2,
    defaultC2: 1,
  },
];

const VISUAL_STEP_LABELS = [
  "1-qadam: y'' → k², y' → k, y → 1 almashinuvi",
  '2-qadam: Diskriminant D va ildizlarni hisoblash',
  '3-qadam: Mos formulani tanlab umumiy yechim yozish',
  '4-qadam: C₁ va C₂ slayderlari bilan jonli grafik',
];

function VisualSteps() {
  const [presetId, setPresetId] = useState('d_neg');
  const [stepIdx, setStepIdx] = useState(0);
  const [c1, setC1] = useState(2);
  const [c2, setC2] = useState(1);

  const preset = PRESET_EXAMPLES.find((item) => item.id === presetId) || PRESET_EXAMPLES[0];

  const selectPreset = (nextId) => {
    const found = PRESET_EXAMPLES.find((item) => item.id === nextId) || PRESET_EXAMPLES[0];
    setPresetId(nextId);
    setStepIdx(0);
    setC1(found.defaultC1);
    setC2(found.defaultC2);
  };

  const curvePts = useMemo(
    () => buildSecondOrderPts((x) => preset.evalFn(x, c1, c2), preset.xMin, preset.xMax, 180),
    [preset, c1, c2],
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            3 xil ildiz — 3 xil grafik (Qadamma-qadam namoyish)
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Yuqoridan holatni tanlang va <strong>&laquo;Keyingi qadam&raquo;</strong> tugmasi bilan
            xarakteristik tenglamadan grafikkacha bo&apos;lgan yo&apos;lni ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_EXAMPLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                presetId === item.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Qadam paneli */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap gap-2">
          {VISUAL_STEP_LABELS.map((_, idx) => (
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
            onClick={() => setStepIdx((s) => (s < VISUAL_STEP_LABELS.length - 1 ? s + 1 : 0))}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 sm:text-sm"
          >
            {stepIdx < VISUAL_STEP_LABELS.length - 1 ? 'Keyingi qadam →' : '↺ Boshidan boshlash'}
          </button>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900 sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
            {stepIdx + 1} / {VISUAL_STEP_LABELS.length} bosqich
          </span>
          <h4 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            {VISUAL_STEP_LABELS[stepIdx]}
          </h4>
        </div>

        {stepIdx === 0 && (
          <div className="space-y-4">
            <div className="grid items-center gap-3 md:grid-cols-3">
              <div className="rounded-xl border-2 border-sky-400 bg-sky-50 p-4 text-center dark:border-sky-700 dark:bg-sky-950/40">
                <p className="mb-1 text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
                  Berilgan DT
                </p>
                <MathTex math={preset.eqTex} block className="text-lg font-extrabold" />
              </div>
              <div className="text-center text-2xl font-black text-indigo-600">⟹</div>
              <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
                <p className="mb-1 text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                  Xarakteristik tenglama
                </p>
                <MathTex
                  math={`${preset.charParts.k2} ${preset.charParts.k1} ${preset.charParts.k0} = 0`}
                  block
                  className="text-lg font-extrabold"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-100 p-3 text-center text-sm font-bold dark:bg-slate-800">
                <MathTex math={`${preset.charParts.a} \\;\\to\\; ${preset.charParts.k2}`} />
              </div>
              <div className="rounded-lg bg-slate-100 p-3 text-center text-sm font-bold dark:bg-slate-800">
                <MathTex math={`${preset.charParts.b} \\;\\to\\; ${preset.charParts.k1}`} />
              </div>
              <div className="rounded-lg bg-slate-100 p-3 text-center text-sm font-bold dark:bg-slate-800">
                <MathTex math={`${preset.charParts.c} \\;\\to\\; ${preset.charParts.k0}`} />
              </div>
            </div>
          </div>
        )}

        {stepIdx === 1 && (
          <div className="space-y-4">
            <div
              className={`rounded-xl border-2 p-5 text-center ${
                preset.disc > 0
                  ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/40'
                  : preset.disc === 0
                    ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/40'
                    : 'border-amber-400 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/40'
              }`}
            >
              <MathTex math={preset.discTex} block className="text-lg font-extrabold sm:text-xl" />
              <div className="mt-3 rounded-xl bg-white p-3 dark:bg-slate-900">
                <MathTex math={preset.rootsTex} block className="text-lg font-extrabold" />
              </div>
            </div>
          </div>
        )}

        {stepIdx === 2 && (
          <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50/70 p-5 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              {preset.disc > 0
                ? 'D > 0 formulasi tanlandi'
                : preset.disc === 0
                  ? 'D = 0 formulasi tanlandi (x qo‘shiladi!)'
                  : 'D < 0 formulasi tanlandi (cos va sin — tebranish!)'}
            </p>
            <MathTex
              math={preset.formulaTex}
              block
              className="text-xl font-extrabold text-emerald-900 dark:text-emerald-100 sm:text-2xl"
            />
          </div>
        )}

        {stepIdx === 3 && (
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
                <MathTex math={preset.formulaTex} block className="text-base font-extrabold" />
                <label className="block space-y-1 text-sm font-bold">
                  <div className="flex justify-between">
                    <span>
                      <MathTex math="C_1" /> qiymati:
                    </span>
                    <span className="rounded bg-indigo-600 px-2 py-0.5 text-white">
                      {fmtNum(c1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.5"
                    value={c1}
                    onChange={(e) => setC1(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </label>

                <label className="block space-y-1 text-sm font-bold">
                  <div className="flex justify-between">
                    <span>
                      <MathTex math="C_2" /> qiymati:
                    </span>
                    <span className="rounded bg-emerald-600 px-2 py-0.5 text-white">
                      {fmtNum(c2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.5"
                    value={c2}
                    onChange={(e) => setC2(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </label>
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                <MathTex math="C_1" /> va <MathTex math="C_2" /> slayderlarini surib ko&apos;ring —
                {preset.disc < 0
                  ? " to'lqinning boshlang'ich balandligi va tebranish amplitudasi jonli o'zgaradi!"
                  : ' egri chiziq yuqoriga yoki pastga keskin og‘adi!'}
              </p>
            </div>
            <div className="lg:col-span-3">
              <OdeGraph
                xMin={preset.xMin}
                xMax={preset.xMax}
                yMin={preset.yMin}
                yMax={preset.yMax}
                curves={[{ color: '#4f46e5', strokeWidth: 3.4, points: curvePts }]}
                points={[{ x: 0, y: preset.evalFn(0, c1, c2), color: '#ef4444', label: `y(0)=${fmtNum(preset.evalFn(0, c1, c2))}` }]}
                caption={`${preset.eqTex} | C₁=${fmtNum(c1)}, C₂=${fmtNum(c2)}`}
              />
            </div>
          </div>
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
      'Ikkinchi tartibli differensial tenglamaning umumiy yechimida nechta ixtiyoriy o‘zgarmas ($C$) bo‘ladi?',
    options: ['$1$ ta ($C$)', '$2$ ta ($C_1$ va $C_2$)', '$3$ ta', '$0$ ta'],
    correctIndex: 1,
    explanation:
      'Tenglama $2$-tartibli bo‘lgani uchun ikki marta integrallanadi va doim $2$ ta ixtiyoriy o‘zgarmas ($C_1, C_2$) chiqadi.',
  },
  {
    question: "$y'' - 5y' + 6y = 0$ tenglamaning xarakteristik tenglamasi qanday?",
    options: ['$k - 5 + 6 = 0$', '$k^2 - 5k + 6 = 0$', '$k^3 - 5k + 6 = 0$', '$k^2 + 5k - 6 = 0$'],
    correctIndex: 1,
    explanation: "$y'' \\to k^2$, $y' \\to k$, $y \\to 1$ almashtirishidan $k^2 - 5k + 6 = 0$ olinadi.",
  },
  {
    question:
      'Xarakteristik tenglama ildizlari $k_1 = 2$ va $k_2 = 3$ bo‘lsa, umumiy yechim qanday yoziladi?',
    options: [
      '$y = (C_1 + C_2 x)e^{2x}$',
      '$y = C_1 e^{2x} + C_2 e^{3x}$',
      '$y = C_1\\cos 2x + C_2\\sin 3x$',
      '$y = 2C_1 + 3C_2$',
    ],
    correctIndex: 1,
    explanation:
      'Ildizlar har xil haqiqiy sonlar ($D > 0$) bo‘lgani uchun yechim $y = C_1 e^{k_1 x} + C_2 e^{k_2 x}$ ko‘rinishida yoziladi.',
  },
  {
    question:
      'Xarakteristik tenglama diskriminanti $D = 0$ bo‘lib, $k = -1$ chiqsa, umumiy yechim qanday bo‘ladi?',
    options: [
      '$y = C_1 e^{-x} + C_2 e^x$',
      '$y = (C_1 + C_2 x)e^{-x}$',
      '$y = C_1 \\cos x + C_2 \\sin x$',
      '$y = C_1 e^{-x}$',
    ],
    correctIndex: 1,
    explanation:
      'Ildizlar teng ($D = 0$) chiqqanda ikkinchi hadga $x$ ko‘paytiriladi: $y = (C_1 + C_2 x)e^{kx}$.',
  },
  {
    question: 'Qaysi holatda yechimda $\\sin$ va $\\cos$ (tebranish) paydo bo‘ladi?',
    options: [
      '$D > 0$ — ikkita haqiqiy ildiz chiqqanda',
      '$D = 0$ — bitta ildiz chiqqanda',
      '$D < 0$ — kompleks ildizlar chiqqanda',
      'Hech qachon paydo bo‘lmaydi',
    ],
    correctIndex: 2,
    explanation:
      '$D < 0$ bo‘lganda kompleks ildizlar $\\alpha \\pm i\\beta$ chiqadi va Eyler formulasi orqali $\\cos(\\beta x), \\sin(\\beta x)$ tebranishlari hosil bo‘ladi.',
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (y'' + p·y' + q·y = 0 kalkulyatori)                       */
/* -------------------------------------------------------------------------- */

function AiTutor() {
  const [pInput, setPInput] = useState('-5');
  const [qInput, setQInput] = useState('6');
  const [useCauchy, setUseCauchy] = useState(true);
  const [y0Input, setY0Input] = useState('3');
  const [dy0Input, setDy0Input] = useState('7');

  const [solved, setSolved] = useState({
    p: -5,
    q: 6,
    useCauchy: true,
    y0: 3,
    dy0: 7,
  });

  const handleSolve = (e) => {
    e?.preventDefault();
    setSolved({
      p: Number(pInput) || 0,
      q: Number(qInput) || 0,
      useCauchy,
      y0: Number(y0Input) || 0,
      dy0: Number(dy0Input) || 0,
    });
  };

  const applyPreset = (p, q, y0, dy0, cauchy = true) => {
    setPInput(String(p));
    setQInput(String(q));
    setUseCauchy(cauchy);
    setY0Input(String(y0));
    setDy0Input(String(dy0));
    setSolved({ p, q, useCauchy: cauchy, y0, dy0 });
  };

  const handleClear = () => {
    setPInput('0');
    setQInput('0');
    setUseCauchy(false);
    setY0Input('0');
    setDy0Input('0');
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { p, q, useCauchy: cauchy, y0, dy0 } = solved;

    const eqTex = `y''${signedCoeffTerm(p, "y'", false)}${signedCoeffTerm(q, 'y', false)} = 0`;
    const charTex = `k^2${signedCoeffTerm(p, 'k', false)}${signedCoeffTerm(q, '', false)} = 0`;
    const disc = p * p - 4 * q;

    const discTex = `D = (${fmtNum(p)})^2 - 4\\cdot(${fmtNum(q)}) = ${fmtNum(p * p)} - (${fmtNum(4 * q)}) = ${fmtNum(disc)}`;

    let statusText = '';
    let rootsTex = '';
    let genTex = '';
    let cauchyStepsTex = [];
    let evalFn = () => 0;
    let xMin = -2;
    let xMax = 3;
    let projectorNote = '';

    if (disc > 1e-8) {
      statusText = 'D > 0 (Ikkita har xil haqiqiy ildiz)';
      const sqrtD = Math.sqrt(disc);
      const k1 = (-p - sqrtD) / 2;
      const k2 = (-p + sqrtD) / 2;
      rootsTex = `k_1 = ${toLatexFrac(k1)}, \\qquad k_2 = ${toLatexFrac(k2)}`;
      const e1 = Math.abs(k1) < 1e-9 ? '1' : `e^{${expArgTex(k1)}}`;
      const e2 = Math.abs(k2) < 1e-9 ? '1' : `e^{${expArgTex(k2)}}`;
      genTex = `y = C_1 ${e1 === '1' ? '' : e1} + C_2 ${e2 === '1' ? '' : e2}`;

      const c1 = cauchy ? (k2 * y0 - dy0) / (k2 - k1) : 1;
      const c2 = cauchy ? (dy0 - k1 * y0) / (k2 - k1) : 1;
      evalFn = (x) => c1 * Math.exp(k1 * x) + c2 * Math.exp(k2 * x);

      if (cauchy) {
        cauchyStepsTex = [
          `\\begin{cases} y(0) = C_1 + C_2 = ${fmtNum(y0)} \\\\ y'(0) = ${toLatexFrac(k1)}C_1 + ${toLatexFrac(k2)}C_2 = ${fmtNum(dy0)} \\end{cases}`,
          `C_1 = ${toLatexFrac(c1)}, \\qquad C_2 = ${toLatexFrac(c2)}`,
          `y(x) = ${toLatexFrac(c1)}${e1 === '1' ? '' : e1} ${c2 >= 0 ? '+' : '-'} ${toLatexFrac(Math.abs(c2))}${e2 === '1' ? '' : e2}`,
        ];
      }
      xMin = -1.5;
      xMax = Math.max(Math.abs(k1), Math.abs(k2)) > 2 ? 1.5 : 2.5;
      projectorNote =
        '«Bolalar, D > 0 chiqdi, demak ikkita har xil ildiz bor! Umumiy yechim ikkita eksponenta yig‘indisi bo‘ladi — hech qanday sinus-kosinus yo‘q!»';
    } else if (Math.abs(disc) <= 1e-8) {
      statusText = 'D = 0 (Bitta karrali ildiz)';
      const k = -p / 2;
      rootsTex = `k_1 = k_2 = ${toLatexFrac(k)}`;
      const ek = Math.abs(k) < 1e-9 ? '' : `e^{${expArgTex(k)}}`;
      genTex = `y = (C_1 + C_2 x)${ek ? `\\,${ek}` : ''}`;

      const c1 = cauchy ? y0 : 1;
      const c2 = cauchy ? dy0 - k * y0 : 1;
      evalFn = (x) => (c1 + c2 * x) * Math.exp(k * x);

      if (cauchy) {
        cauchyStepsTex = [
          `y(0) = C_1 = ${fmtNum(y0)}, \\qquad y'(0) = C_2 + (${toLatexFrac(k)})C_1 = ${fmtNum(dy0)}`,
          `C_1 = ${toLatexFrac(c1)}, \\qquad C_2 = ${toLatexFrac(c2)}`,
          `y(x) = \\left(${toLatexFrac(c1)} ${c2 >= 0 ? '+' : '-'} ${toLatexFrac(Math.abs(c2))}x\\right)${ek ? `\\,${ek}` : ''}`,
        ];
      }
      xMin = -2;
      xMax = Math.abs(k) > 1.5 ? 1.5 : 2.5;
      projectorNote =
        '«Diqqat! D = 0 bo‘lganda ikkinchi C₂ oldiga albatta x ko‘paytiriladi — aks holda C₁ va C₂ bitta songa qo‘shilib ketardi!»';
    } else {
      statusText = 'D < 0 (Kompleks ildizlar — Tebranish!)';
      const alpha = -p / 2;
      const beta = Math.sqrt(-disc) / 2;
      const aTex = Math.abs(alpha) < 1e-9 ? '' : `${toLatexFrac(alpha)} `;
      const bTex = Math.abs(beta - 1) < 1e-9 ? '' : toLatexFrac(beta);
      rootsTex = `k_{1,2} = ${aTex ? `${aTex}\\pm ` : '\\pm '}${bTex}i \\quad (\\alpha = ${toLatexFrac(alpha)}, \\; \\beta = ${toLatexFrac(beta)})`;
      const eAlpha = Math.abs(alpha) < 1e-9 ? '' : `e^{${expArgTex(alpha)}}`;
      const bArg = `${bTex}x`;
      genTex = `y = ${eAlpha ? `${eAlpha}\\big(` : ''}${`C_1\\cos(${bArg}) + C_2\\sin(${bArg})`}${eAlpha ? '\\big)' : ''}`;

      const c1 = cauchy ? y0 : 2;
      const c2 = cauchy ? (dy0 - alpha * y0) / beta : 1;
      evalFn = (x) => Math.exp(alpha * x) * (c1 * Math.cos(beta * x) + c2 * Math.sin(beta * x));

      if (cauchy) {
        cauchyStepsTex = [
          `y(0) = C_1 = ${fmtNum(y0)}, \\qquad y'(0) = (${toLatexFrac(alpha)})C_1 + (${toLatexFrac(beta)})C_2 = ${fmtNum(dy0)}`,
          `C_1 = ${toLatexFrac(c1)}, \\qquad C_2 = ${toLatexFrac(c2)}`,
          `y(x) = ${eAlpha ? `${eAlpha}\\big(` : ''}${toLatexFrac(c1)}\\cos(${bArg}) ${c2 >= 0 ? '+' : '-'} ${toLatexFrac(Math.abs(c2))}\\sin(${bArg})${eAlpha ? '\\big)' : ''}`,
        ];
      }
      xMin = -0.5;
      xMax = 5;
      projectorNote =
        '«D < 0 chiqdi — bu eng qiziq holat! Maktabda "yechimi yo‘q" derdik, oliy matematikada esa bu sin va cos orqali TO‘LQIN (tebranish) beradi!»';
    }

    const pts = buildSecondOrderPts(evalFn, xMin, xMax, 200);
    const ys = pts.map((pt) => pt.y);
    const minY = ys.length ? Math.floor(Math.min(...ys, -2) - 1) : -4;
    const maxY = ys.length ? Math.ceil(Math.max(...ys, 2) + 1) : 4;

    const steps = [
      {
        title: "1-qadam: y'' → k², y' → k, y → 1 qilib xarakteristik tenglama tuzamiz",
        tex: `${eqTex} \\quad\\Longrightarrow\\quad ${charTex}`,
        explanation:
          "Hosilalar tartibini darajaga aylantirib, oddiy kvadrat tenglamaga o'tdik.",
      },
      {
        title: `2-qadam: Diskriminant D = p² - 4q ni hisoblaymiz (${statusText})`,
        tex: discTex,
        explanation: `Bu holat: ${statusText}.`,
      },
      {
        isCheck: !cauchy,
        title: '3-qadam: Ildizlar va umumiy yechim formulasi',
        texLines: [rootsTex, `\\text{Umumiy yechim: } ${genTex}`],
        explanation: 'Diskriminant ishorasiga mos formulani qo‘lladik.',
      },
      ...(cauchy
        ? [
            {
              isCheck: true,
              title: `4-qadam: y(0) = ${fmtNum(y0)}, y'(0) = ${fmtNum(dy0)} shartlardan C₁ va C₂ ni topamiz`,
              texLines: cauchyStepsTex,
              explanation: 'Ikkita boshlang‘ich shart 2×2 sistemani yechib yagona funksiyani berdi.',
            },
          ]
        : []),
    ];

    return {
      steps,
      pts,
      xMin,
      xMax,
      yMin: Math.max(-25, minY),
      yMax: Math.min(25, maxY),
      yAt0: evalFn(0),
      cauchy,
      projectorNote,
    };
  }, [solved]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          <RichMath text="AI Ustoz — Ikkinchi Tartibli DT ($y'' + p y' + q y = 0$) Yechuvchisi" />
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <MathTex math="p" /> va <MathTex math="q" /> koeffitsiyentlarni kiriting yoki tayyor
          misol tugmalaridan birini bosing.
        </p>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
          <MathTex math="y'' +" />
          <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-xs font-bold text-slate-500">p =</span>
            <input
              type="number"
              step="1"
              value={pInput}
              onChange={(e) => setPInput(e.target.value)}
              className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
            />
            <MathTex math="\cdot\; y' +" />
          </label>
          <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-xs font-bold text-slate-500">q =</span>
            <input
              type="number"
              step="1"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
            />
            <MathTex math="\cdot\; y = 0" />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 dark:border-slate-700">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={useCauchy}
              onChange={(e) => setUseCauchy(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            Boshlang&apos;ich shartlar (y(0) = y₀, y&apos;(0) = y&apos;₀) qo&apos;shish
          </label>

          {useCauchy && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-sm font-bold">
                <MathTex math="y(0) =" />
                <input
                  type="number"
                  step="1"
                  value={y0Input}
                  onChange={(e) => setY0Input(e.target.value)}
                  className="w-16 rounded-lg border border-emerald-400 bg-white px-2 py-1.5 text-center font-extrabold text-slate-900 outline-none dark:border-emerald-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="flex items-center gap-1.5 text-sm font-bold">
                <MathTex math="y'(0) =" />
                <input
                  type="number"
                  step="1"
                  value={dy0Input}
                  onChange={(e) => setDy0Input(e.target.value)}
                  className="w-16 rounded-lg border border-emerald-400 bg-white px-2 py-1.5 text-center font-extrabold text-slate-900 outline-none dark:border-emerald-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => applyPreset(-5, 6, 3, 7, true)}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 sm:text-sm"
          >
            🎲 D &gt; 0 misol
          </button>
          <button
            type="button"
            onClick={() => applyPreset(-4, 4, 1, 4, true)}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 sm:text-sm"
          >
            🎲 D = 0 misol
          </button>
          <button
            type="button"
            onClick={() => applyPreset(2, 5, 2, 2, true)}
            className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200 sm:text-sm"
          >
            🎲 D &lt; 0 (tebranish)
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
            ✨ Yech va tushuntir!
          </button>
        </div>
      </form>

      {analysis ? (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <TeachingSteps steps={analysis.steps} />
            </div>
            <div className="lg:col-span-2">
              <OdeGraph
                xMin={analysis.xMin}
                xMax={analysis.xMax}
                yMin={analysis.yMin}
                yMax={analysis.yMax}
                curves={[{ color: '#4f46e5', strokeWidth: 3.4, points: analysis.pts }]}
                points={[{ x: 0, y: analysis.yAt0, color: '#ef4444', label: `y(0)=${fmtNum(analysis.yAt0)}` }]}
                caption={
                  analysis.cauchy
                    ? 'Koshi shartiga mos xususiy yechim grafigi'
                    : 'Namuna yechim grafigi (C₁, C₂ tanlangan)'
                }
              />
            </div>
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
            q: '$D = 0$ da nega $C_2$ oldiga $x$ ko‘paytiriladi?',
            a: "Agar $x$ ko'paytirilmasa, $C_1 e^{kx} + C_2 e^{kx} = (C_1 + C_2) e^{kx}$ bo'lib, ikkita mustaqil yechim o'rniga bitta yechim qolib ketardi.",
          },
          {
            q: '$D < 0$ da $\\alpha$ nimani, $\\beta$ nimani bildiradi?',
            a: "$\\alpha$ — tebranish so'nishi ($\\alpha < 0$) yoki kuchayishini ($\\alpha > 0$), $\\beta$ esa to'lqin chastotasini (tezligini) bildiradi.",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic12({ onSelectTopic }) {
  const topic = getTopicById(12);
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
