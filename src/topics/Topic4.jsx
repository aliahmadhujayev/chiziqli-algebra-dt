import { useState } from 'react';
import { Shuffle, Eraser, Sparkles, ChevronRight, RotateCcw, Mic, CheckCircle2 } from 'lucide-react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import {
  det2,
  det3,
  fmtNum,
  invertMatrix,
  matrixToLatex,
  multiplyMatrices,
  rrefWithSteps,
  toLatexFrac,
} from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli tenglamalar sistemasi (ChATS) nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Chiziqli algebraik tenglamalar sistemasi — bu noma'lumlar ($x, y, z$) ni topish kerak bo'lgan bir nechta chiziqli tenglamalar to'plami. Matritsa ko'rinishida u qisqacha $A \cdot X = B$ deb yoziladi (bu yerda $A$ — koeffitsiyentlar, $X$ — noma'lumlar, $B$ — o'ng tomondagi ozod hadlar)." />
      </p>

      <SectionTitle>Yechishning 3 ta asosiy usuli</SectionTitle>
      <div className="grid gap-4 md:grid-cols-3">
        <FormulaCard
          title="1) Kramer usuli"
          tex="x = \frac{\Delta_x}{\Delta}, \quad y = \frac{\Delta_y}{\Delta}, \quad z = \frac{\Delta_z}{\Delta}"
          note="Asosiy determinant ($\Delta$) va har bir noma'lum uchun ustun almashtirib yordamchi determinantlar ($\Delta_x, \Delta_y, \Delta_z$) topiladi. Faqat $\Delta \neq 0$ bo'lganda ishlaydi!"
        />
        <FormulaCard
          title="2) Teskari matritsa usuli"
          tex="A \cdot X = B \implies X = A^{-1} \cdot B"
          note="Avval $A^{-1}$ teskari matritsa topiladi, so'ngra ozod hadlar ustuni $B$ ga ko'paytiriladi ($\det(A) \neq 0$ bo'lganda)."
          accent="emerald"
        />
        <FormulaCard
          title="3) Gauss usuli (Eng universal!)"
          tex="\left[ A \;\middle|\; B \right] \longrightarrow \text{Zinapoya} \longrightarrow z \to y \to x"
          note="Kengaytirilgan matritsa $[A \mid B]$ zinapoyasimon (uchburchak) ko'rinishga keltiriladi va pastdan tepaga qarab (teskari yurish) noma'lumlar topiladi."
          accent="amber"
        />
      </div>

      <SectionTitle>Kroneker–Kapelli teoremasi (sodda tilda)</SectionTitle>
      <p className="text-sm text-slate-700 dark:text-slate-300 sm:text-base">
        <RichMath text="Sistema qachon yechimga ega (birgalikda)? Asosiy matritsa rangi $r(A)$ kengaytirilgan matritsa rangi $r(A \mid B)$ ga teng bo'lsa!" />
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
          <p className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
            1. Yagona yechim
          </p>
          <MathTex math="r(A) = r(A \mid B) = n" block />
          <p className="text-xs text-emerald-800 dark:text-emerald-300">
            <RichMath text="Rang noma'lumlar soniga ($n$) teng bo'lsa — faqat bitta aniq yechim chiqadi." />
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/40">
          <p className="text-sm font-extrabold text-amber-900 dark:text-amber-200">
            2. Cheksiz ko&apos;p yechim
          </p>
          <MathTex math="r(A) = r(A \mid B) < n" block />
          <p className="text-xs text-amber-800 dark:text-amber-300">
            Rang noma&apos;lumlar sonidan kichik bo&apos;lsa — erkin noma&apos;lumlar qoladi.
          </p>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-800/70 dark:bg-rose-950/40">
          <p className="text-sm font-extrabold text-rose-900 dark:text-rose-200">
            3. Yechimi yo&apos;q
          </p>
          <MathTex math="r(A) \neq r(A \mid B)" block />
          <p className="text-xs text-rose-800 dark:text-rose-300">
            <RichMath text="Ranglar teng bo'lmasa — sistema birgalikda emas ($0 = 5$ kabi ziddiyat chiqadi)." />
          </p>
        </div>
      </div>

      <TipBox title="Qaysi usulni tanlagan ma'qul?">
        <RichMath text="Agar $\Delta = 0$ chiqsa, Kramer ham, Teskari matritsa ham to'xtaydi — faqat Gauss usuli yechim cheksiz ko'pmi yoki umuman yo'qmi aniq ko'rsatib beradi!" />
      </TipBox>
    </div>
  );
}

