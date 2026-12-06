import { useEffect, useMemo, useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { eigenvalues2x2, fmtNum, solveSystemRK4, toLatexFrac } from '../utils/mathHelpers';

/* -------------------------------------------------------------------------- */
/*  Yordamchi matematik funksiyalar                                           */
/* -------------------------------------------------------------------------- */

function signedTermTex(coef, symbol = '', isFirst = false) {
  if (Math.abs(coef) < 1e-9) return '';
  const absVal = Math.abs(coef);
  const cStr = Math.abs(absVal - 1) < 1e-9 && symbol ? '' : toLatexFrac(absVal);
  if (isFirst) return `${coef < 0 ? '-' : ''}${cStr}${symbol}`;
  return `${coef < 0 ? ' - ' : ' + '}${cStr}${symbol}`;
}

function gcdInt(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function cleanVec2(vx, vy) {
  let x = Math.abs(vx) < 1e-9 ? 0 : vx;
  let y = Math.abs(vy) < 1e-9 ? 0 : vy;
  if (Math.abs(x - Math.round(x)) < 1e-7 && Math.abs(y - Math.round(y)) < 1e-7) {
    const g = gcdInt(x, y);
    x /= g;
    y /= g;
  }
  if (x < 0 || (x === 0 && y < 0)) {
    x = -x;
    y = -y;
  }
  return [x, y];
}

function eigenvectorForRealLambda(A, lambda) {
  const r00 = A[0][0] - lambda;
  const r01 = A[0][1];
  const r10 = A[1][0];
  const r11 = A[1][1] - lambda;

  if (Math.hypot(r00, r01) >= Math.hypot(r10, r11) && Math.hypot(r00, r01) > 1e-8) {
    return cleanVec2(r01, -r00);
  }
  if (Math.hypot(r10, r11) > 1e-8) {
    return cleanVec2(r11, -r10);
  }
  return [1, 0];
}

function expTimeTex(lambda) {
  if (Math.abs(lambda) < 1e-9) return '';
  if (Math.abs(lambda - 1) < 1e-9) return 'e^{t}';
  if (Math.abs(lambda + 1) < 1e-9) return 'e^{-t}';
  return `e^{${toLatexFrac(lambda)}t}`;
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation({ onSelectTopic }) {
  return (
    <div className="space-y-6">
      <SectionTitle>Oddiy differensial tenglamalar (ODT) sistemasi nima?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Bir vaqtning o&apos;zida bitta <MathTex math="t" /> (vaqt) o&apos;zgaruvchisiga bog&apos;liq
        ikki yoki undan ko&apos;p noma&apos;lum funksiyalar <MathTex math="x(t), y(t)" /> va ularning
        hosilalari <MathTex math="x', y'" /> birga qatnashadigan tenglamalar to&apos;plami{' '}
        <strong>ODT sistemasi</strong> deyiladi.
      </p>

      <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 text-center dark:border-indigo-800/70 dark:bg-indigo-950/30">
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          O&apos;zgarmas koeffitsiyentli 2×2 normal sistema
        </p>
        <MathTex
          math="\begin{cases} x'(t) = a\cdot x + b\cdot y \\ y'(t) = c\cdot x + d\cdot y \end{cases} \quad \Longleftrightarrow \quad X' = A \cdot X"
          block
          className="my-2 text-lg sm:text-xl"
        />
      </div>

      <SectionTitle>Yechishning 3 ta asosiy usuli</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) O'rniga qo'yish (yo'qotish) usuli"
          tex="\text{1-tenglamadan } y \longrightarrow x'' + px' + qx = 0"
          note="Birinchi tenglamadan $y$ ni topib, hosilasini olib ikkinchi tenglamaga qo'yamiz $\to$ bitta oddiy 2-tartibli DT ga aylanadi!"
          accent="indigo"
        />
        <FormulaCard
          title="2) Eyler (Xos sonlar) usuli"
          tex="\det(A - \lambda E) = 0 \implies X = C_1 v_1 e^{\lambda_1 t} + C_2 v_2 e^{\lambda_2 t}"
          note="Avval $\lambda_1, \lambda_2$ xos sonlar, keyin $v_1, v_2$ xos vektorlar topiladi. Bu 8-mavzu (Chiziqli operatorlar) ning bevosita davomi!"
          accent="emerald"
        />
        <FormulaCard
          title="3) Birinchi integrallar (Dalamber)"
          tex="(x + y)' = \dots \quad \text{yoki} \quad (x - y)' = \dots"
          note="Tenglamalarni hadma-had qo'shish/ayirish yoki mos songa ko'paytirib integrallash orqali sistemani darrov soddalashtirish."
          accent="amber"
        />
      </div>

      {onSelectTopic && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm dark:border-indigo-800 dark:bg-indigo-950/30">
          <span className="font-semibold text-indigo-950 dark:text-indigo-100">
            Xos son (<MathTex math="\lambda" />) va xos vektorlarni takrorlamoqchimisiz?
          </span>
          <button
            type="button"
            onClick={() => onSelectTopic(8)}
            className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700"
          >
            8-mavzuga o&apos;tish →
          </button>
        </div>
      )}

      <TipBox title="Boshlang'ich shart (Koshi masalasi)">
        <span>
          Agar boshlang&apos;ich nuqta <MathTex math="x(0) = x_0, \; y(0) = y_0" /> berilsa,{' '}
          <MathTex math="C_1" /> va <MathTex math="C_2" /> o&apos;zgarmaslar aniq son ko&apos;rinishida
          topilib, bitta yagona <strong>xususiy yechim</strong> (trayektoriya) olinadi.
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar (2 rejim: O'rniga qo'yish va Fazaviy portret)      */
/* -------------------------------------------------------------------------- */

const SUBST_STEPS = [
  {
    title: '1-qadam: Birinchi tenglamadan y ni ifodalab olamiz',
    desc: "Sistema: x' = 2x + y va y' = x + 2y. Birinchi tenglamadan y ni ajratamiz:",
  },
  {
    title: "2-qadam: y' ni topib, ikkinchi tenglamaga qo'yamiz",
    desc: "y = x' - 2x dan t bo'yicha hosila olamiz (y' = x'' - 2x') va y' = x + 2y ga qo'yamiz:",
  },
  {
    title: '3-qadam: Hosil bo‘lgan 2-tartibli tenglamani yechib x(t) ni topamiz',
    desc: 'Xarakteristik tenglama k² - 4k + 3 = 0 dan ildizlar k₁ = 1, k₂ = 3 chiqadi:',
  },
  {
    title: "4-qadam: Topilgan x(t) ni y = x' - 2x ga qo'yib y(t) ni olamiz",
    desc: 'Endi ikkala funksiya ham tayyor — sistema to‘liq yechildi!',
  },
];

const PHASE_PRESETS = [
  {
    id: 'node',
    label: '1. Barqaror tugun (λ₁=-1, λ₂=-2)',
    eqTex: "x' = -x, \\qquad y' = -2y",
    desc: "Ikkala xos son ham manfiy: hamma nuqtalar vaqt o'tishi bilan markazga — (0, 0) ga kirib keladi!",
    f: (x) => -x,
    g: (_, y) => -2 * y,
    starts: [
      { x0: 2.5, y0: 2.5, color: '#4f46e5' },
      { x0: -2.5, y0: 2.5, color: '#10b981' },
      { x0: 2.5, y0: -2.5, color: '#f59e0b' },
      { x0: -2.5, y0: -2.5, color: '#0ea5e9' },
    ],
    tEnd: 4.5,
  },
  {
    id: 'saddle',
    label: '2. Egar nuqta (λ₁=1, λ₂=-1)',
    eqTex: "x' = x, \\qquad y' = -y",
    desc: "Bitta xos son musbat, bittasi manfiy: nuqtalar avval markazga yaqinlashib, keyin o'q bo'ylab uzoqlashib ketadi!",
    f: (x) => x,
    g: (_, y) => -y,
    starts: [
      { x0: 0.35, y0: 2.6, color: '#4f46e5' },
      { x0: -0.35, y0: 2.6, color: '#10b981' },
      { x0: 0.35, y0: -2.6, color: '#f59e0b' },
      { x0: -0.35, y0: -2.6, color: '#0ea5e9' },
    ],
    tEnd: 2.2,
  },
  {
    id: 'center',
    label: '3. Aylana / Tebranish (λ = ±i)',
    eqTex: "x' = y, \\qquad y' = -x",
    desc: "Sof mavhum kompleks ildizlar: x(t) va y(t) hech qachon to'xtamasdan yopiq aylana bo'ylab aylanadi!",
    f: (_, y) => y,
    g: (x) => -x,
    starts: [
      { x0: 2.2, y0: 0, color: '#4f46e5' },
      { x0: 1.2, y0: 0, color: '#10b981' },
    ],
    tEnd: 6.4,
  },
];

function VisualSteps() {
  const [mode, setMode] = useState('subst'); // 'subst' | 'phase'
  const [stepIdx, setStepIdx] = useState(0);
  const [phaseId, setPhaseId] = useState('center');
  const [playing, setPlaying] = useState(true);
  const [animIdx, setAnimIdx] = useState(0);

  const phase = PHASE_PRESETS.find((p) => p.id === phaseId) || PHASE_PRESETS[0];

  const trajectories = useMemo(
    () =>
      phase.starts.map((st) => ({
        color: st.color,
        points: solveSystemRK4(phase.f, phase.g, st.x0, st.y0, phase.tEnd, 0.04),
      })),
    [phase],
  );

  const primaryTrack = trajectories[0]?.points || [];

  useEffect(() => {
    if (mode !== 'phase' || !playing || primaryTrack.length === 0) return undefined;
    const timer = setInterval(() => {
      setAnimIdx((prev) => (prev + 1) % primaryTrack.length);
    }, 45);
    return () => clearInterval(timer);
  }, [mode, playing, primaryTrack.length]);

  const handlePhaseSelect = (nextId) => {
    setPhaseId(nextId);
    setAnimIdx(0);
    setPlaying(true);
  };

  const movingPt = primaryTrack[animIdx % Math.max(1, primaryTrack.length)] || { x: 0, y: 0, t: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Qadamma-qadam vizual namoyish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            O&apos;rniga qo&apos;yish usuli qadamlarini yoki Eyler fazaviy portretidagi nuqta
            harakatini kuzating.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('subst')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'subst'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. O&apos;rniga qo&apos;yish usuli (4 qadam)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('phase');
              setAnimIdx(0);
              setPlaying(true);
            }}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'phase'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Eyler va Fazaviy portret (Animatsiya)
          </button>
        </div>
      </div>

      {mode === 'subst' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex flex-wrap gap-2">
              {SUBST_STEPS.map((_, idx) => (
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
                onClick={() => setStepIdx((s) => (s < SUBST_STEPS.length - 1 ? s + 1 : 0))}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 sm:text-sm"
              >
                {stepIdx < SUBST_STEPS.length - 1 ? 'Keyingi qadam →' : '↺ Boshidan boshlash'}
              </button>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900 sm:p-6">
            <div>
              <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                {stepIdx + 1} / {SUBST_STEPS.length} bosqich
              </span>
              <h4 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                {SUBST_STEPS[stepIdx].title}
              </h4>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {SUBST_STEPS[stepIdx].desc}
              </p>
            </div>

            {stepIdx === 0 && (
              <div className="rounded-2xl border-2 border-sky-300 bg-sky-50/70 p-5 text-center dark:border-sky-800 dark:bg-sky-950/40">
                <MathTex
                  math="\begin{cases} x' = 2x + y \\ y' = x + 2y \end{cases} \quad\Longrightarrow\quad y = x' - 2x"
                  block
                  className="text-lg font-extrabold sm:text-xl"
                />
              </div>
            )}

            {stepIdx === 1 && (
              <div className="space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 text-center dark:border-amber-800 dark:bg-amber-950/40">
                <MathTex
                  math="y' = (x' - 2x)' = x'' - 2x'"
                  block
                  className="text-lg font-bold"
                />
                <MathTex
                  math="x'' - 2x' = x + 2(x' - 2x) \implies x'' - 4x' + 3x = 0"
                  block
                  className="text-xl font-extrabold text-amber-900 dark:text-amber-100"
                />
              </div>
            )}

            {stepIdx === 2 && (
              <div className="rounded-2xl border-2 border-indigo-300 bg-indigo-50/70 p-5 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
                <MathTex
                  math="k^2 - 4k + 3 = 0 \implies k_1 = 1, \quad k_2 = 3"
                  block
                  className="text-lg"
                />
                <MathTex
                  math="x(t) = C_1 e^t + C_2 e^{3t}"
                  block
                  className="mt-3 text-xl font-extrabold text-indigo-800 dark:text-indigo-200"
                />
              </div>
            )}

            {stepIdx === 3 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-800/50">
                  <MathTex
                    math="x'(t) = C_1 e^t + 3 C_2 e^{3t}"
                    block
                    className="text-base"
                  />
                  <MathTex
                    math="y(t) = (C_1 e^t + 3 C_2 e^{3t}) - 2(C_1 e^t + C_2 e^{3t}) = -C_1 e^t + C_2 e^{3t}"
                    block
                    className="mt-2 text-lg font-bold"
                  />
                </div>
                <div className="rounded-2xl border-4 border-emerald-500 bg-emerald-50 p-5 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
                  <MathTex
                    math="\begin{cases} x(t) = C_1 e^t + C_2 e^{3t} \\ y(t) = -C_1 e^t + C_2 e^{3t} \end{cases}"
                    block
                    className="text-xl font-extrabold text-emerald-900 dark:text-emerald-100"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {PHASE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePhaseSelect(p.id)}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                  phaseId === p.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                <p className="mb-1 text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                  Tanlangan sistema:
                </p>
                <MathTex math={phase.eqTex} block className="my-2 text-lg font-extrabold" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {phase.desc}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Harakatlanuvchi nuqta koordinatasi:
                </p>
                <p className="mt-1 font-mono text-base font-extrabold text-indigo-700 dark:text-indigo-300">
                  t = {fmtNum(movingPt.t || 0)} &rarr; ({fmtNum(movingPt.x)}, {fmtNum(movingPt.y)})
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
                  >
                    {playing ? '⏸ Pauza' : '▶ Davom etish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnimIdx(0);
                      setPlaying(true);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    ↺ Boshidan
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <OdeGraph
                xMin={-3}
                xMax={3}
                yMin={-3}
                yMax={3}
                xLabel="x(t)"
                yLabel="y(t)"
                slopeFn={phase.f && phase.g ? (x, y) => {
                  const dx = phase.f(x, y);
                  const dy = phase.g(x, y);
                  return Math.abs(dx) < 1e-6 ? NaN : dy / dx;
                } : null}
                curves={trajectories}
                points={[
                  { x: 0, y: 0, color: '#0f172a', label: '(0, 0)' },
                  {
                    x: movingPt.x,
                    y: movingPt.y,
                    color: '#ef4444',
                    label: `(${fmtNum(movingPt.x)}, ${fmtNum(movingPt.y)})`,
                  },
                ]}
                caption={`${phase.label} — Qizil nuqta trayektoriya bo'ylab harakatlanmoqda`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3-TAB: Mini-test (5 ta amaliy savol)                                      */
/* -------------------------------------------------------------------------- */

const QUIZ_QUESTIONS = [
  {
    question:
      '2 ta tenglamadan iborat 1-tartibli ODT sistemasini o‘rniga qo‘yish usuli bilan yechganda u qanday tenglamaga aylanadi?',
    options: [
      'Oddiy kvadrat tenglamaga',
      'Bitta $2$-tartibli differensial tenglamaga',
      'Matritsa determinantiga',
      '$3$-tartibli tenglamaga',
    ],
    correctIndex: 1,
    explanation:
      'Birinchi tenglamadan $y$ ni topib ikkinchisiga qo‘yganda, hosila darajasi bittaga oshib, bitta $2$-tartibli DT hosil bo‘ladi.',
  },
  {
    question:
      'O‘zgarmas koeffitsiyentli $X\' = A\\cdot X$ sistemaning xarakteristik tenglamasi qanday tuziladi?',
    options: [
      '$\\det(A) = 0$',
      '$\\det(A - \\lambda E) = 0$',
      '$A + \\lambda E = 0$',
      '$X = A^{-1}$',
    ],
    correctIndex: 1,
    explanation:
      'Xuddi 8-mavzudagi kabi $A$ matritsa diagonalidan $\\lambda$ ayirib, determinanti $0$ ga tenglanadi: $\\det(A - \\lambda E) = 0$.',
  },
  {
    question:
      'Eyler usulida $\\lambda_1 \\neq \\lambda_2$ haqiqiy xos sonlar va $v_1, v_2$ xos vektorlar topilsa, umumiy yechim qanday yoziladi?',
    options: [
      '$X = C_1 v_1 + C_2 v_2$',
      '$X = C_1 v_1 e^{\\lambda_1 t} + C_2 v_2 e^{\\lambda_2 t}$',
      '$X = (C_1 + C_2) e^{t}$',
      '$X = \\lambda_1 v_1 + \\lambda_2 v_2$',
    ],
    correctIndex: 1,
    explanation:
      'Har bir xos son va xos vektorga $C_i v_i e^{\\lambda_i t}$ had mos keladi va ularning yig‘indisi umumiy yechimni beradi.',
  },
  {
    question:
      '2 ta birinchi tartibli ODT sistemasining umumiy yechimida nechta ixtiyoriy o‘zgarmas ($C$) bo‘ladi?',
    options: ['$1$ ta ($C$)', '$2$ ta ($C_1$ va $C_2$)', '$4$ ta', '$0$ ta'],
    correctIndex: 1,
    explanation:
      'Sistemada 2 ta 1-tartibli tenglama bo‘lgani uchun umumiy yechimda doim $2$ ta ixtiyoriy o‘zgarmas ($C_1, C_2$) qatnashadi.',
  },
  {
    question:
      'Agar xarakteristik tenglama ildizlari kompleks ($\\alpha \\pm i\\beta$) chiqsa, yechimda qaysi funksiyalar paydo bo‘ladi?',
    options: [
      'Faqat $\\ln|t|$',
      '$\\sin(\\beta t)$ va $\\cos(\\beta t)$',
      'Faqat $t^2$',
      'Hech qanday funksiya',
    ],
    correctIndex: 1,
    explanation:
      'Kompleks ildizlar $\\alpha \\pm i\\beta$ Eyler formulasi orqali tebranuvchi $\\sin(\\beta t)$ va $\\cos(\\beta t)$ funksiyalarni beradi.',
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (2x2 ODT sistemasi kalkulyatori)                          */
/* -------------------------------------------------------------------------- */

function AiTutor() {
  const [aInput, setAInput] = useState('2');
  const [bInput, setBInput] = useState('1');
  const [cInput, setCInput] = useState('1');
  const [dInput, setDInput] = useState('2');
  const [useCauchy, setUseCauchy] = useState(true);
  const [x0Input, setX0Input] = useState('2');
  const [y0Input, setY0Input] = useState('0');

  const [solved, setSolved] = useState({
    a: 2,
    b: 1,
    c: 1,
    d: 2,
    useCauchy: true,
    x0: 2,
    y0: 0,
  });

  const applyPreset = (a, b, c, d, x0, y0, cauchy = true) => {
    setAInput(String(a));
    setBInput(String(b));
    setCInput(String(c));
    setDInput(String(d));
    setUseCauchy(cauchy);
    setX0Input(String(x0));
    setY0Input(String(y0));
    setSolved({ a, b, c, d, useCauchy: cauchy, x0, y0 });
  };

  const handleSolve = (ev) => {
    ev?.preventDefault();
    setSolved({
      a: Number(aInput) || 0,
      b: Number(bInput) || 0,
      c: Number(cInput) || 0,
      d: Number(dInput) || 0,
      useCauchy,
      x0: Number(x0Input) || 0,
      y0: Number(y0Input) || 0,
    });
  };

  const handleClear = () => {
    applyPreset(0, 0, 0, 0, 0, 0, false);
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { a, b, c, d, useCauchy: cauchy, x0, y0 } = solved;
    const A = [
      [a, b],
      [c, d],
    ];
    const eig = eigenvalues2x2(A);
    const tr = eig.trace;
    const det = eig.det;
    const disc = eig.disc;

    const matrixTex = `A = \\begin{pmatrix} ${toLatexFrac(a)} & ${toLatexFrac(b)} \\\\ ${toLatexFrac(c)} & ${toLatexFrac(d)} \\end{pmatrix}`;
    const charTex = `\\lambda^2${signedTermTex(-tr, '\\lambda', false)}${signedTermTex(det, '', false)} = 0`;
    const discTex = `D = (${fmtNum(-tr)})^2 - 4(${fmtNum(det)}) = ${fmtNum(disc)}`;

    let step3TexLines = [];
    let step3Explain = '';
    let genTex = '';
    let particularTex = '';
    let projectorNote = '';

    if (eig.type === 'real' && Math.abs(eig.l1 - eig.l2) > 1e-7) {
      const l1 = eig.l1;
      const l2 = eig.l2;
      const v1 = eigenvectorForRealLambda(A, l1);
      const v2 = eigenvectorForRealLambda(A, l2);

      step3TexLines = [
        `\\lambda_1 = ${toLatexFrac(l1)}, \\qquad \\lambda_2 = ${toLatexFrac(l2)}`,
        `v_1 = \\begin{pmatrix} ${toLatexFrac(v1[0])} \\\\ ${toLatexFrac(v1[1])} \\end{pmatrix}, \\qquad v_2 = \\begin{pmatrix} ${toLatexFrac(v2[0])} \\\\ ${toLatexFrac(v2[1])} \\end{pmatrix}`,
      ];
      step3Explain = 'Ikkita har xil haqiqiy xos son va ularga mos xos vektorlar topildi ($D > 0$).';

      const e1 = expTimeTex(l1);
      const e2 = expTimeTex(l2);
      const xGen = `${signedTermTex(v1[0], `C_1 ${e1}`, true) || ''}${signedTermTex(v2[0], `C_2 ${e2}`, Math.abs(v1[0]) < 1e-9)}` || '0';
      const yGen = `${signedTermTex(v1[1], `C_1 ${e1}`, true) || ''}${signedTermTex(v2[1], `C_2 ${e2}`, Math.abs(v1[1]) < 1e-9)}` || '0';
      genTex = `\\begin{cases} x(t) = ${xGen} \\\\ y(t) = ${yGen} \\end{cases}`;

      if (cauchy) {
        const detV = v1[0] * v2[1] - v2[0] * v1[1];
        const c1 = Math.abs(detV) > 1e-8 ? (x0 * v2[1] - y0 * v2[0]) / detV : 0;
        const c2 = Math.abs(detV) > 1e-8 ? (v1[0] * y0 - v1[1] * x0) / detV : 0;
        const xPart = `${signedTermTex(c1 * v1[0], e1 || '1', true)}${signedTermTex(c2 * v2[0], e2 || '1', Math.abs(c1 * v1[0]) < 1e-9)}` || '0';
        const yPart = `${signedTermTex(c1 * v1[1], e1 || '1', true)}${signedTermTex(c2 * v2[1], e2 || '1', Math.abs(c1 * v1[1]) < 1e-9)}` || '0';
        particularTex = `C_1 = ${toLatexFrac(c1)}, \\; C_2 = ${toLatexFrac(c2)} \\implies \\begin{cases} x(t) = ${xPart} \\\\ y(t) = ${yPart} \\end{cases}`;
      }
      projectorNote =
        '«Qaranglar: 8-mavzuda o‘rgangan xos sonlar λ₁, λ₂ va xos vektorlar v₁, v₂ ni topib, shunchaki e^(λt) ga ko‘paytirib qo‘ydik — sistema 4 qatorda hal bo‘ldi!»';
    } else if (eig.type === 'real') {
      const lam = eig.l1;
      const eLam = expTimeTex(lam);
      const isScalar =
        Math.abs(a - lam) < 1e-8 &&
        Math.abs(b) < 1e-8 &&
        Math.abs(c) < 1e-8 &&
        Math.abs(d - lam) < 1e-8;

      if (isScalar) {
        step3TexLines = [`\\lambda_1 = \\lambda_2 = ${toLatexFrac(lam)} \\; (\\text{Skalyar matritsa})`];
        step3Explain = 'Matritsa diagonal va har ikkala element teng — ikkala koordinata mustaqil.';
        genTex = `\\begin{cases} x(t) = C_1 ${eLam} \\\\ y(t) = C_2 ${eLam} \\end{cases}`;
        if (cauchy) {
          particularTex = `C_1 = ${toLatexFrac(x0)}, \\; C_2 = ${toLatexFrac(y0)} \\implies \\begin{cases} x(t) = ${toLatexFrac(x0)}${eLam} \\\\ y(t) = ${toLatexFrac(y0)}${eLam} \\end{cases}`;
        }
      } else {
        const useCol0 = Math.hypot(a - lam, c) > 1e-8;
        const w = useCol0 ? [1, 0] : [0, 1];
        const v = useCol0 ? [a - lam, c] : [b, d - lam];

        step3TexLines = [
          `\\lambda_1 = \\lambda_2 = ${toLatexFrac(lam)} \\quad (D = 0)`,
          `v = \\begin{pmatrix} ${toLatexFrac(v[0])} \\\\ ${toLatexFrac(v[1])} \\end{pmatrix}, \\qquad w = \\begin{pmatrix} ${w[0]} \\\\ ${w[1]} \\end{pmatrix} \\; \\big((A - \\lambda E)w = v\\big)`,
        ];
        step3Explain =
          'Karrali ildiz ($D = 0$) chiqqanda xos vektor $v$ yoniga biriktirilgan $w$ vektor qo‘shiladi.';
        genTex = `X(t) = \\big(C_1 v + C_2(v\\,t + w)\\big)${eLam ? `\\,${eLam}` : ''}`;

        if (cauchy) {
          const detVW = v[0] * w[1] - w[0] * v[1];
          const c1 = (x0 * w[1] - y0 * w[0]) / detVW;
          const c2 = (v[0] * y0 - v[1] * x0) / detVW;
          const pxSlope = c2 * v[0];
          const pySlope = c2 * v[1];
          const xLin = `${signedTermTex(x0, '', true)}${signedTermTex(pxSlope, 't', Math.abs(x0) < 1e-9)}` || '0';
          const yLin = `${signedTermTex(y0, '', true)}${signedTermTex(pySlope, 't', Math.abs(y0) < 1e-9)}` || '0';
          particularTex = `\\begin{cases} x(t) = (${xLin})${eLam} \\\\ y(t) = (${yLin})${eLam} \\end{cases}`;
        }
      }
      projectorNote =
        '«D = 0 karrali ildiz chiqqanda ham qo‘rqmaymiz: yechim ichida t ko‘paytmasi paydo bo‘ladi!»';
    } else {
      const alpha = eig.realPart;
      const beta = eig.imagPart;
      const eAlpha = expTimeTex(alpha);
      const bArg = `${Math.abs(beta - 1) < 1e-8 ? '' : toLatexFrac(beta)}t`;

      step3TexLines = [
        `\\lambda_{1,2} = ${Math.abs(alpha) < 1e-8 ? '' : `${toLatexFrac(alpha)} `}\\pm ${Math.abs(beta - 1) < 1e-8 ? '' : toLatexFrac(beta)}i \\quad (\\alpha = ${toLatexFrac(alpha)}, \\; \\beta = ${toLatexFrac(beta)})`,
      ];
      step3Explain = 'Diskriminant manfiy ($D < 0$) — demak tizimda tebranish (sin va cos) hosil bo‘ladi!';

      const b00 = a - alpha;
      const b11 = d - alpha;
      genTex = `\\begin{cases} x(t) = ${eAlpha ? `${eAlpha}\\Big[` : ''}C_1\\cos(${bArg}) + \\frac{${signedTermTex(b00, 'C_1', true)}${signedTermTex(b, 'C_2', Math.abs(b00) < 1e-9)}}{${toLatexFrac(beta)}}\\sin(${bArg})${eAlpha ? '\\Big]' : ''} \\\\[6pt] y(t) = ${eAlpha ? `${eAlpha}\\Big[` : ''}C_2\\cos(${bArg}) + \\frac{${signedTermTex(c, 'C_1', true)}${signedTermTex(b11, 'C_2', Math.abs(c) < 1e-9)}}{${toLatexFrac(beta)}}\\sin(${bArg})${eAlpha ? '\\Big]' : ''} \\end{cases}`;

      if (cauchy) {
        const sx = (b00 * x0 + b * y0) / beta;
        const sy = (c * x0 + b11 * y0) / beta;
        const xP = `${signedTermTex(x0, `\\cos(${bArg})`, true)}${signedTermTex(sx, `\\sin(${bArg})`, Math.abs(x0) < 1e-9)}` || '0';
        const yP = `${signedTermTex(y0, `\\cos(${bArg})`, true)}${signedTermTex(sy, `\\sin(${bArg})`, Math.abs(y0) < 1e-9)}` || '0';
        particularTex = `\\begin{cases} x(t) = ${eAlpha ? `${eAlpha}(` : ''}${xP}${eAlpha ? ')' : ''} \\\\ y(t) = ${eAlpha ? `${eAlpha}(` : ''}${yP}${eAlpha ? ')' : ''} \\end{cases}`;
      }
      projectorNote =
        '«Diskriminant D < 0 chiqdi! Kompleks ildizlar sin(βt) va cos(βt) tebranishlarini beradi — pastdagi grafikda x(t) va y(t) to‘lqin bo‘lib ketganini ko‘ring!»';
    }

    // Vaqt bo'yicha x(t) va y(t) grafigi (t ∈ [0, tMax])
    const startX = cauchy ? x0 : 2;
    const startY = cauchy ? y0 : 0.5;
    const tEnd = eig.type === 'complex' ? 6 : 2.5;
    const simPts = solveSystemRK4(
      (x, y) => a * x + b * y,
      (x, y) => c * x + d * y,
      startX,
      startY,
      tEnd,
      0.04,
    );
    const xCurve = simPts.map((pt) => ({ x: pt.t, y: pt.x }));
    const yCurve = simPts.map((pt) => ({ x: pt.t, y: pt.y }));
    const allY = [...xCurve, ...yCurve].map((p) => p.y);
    const yMin = Math.max(-25, Math.floor(Math.min(...allY, -2) - 1));
    const yMax = Math.min(25, Math.ceil(Math.max(...allY, 2) + 1));

    const steps = [
      {
        title: '1-qadam: Koeffitsiyentlar matritsasi A ni yozamiz',
        tex: matrixTex,
      },
      {
        title: '2-qadam: Xarakteristik tenglama det(A - λE) = 0 va diskriminant D',
        texLines: [charTex, discTex],
      },
      {
        title: '3-qadam: Xos sonlar va xos vektorlarni topamiz',
        texLines: step3TexLines,
        explanation: step3Explain,
      },
      {
        isCheck: !cauchy,
        title: cauchy
          ? '4-qadam: Umumiy yechim va Koshi sharti bo‘yicha xususiy yechim'
          : '4-qadam: Umumiy yechim x(t) va y(t)',
        texLines: cauchy ? [genTex, particularTex] : [genTex],
        explanation: cauchy
          ? `$x(0) = ${fmtNum(x0)}, \\; y(0) = ${fmtNum(y0)}$ shartlar orqali $C_1$ va $C_2$ aniq topildi.`
          : 'Barcha yechimlar oilasi tayyor.',
      },
    ];

    return {
      steps,
      xCurve,
      yCurve,
      tEnd,
      yMin,
      yMax,
      startX,
      startY,
      cauchy,
      projectorNote,
    };
  }, [solved]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2×2 ODT Sistemasi Yechuvchisi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <RichMath text="$x' = a x + b y$ va $y' = c x + d y$ koeffitsiyentlarini kiriting — xos sonlar, xos vektorlar va vaqt grafigi chiqadi." />
        </p>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <MathTex math="x' =" className="font-extrabold" />
            <label className="flex items-center gap-1 text-sm font-bold">
              <span className="text-xs text-slate-400">a=</span>
              <input
                type="number"
                step="1"
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-1.5 py-1 text-center font-extrabold dark:border-slate-700 dark:bg-slate-800"
              />
              <MathTex math="x +" />
            </label>
            <label className="flex items-center gap-1 text-sm font-bold">
              <span className="text-xs text-slate-400">b=</span>
              <input
                type="number"
                step="1"
                value={bInput}
                onChange={(e) => setBInput(e.target.value)}
                className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-1.5 py-1 text-center font-extrabold dark:border-slate-700 dark:bg-slate-800"
              />
              <MathTex math="y" />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <MathTex math="y' =" className="font-extrabold" />
            <label className="flex items-center gap-1 text-sm font-bold">
              <span className="text-xs text-slate-400">c=</span>
              <input
                type="number"
                step="1"
                value={cInput}
                onChange={(e) => setCInput(e.target.value)}
                className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-1.5 py-1 text-center font-extrabold dark:border-slate-700 dark:bg-slate-800"
              />
              <MathTex math="x +" />
            </label>
            <label className="flex items-center gap-1 text-sm font-bold">
              <span className="text-xs text-slate-400">d=</span>
              <input
                type="number"
                step="1"
                value={dInput}
                onChange={(e) => setDInput(e.target.value)}
                className="w-14 rounded-lg border border-slate-300 bg-slate-50 px-1.5 py-1 text-center font-extrabold dark:border-slate-700 dark:bg-slate-800"
              />
              <MathTex math="y" />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 dark:border-slate-700">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={useCauchy}
              onChange={(e) => setUseCauchy(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            Boshlang&apos;ich shartlar x(0) = x₀, y(0) = y₀ qo&apos;shish
          </label>

          {useCauchy && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 text-sm font-bold">
                <MathTex math="x(0) =" />
                <input
                  type="number"
                  step="1"
                  value={x0Input}
                  onChange={(e) => setX0Input(e.target.value)}
                  className="w-16 rounded-lg border border-emerald-400 bg-white px-2 py-1.5 text-center font-extrabold text-slate-900 outline-none dark:border-emerald-700 dark:bg-slate-900 dark:text-white"
                />
              </label>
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
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => applyPreset(2, 1, 1, 2, 2, 0, true)}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 sm:text-sm"
          >
            🎲 Haqiqiy ildizli misol
          </button>
          <button
            type="button"
            onClick={() => applyPreset(0, 2, -2, 0, 2, 0, true)}
            className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200 sm:text-sm"
          >
            🎲 Tebranishli (kompleks) misol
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
            <div className="space-y-2 lg:col-span-2">
              <OdeGraph
                xMin={0}
                xMax={analysis.tEnd}
                yMin={analysis.yMin}
                yMax={analysis.yMax}
                xLabel="t"
                yLabel="x, y"
                curves={[
                  { color: '#4f46e5', strokeWidth: 3.2, points: analysis.xCurve },
                  { color: '#10b981', strokeWidth: 3.2, points: analysis.yCurve },
                ]}
                points={[
                  { x: 0, y: analysis.startX, color: '#4f46e5', label: `x(0)=${fmtNum(analysis.startX)}` },
                  { x: 0, y: analysis.startY, color: '#10b981', label: `y(0)=${fmtNum(analysis.startY)}` },
                ]}
                caption="Vaqt bo'yicha grafik: Ko'k = x(t), Yashil = y(t)"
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
            q: "Nima uchun Eyler usuli o'rniga ba'zan o'rniga qo'yish qulay?",
            a: "Agar matritsada ko'p nollar bo'lsa (masalan $x' = y$), o'rniga qo'yish usuli juda tez $2$-tartibli tenglama beradi. Umuman olganda esa har ikki usul bir xil javobga olib keladi!",
          },
          {
            q: 'Fazaviy tekislik bilan vaqt grafigining farqi nimada?',
            a: "Vaqt grafigida $t$ gorizontal o'qda turadi va $x(t), y(t)$ alohida chiziladi. Fazaviy tekislikda esa $t$ yashiriladi va $(x(t), y(t))$ nuqtaning fazodagi izi chiziladi.",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic15({ onSelectTopic }) {
  const topic = getTopicById(15);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation onSelectTopic={onSelectTopic} />,
        visual: <VisualSteps />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