// 3x3 vizual misol: 2x + y - z = 1, x - y + 2z = 5, 3x + 2y + z = 10 -> x=1, y=2, z=3
const VIS_A = [
  [2, 1, -1],
  [1, -1, 2],
  [3, 2, 1],
];
const VIS_B = [1, 5, 10];
const VIS_DET = -10;
const VIS_DX = -10;
const VIS_DY = -20;
const VIS_DZ = -30;

function replaceCol(A, B, colIdx) {
  return A.map((row, r) => row.map((val, c) => (c === colIdx ? B[r] : val)));
}

const KRAMER_STEPS = [
  {
    title: '1-qadam: Asosiy determinant $\\Delta$ ni topamiz',
    desc: 'Koeffitsiyentlardan asosiy matritsa $A$ ni tuzib, $\\Delta$ ni hisoblaymiz. Ozod hadlar ustuni $B$ chetda kutib turadi.',
    replaceColIdx: -1,
    detLabel: '\\Delta',
    detVal: VIS_DET,
    matrix: VIS_A,
  },
  {
    title: '2-qadam: $B$ ustuni $1$-ustun o‘rniga uchib tushadi ($\\Delta_x$)',
    desc: 'Ozod hadlar ustuni $B = (1, 5, 10)^T$ ni $1$-ustunga (ya’ni $x$ ustuniga) qo‘yamiz va $\\Delta_x$ ni hisoblaymiz.',
    replaceColIdx: 0,
    detLabel: '\\Delta_x',
    detVal: VIS_DX,
    matrix: replaceCol(VIS_A, VIS_B, 0),
  },
  {
    title: '3-qadam: $B$ ustuni $2$-ustun o‘rniga uchib tushadi ($\\Delta_y$)',
    desc: 'Endi $1$-ustunni joyiga qaytarib, $B$ ustunini $2$-ustunga ($y$ ustuniga) qo‘yamiz.',
    replaceColIdx: 1,
    detLabel: '\\Delta_y',
    detVal: VIS_DY,
    matrix: replaceCol(VIS_A, VIS_B, 1),
  },
  {
    title: '4-qadam: $B$ ustuni $3$-ustun o‘rniga uchib tushadi ($\\Delta_z$)',
    desc: 'Endi $B$ ustunini $3$-ustunga ($z$ ustuniga) qo‘yamiz va $\\Delta_z$ ni hisoblaymiz.',
    replaceColIdx: 2,
    detLabel: '\\Delta_z',
    detVal: VIS_DZ,
    matrix: replaceCol(VIS_A, VIS_B, 2),
  },
  {
    title: '5-qadam: Yakuniy bo‘lish ($x, y, z$ ni topish)',
    desc: 'Har bir yordamchi determinantni asosiy determinant $\\Delta = -10$ ga bo‘lamiz!',
    replaceColIdx: -2,
    isFinal: true,
    matrix: VIS_A,
  },
];

// Gauss usuli (to'g'ri yurish + teskari yurish) uchun bosqichlar
const GAUSS_STEPS = [
  {
    title: '1-qadam: Kengaytirilgan matritsa $[A \\mid B]$ ni yozamiz',
    desc: 'To‘g‘ri yurish maqsadi: asosiy diagonal ostidagi sonlarni nolga aylantirish.',
    phase: 'forward',
    activeRow: 0,
    matrix: [
      [1, -1, 2, 5],
      [2, 1, -1, 1],
      [3, 2, 1, 10],
    ],
    note: 'Qulaylik uchun $x$ koeffitsiyenti $1$ bo‘lgan tenglamani $1$-satrga qo‘ydik.',
  },
  {
    title: '2-qadam: $R_2 \\to R_2 - 2 R_1$ va $R_3 \\to R_3 - 3 R_1$',
    desc: '1-ustundagi $2$ va $3$ ni nolga aylantiramiz.',
    phase: 'forward',
    activeRow: 1,
    matrix: [
      [1, -1, 2, 5],
      [0, 3, -5, -9],
      [0, 5, -5, -5],
    ],
    note: '3-satrni $5$ ga bo‘lib soddalashtirish ham mumkin: $[0, 1, -1 \\mid -1]$.',
  },
  {
    title: '3-qadam: Zinapoya (uchburchak) shakli tayyor!',
    desc: '3-satrni $5$ ga bo‘lib, $2$-satrdan foydalanib $y$ ni ham nollaymiz:',
    phase: 'forward',
    activeRow: 2,
    matrix: [
      [1, -1, 2, 5],
      [0, 3, -5, -9],
      [0, 0, 2, 6],
    ],
    note: 'Diagonal ostida faqat nollar qoldi — To‘g‘ri yurish tugadi!',
  },
  {
    title: '4-qadam: Teskari yurish (pastdan tepaga: $z \\to y \\to x$)',
    desc: '3-satrdan $z$ ni, 2-satrdan $y$ ni, 1-satrdan $x$ ni ketma-ket topamiz!',
    phase: 'backward',
    activeRow: -1,
    isFinal: true,
    matrix: [
      [1, -1, 2, 5],
      [0, 3, -5, -9],
      [0, 0, 2, 6],
    ],
    backLines: [
      '\\text{3-satrdan: } 2z = 6 \\implies z = 3',
      '\\text{2-satrdan: } 3y - 5(3) = -9 \\implies 3y = 6 \\implies y = 2',
      '\\text{1-satrdan: } x - (2) + 2(3) = 5 \\implies x + 4 = 5 \\implies x = 1',
    ],
  },
];

function VisualSteps() {
  const [mode, setMode] = useState('kramer'); // 'kramer' | 'gauss'
  const [stepIdx, setStepIdx] = useState(0);

  const stepsList = mode === 'kramer' ? KRAMER_STEPS : GAUSS_STEPS;
  const safeIdx = Math.min(stepIdx, stepsList.length - 1);
  const current = stepsList[safeIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Sistema yechishning vizual qadamlari
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Kramer ustun almashtirish o&apos;yini yoki Gauss zinapoya usulini tanlang.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('kramer');
              setStepIdx(0);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              mode === 'kramer'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Kramer usuli (Ustun almashtirish)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('gauss');
              setStepIdx(0);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              mode === 'gauss'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Gauss usuli (Zinapoya va teskari yurish)
          </button>
        </div>
      </div>

      {/* Qadam boshqaruvi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
          {safeIdx + 1}-qadam / {stepsList.length}: <RichMath text={current.title} />
        </span>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            disabled={safeIdx === 0}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Boshidan</span>
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.min(stepsList.length - 1, i + 1))}
            disabled={safeIdx === stepsList.length - 1}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            <span>Keyingi qadam</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Rejim 1: Kramer ustun almashtirish */}
      {mode === 'kramer' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            {!current.isFinal ? (
              <>
                <MatrixView
                  label={`$${current.detLabel}$`}
                  matrix={current.matrix}
                  brackets="bars"
                  highlightCol={current.replaceColIdx}
                />

                <div className="rounded-xl bg-indigo-600 px-5 py-3 text-white shadow-sm">
                  <MathTex math={`${current.detLabel} = ${current.detVal}`} />
                </div>

                {/* Ozod hadlar B ustuni */}
                <div className="flex flex-col items-center gap-1.5">
                  <span className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">
                    Ozod hadlar B
                  </span>
                  <div className="rounded-lg border-x-4 border-emerald-600 bg-emerald-50 px-3 py-2 dark:bg-emerald-950/50">
                    <div className="grid gap-1.5 font-mono text-base font-extrabold text-emerald-900 dark:text-emerald-200">
                      {VIS_B.map((v, i) => (
                        <span key={i} className="flex h-8 w-8 items-center justify-center">
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="w-full space-y-4 text-center">
                <p className="text-sm font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  Yakuniy bo&apos;lish va javob
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <FormulaCard
                    title="x noma'lum"
                    tex="x = \frac{\Delta_x}{\Delta} = \frac{-10}{-10} = 1"
                  />
                  <FormulaCard
                    title="y noma'lum"
                    tex="y = \frac{\Delta_y}{\Delta} = \frac{-20}{-10} = 2"
                    accent="emerald"
                  />
                  <FormulaCard
                    title="z noma'lum"
                    tex="z = \frac{\Delta_z}{\Delta} = \frac{-30}{-10} = 3"
                    accent="amber"
                  />
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-sm font-medium text-slate-700 dark:text-slate-300 sm:text-base">
            <RichMath text={current.desc} />
          </p>
        </div>
      )}

      {/* Rejim 2: Gauss zinapoya va teskari yurish */}
      {mode === 'gauss' && (
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-2 text-xs font-bold uppercase">
              <span
                className={`rounded-full px-3 py-1 ${
                  current.phase === 'forward'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {current.phase === 'forward' ? "To'g'ri yurish (Zinapoya)" : 'Teskari yurish (z → y → x)'}
              </span>
            </div>

            <MatrixView
              label="$[A \mid B]$"
              matrix={current.matrix}
              augmentCol={3}
              highlightRow={current.activeRow}
            />

            <p className="text-center text-sm font-medium text-slate-700 dark:text-slate-300 sm:text-base">
              <RichMath text={current.desc} />
            </p>

            {current.note && (
              <p className="rounded-lg bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200 sm:text-sm">
                <RichMath text={current.note} />
              </p>
            )}

            {current.isFinal && (
              <div className="w-full space-y-2 rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                {current.backLines.map((line, i) => (
                  <MathTex key={i} math={line} block />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const QUIZ_QUESTIONS = [
  {
    question: 'Kramer usulini qachon qo‘llab bo‘lmaydi?',
    options: [
      'Asosiy determinant $\\Delta > 0$ bo‘lganda',
      'Asosiy determinant $\\Delta = 0$ bo‘lganda',
      'Ozod hadlar $0$ bo‘lmaganda',
      '$3 \\times 3$ sistemada',
    ],
    correctIndex: 1,
    explanation: 'Kramer formulasi $x = \\frac{\\Delta_x}{\\Delta}$ bo‘lgani uchun $\\Delta = 0$ da nolga bo‘lish mumkin emas.',
  },
  {
    question: 'Kramer usulida $\\Delta_y$ ni topish uchun qaysi ustun ozod hadlar ustuni ($B$) bilan almashtiriladi?',
    options: ['$1$-ustun', '$2$-ustun', '$3$-ustun', 'Hech qaysi ustun'],
    correctIndex: 1,
    explanation: '$x$ uchun $1$-ustun, $y$ uchun $2$-ustun, $z$ uchun $3$-ustun almashtiriladi.',
  },
  {
    question: 'Teskari matritsa usulida $A \\cdot X = B$ sistemaning yechim formulasi qanday?',
    options: ['$X = A \\cdot B$', '$X = A^{-1} \\cdot B$', '$X = \\frac{B}{A}$', '$X = B \\cdot A$'],
    correctIndex: 1,
    explanation: 'Tenglamaning chap tomonini $A^{-1}$ ga ko‘paytirsak: $X = A^{-1} \\cdot B$.',
  },
  {
    question: 'Gauss usulining asosiy maqsadi nima?',
    options: [
      'Faqat determinantni topish',
      'Matritsani zinapoyasimon ko‘rinishga keltirib, pastdan tepaga qarab yechish',
      'Matritsani transponirlash',
      'Barcha sonlarni $1$ ga aylantirish',
    ],
    correctIndex: 1,
    explanation: 'To‘g‘ri yurishda zinapoyasimon (uchburchak) shakl olinadi, teskari yurishda pastdan tepaga noma’lumlar topiladi.',
  },
  {
    question: 'Agar $r(A) = 2$ va $r(A \\mid B) = 3$ bo‘lsa, sistema nechta yechimga ega?',
    options: [
      'Yagona yechim',
      'Cheksiz ko‘p yechim',
      'Yechimi yo‘q (birgalikda emas)',
      '$2$ ta yechim',
    ],
    correctIndex: 2,
    explanation: 'Kroneker–Kapelli teoremasiga ko‘ra $r(A) \\neq r(A \\mid B)$ bo‘lganda sistema birgalikda emas (yechim yo‘q).',
  },
];

function makeSystemPreset(n) {
  if (n === 2) {
    return {
      A: [
        [2, 1],
        [1, -1],
      ],
      B: [5, 1],
    };
  }
  return {
    A: [
      [2, 1, -1],
      [1, -1, 2],
      [3, 2, 1],
    ],
    B: [1, 5, 10],
  };
}

function AiTutor() {
  const [size, setSize] = useState(3);
  const [method, setMethod] = useState('cramer'); // 'cramer' | 'gauss' | 'inverse'
  const [A, setA] = useState(() => makeSystemPreset(3).A);
  const [B, setB] = useState(() => makeSystemPreset(3).B);
  const [pulse, setPulse] = useState(0);

  const switchSize = (n) => {
    const preset = makeSystemPreset(n);
    setSize(n);
    setA(preset.A);
    setB(preset.B);
    setPulse((p) => p + 1);
  };

  const handleRandom = () => {
    // Chiroyli butun sonli yechim chiqadigan tasodifiy sistema yasaymiz
    const trueX = Array.from({ length: size }, () => Math.floor(Math.random() * 7) - 3);
    let randA;
    let d = 0;
    for (let tries = 0; tries < 20; tries += 1) {
      randA = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => Math.floor(Math.random() * 7) - 3),
      );
      d = size === 2 ? det2(randA) : det3(randA);
      if (Math.abs(d) >= 1) break;
    }
    if (Math.abs(d) < 1) randA = makeSystemPreset(size).A;
    const randB = randA.map((row) =>
      row.reduce((sum, val, idx) => sum + val * trueX[idx], 0),
    );
    setA(randA);
    setB(randB);
    setPulse((p) => p + 1);
  };

  const handleClear = () => {
    setA(Array.from({ length: size }, () => Array(size).fill(0)));
    setB(Array(size).fill(0));
    setPulse((p) => p + 1);
  };

  const updateA = (r, c, raw) => {
    const val = raw === '' || raw === '-' ? raw : Number(raw);
    setA((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) => (ri === r && ci === c ? (Number.isNaN(val) ? 0 : val) : cell)),
      ),
    );
  };

  const updateB = (r, raw) => {
    const val = raw === '' || raw === '-' ? raw : Number(raw);
    setB((prev) => prev.map((cell, ri) => (ri === r ? (Number.isNaN(val) ? 0 : val) : cell)));
  };

  const numA = A.map((row) => row.map((v) => Number(v) || 0));
  const numB = B.map((v) => Number(v) || 0);
  const detFn = size === 2 ? det2 : det3;
  const delta = detFn(numA);
  const hasUnique = Math.abs(delta) > 1e-8;

  const augMatrix = numA.map((row, r) => [...row, numB[r]]);
  const rrefA = rrefWithSteps(numA);
  const rrefAug = rrefWithSteps(augMatrix);
  const isConsistent = rrefA.rank === rrefAug.rank;

  const varNames = size === 2 ? ['x', 'y'] : ['x', 'y', 'z'];
  const auxDets = Array.from({ length: size }, (_, c) => {
    const m = replaceCol(numA, numB, c);
    return { name: `\\Delta_${varNames[c]}`, matrix: m, val: detFn(m) };
  });

  const solutions = hasUnique ? auxDets.map((d) => d.val / delta) : null;
  const invRes = invertMatrix(numA);

  const teachingSteps = [];

  if (!hasUnique) {
    teachingSteps.push({
      title: '1-qadam: Asosiy determinant $\\Delta = 0$ chiqdi!',
      explanation:
        'Determinant $0$ ga teng bo‘lgani uchun Kramer va Teskari matritsa usullari ishlamaydi. Kroneker–Kapelli teoremasi bo‘yicha ranglarni tekshiramiz:',
      texLines: [
        `\\Delta = ${fmtNum(delta)} = 0`,
        `r(A) = ${rrefA.rank}, \\qquad r(A \\mid B) = ${rrefAug.rank}`,
      ],
    });
    teachingSteps.push({
      isCheck: true,
      title: isConsistent
        ? '2-qadam: Xulosa — Cheksiz ko‘p yechim!'
        : '2-qadam: Xulosa — Yechimi yo‘q (birgalikda emas)!',
      explanation: isConsistent
        ? `$r(A) = r(A \\mid B) = ${rrefA.rank} < ${size}$ bo'lgani uchun sistema birgalikda va cheksiz ko'p yechimga ega.`
        : `$r(A) = ${rrefA.rank} \\neq r(A \\mid B) = ${rrefAug.rank}$ — qarama-qarshilik chiqdi, demak sistema yechimga ega emas!`,
    });
  } else {
    if (method === 'cramer') {
      teachingSteps.push({
        title: '1-qadam: Asosiy determinant $\\Delta$ ni hisoblaymiz',
        tex: `\\Delta = ${matrixToLatex(numA, { brackets: 'vmatrix' })} = ${fmtNum(delta)} \\neq 0`,
      });
      teachingSteps.push({
        title: '2-qadam: Ozod hadlar ustunini almashtirib yordamchi determinantlarni topamiz',
        texLines: auxDets.map(
          (d) => `${d.name} = ${matrixToLatex(d.matrix, { brackets: 'vmatrix' })} = ${fmtNum(d.val)}`,
        ),
      });
      teachingSteps.push({
        title: '3-qadam: Har bir yordamchi determinantni $\\Delta$ ga bo‘lamiz',
        tex: auxDets
          .map(
            (d, i) =>
              `${varNames[i]} = \\frac{${d.name}}{\\Delta} = \\frac{${fmtNum(d.val)}}{${fmtNum(delta)}} = ${toLatexFrac(solutions[i])}`,
          )
          .join(', \\qquad '),
      });
    } else if (method === 'gauss') {
      teachingSteps.push({
        title: '1-qadam: Kengaytirilgan matritsa $[A \\mid B]$ ustida satr amallari (To‘g‘ri yurish)',
        content: (
          <div className="space-y-3">
            {rrefAug.steps.map((s, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="min-w-[12rem] flex-1">
                  <p className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                    {idx + 1}-qadam: {s.title}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">
                    <RichMath text={s.description} />
                  </p>
                </div>
                <MatrixView matrix={s.matrix} augmentCol={size} fractionMode />
              </div>
            ))}
          </div>
        ),
      });
      teachingSteps.push({
        title: '2-qadam: Teskari yurish natijasida noma’lumlar o‘qiladi',
        tex: varNames
          .map((v, i) => `${v} = ${toLatexFrac(solutions[i])}`)
          .join(', \\qquad '),
      });
    } else {
      const bCol = numB.map((v) => [v]);
      const prodX = multiplyMatrices(invRes.inverse, bCol);
      teachingSteps.push({
        title: '1-qadam: Determinant $\\det(A)$ va teskari matritsa $A^{-1}$ ni topamiz',
        texLines: [
          `\\det(A) = ${fmtNum(delta)} \\neq 0`,
          `A^{-1} = ${matrixToLatex(invRes.inverse, { fractionMode: true })}`,
        ],
      });
      teachingSteps.push({
        title: '2-qadam: $X = A^{-1} \\cdot B$ ko‘paytmani bajaramiz',
        tex: `X = ${matrixToLatex(invRes.inverse, { fractionMode: true })} \\cdot ${matrixToLatex(bCol)} = ${matrixToLatex(prodX, { fractionMode: true })}`,
      });
    }

    const eq1CheckTerms = numA[0]
      .map((coef, i) => `(${fmtNum(coef)})\\cdot(${toLatexFrac(solutions[i])})`)
      .join(' + ');
    const eq1Val = numA[0].reduce((acc, coef, i) => acc + coef * solutions[i], 0);
    teachingSteps.push({
      isCheck: true,
      title: 'Tekshiruv: topilgan javobni 1-tenglamaga qo‘yib tekshiramiz',
      tex: `${eq1CheckTerms} = ${fmtNum(eq1Val)} = ${fmtNum(numB[0])} \\; \\checkmark`,
    });
  }

  const projectorSpeech = !hasUnique
    ? isConsistent
      ? `"Determinant 0 chiqdi, lekin r(A) = r(A|B) = ${rrefA.rank} bo'lgani uchun sistema cheksiz ko'p yechimga ega!"`
      : `"Determinant 0 va r(A) ≠ r(A|B) bo'lgani uchun tenglamalar bir-biriga zid — yechimi yo'q!"`
    : `"${method === 'cramer' ? 'Kramer qoidasida B ustunini navbatma-navbat almashtirib' : method === 'gauss' ? 'Gauss usulida zinapoya shakliga keltirib' : 'Teskari matritsani B ga ko‘paytirib'} (${varNames.map((v, i) => `${v} = ${fmtNum(solutions[i])}`).join(', ')}) javobini oldik va 1-tenglamada tekshirdik!"`;

  const makeLinePoints = (a, b, c) => {
    if (Math.abs(b) > 1e-9) {
      return [
        { x: -5, y: (c - a * -5) / b },
        { x: 5, y: (c - a * 5) / b },
      ];
    }
    if (Math.abs(a) > 1e-9) {
      const xv = c / a;
      return [
        { x: xv, y: -5 },
        { x: xv, y: 5 },
      ];
    }
    return [];
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Tenglamalar Sistemasi Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          O&apos;lcham va yechish usulini tanlang — AI Ustoz barcha oraliq qadamlarni va
          Kroneker–Kapelli tahlilini ko&apos;rsatadi.
        </p>
      </div>

      {/* O'lcham va usul */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[2, 3].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => switchSize(n)}
              className={`rounded-xl px-4 py-2 text-sm font-bold ${
                size === n
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {n} × {n} ({n} noma&apos;lumli)
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'cramer', label: 'Kramer usuli' },
            { id: 'gauss', label: 'Gauss usuli' },
            { id: 'inverse', label: 'Teskari matritsa usuli' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMethod(m.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
                method === m.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tezkor tugmalar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRandom}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>🎲 Tasodifiy misol</span>
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Eraser className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          <span>🧹 Tozalash</span>
        </button>
        <button
          type="button"
          onClick={() => setPulse((p) => p + 1)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-95"
        >
          <Sparkles className="h-4 w-4" />
          <span>✨ Hisobla va tushuntir!</span>
        </button>
      </div>

      {/* Tenglamalar kiritish */}
      <div className="space-y-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        {A.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-wrap items-center gap-2 text-sm font-bold sm:text-base">
            <span className="w-24 text-xs uppercase text-slate-500">{rIdx + 1}-tenglama:</span>
            {row.map((val, cIdx) => (
              <div key={cIdx} className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={val}
                  onChange={(e) => updateA(rIdx, cIdx, e.target.value)}
                  className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900 sm:w-16"
                />
                <MathTex math={cIdx < size - 1 ? `${varNames[cIdx]} +` : `${varNames[cIdx]} =`} />
              </div>
            ))}
            <input
              type="number"
              value={B[rIdx]}
              onChange={(e) => updateB(rIdx, e.target.value)}
              className="w-16 rounded-lg border border-emerald-400 bg-emerald-50 px-2 py-1 text-center font-mono font-extrabold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200"
            />
          </div>
        ))}
      </div>

      <div key={pulse} className="grid gap-5 lg:grid-cols-5">
        <div className={size === 2 ? 'lg:col-span-3' : 'lg:col-span-5'}>
          <TeachingSteps steps={teachingSteps} />
        </div>

        {size === 2 && (
          <div className="lg:col-span-2">
            <OdeGraph
              xMin={-5}
              xMax={5}
              yMin={-5}
              yMax={5}
              curves={[
                { color: '#4f46e5', points: makeLinePoints(numA[0][0], numA[0][1], numB[0]) },
                { color: '#10b981', points: makeLinePoints(numA[1][0], numA[1][1], numB[1]) },
              ]}
              points={
                hasUnique && Math.abs(solutions[0]) <= 5 && Math.abs(solutions[1]) <= 5
                  ? [{ x: solutions[0], y: solutions[1], label: `(${fmtNum(solutions[0])}, ${fmtNum(solutions[1])})` }]
                  : []
              }
              caption="2×2 sistemaning geometrik tasviri"
            />
          </div>
        )}
      </div>

      {/* Proyektorda nima deyish kerak? */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100">
        <Mic className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="text-sm sm:text-base">
          <p className="font-extrabold">Proyektorda nima deyish kerak?</p>
          <p className="mt-0.5 leading-relaxed">{projectorSpeech}</p>
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "$\\Delta = 0$ chiqib qolsa Kramer qoidasi bilan yechib bo'ladimi?",
            a: "Yo'q! $\\Delta = 0$ da nolga bo'lish mumkin emas. Bunday paytda Gauss usuli $[A \\mid B]$ orqali yechim cheksiz ko'pmi yoki yo'qmi aniqlanadi.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic4({ onSelectTopic }) {
  const topic = getTopicById(4);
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
