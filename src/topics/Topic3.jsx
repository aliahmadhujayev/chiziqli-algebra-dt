import { useState } from 'react';
import { Shuffle, Eraser, Sparkles, ChevronRight, RotateCcw, Mic, CheckCircle2 } from 'lucide-react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import {
  det2,
  det3,
  fmtNum,
  invertMatrix,
  matrixToLatex,
  minorMatrix,
  multiplyMatrices,
  rrefWithSteps,
  toLatexFrac,
} from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Matritsa rangi ($r(A)$) nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Matritsa rangi ($r(A)$) — bu matritsadagi &ldquo;haqiqiy, bir-biriga bog'liq bo'lmagan&rdquo; satrlar soni, ya'ni elementar almashtirishlardan keyin qoladigan nolga teng bo'lmagan satrlar sonidir. Agar bir satr boshqa satrlarning nusxasi yoki yig'indisi bo'lsa, u &ldquo;ortiqcha&rdquo; hisoblanadi va nolga aylanadi." />
      </p>

      {/* Rangni topishning 2 ta asosiy usuli */}
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1) Elementar almashtirishlar (Zinapoya) usuli"
          tex="A \xrightarrow{\text{satr amallari}} \text{Zinapoya shakl} \implies r(A) = \text{nolmas satrlar soni}"
          note="Satrlarni qo'shib-ayirib pastki qismni nolga aylantiramiz, qolgan nolmas satrlarni sanaymiz."
        />
        <FormulaCard
          title="2) Xoshiyalovchi minorlar usuli"
          tex="r(A) = \text{noldan farqli eng katta minor tartibi}"
          note="Agar $3\times 3$ matritsada $\det(A) \neq 0$ bo'lsa, rangi $3$; agar $\det(A) = 0$, lekin $2\times 2$ minor $\neq 0$ bo'lsa, rangi $2$."
          accent="emerald"
        />
      </div>

      <SectionTitle>Teskari matritsa ($A^{-1}$) nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Oddiy sonlarda $a$ sonining teskarisi $\frac{1}{a}$ bo'lib, $a \cdot \frac{1}{a} = 1$ ni beradi. Matritsalarda ham shunga o'xshash: $A$ ga ko'paytirganda birlik matritsa $E$ ni beradigan matritsa teskari matritsa ($A^{-1}$) deyiladi: $A \cdot A^{-1} = A^{-1} \cdot A = E$." />
      </p>

      <TipBox title="Oltin shart!" variant="warning">
        <RichMath text="Teskari matritsa faqat kvadrat va determinanti nolga teng bo'lmagan ($\det(A) \neq 0$, ya'ni xosmas) matritsalarda mavjud! Agar $\det(A) = 0$ bo'lsa, teskari matritsa mavjud emas." />
      </TipBox>

      {/* Teskari matritsani topishning 2 ta usuli */}
      <SectionTitle>Teskari matritsani topishning 2 ta usuli</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1) Algebraik to'ldiruvchilar (Qo'shma matritsa) usuli"
          tex="A^{-1} = \frac{1}{\det(A)} (A_{ij})^T"
          note="Qadamlar: $\det(A) \to$ algebraik to'ldiruvchilar $A_{ij} \to$ transponirlash ($A^*$) $\to \det(A)$ ga bo'lish."
        />
        <FormulaCard
          title="2) Elementar almashtirishlar (Gauss–Jordan) usuli"
          tex="\left[ A \;\middle|\; E \right] \longrightarrow \left[ E \;\middle|\; A^{-1} \right]"
          note="Chap tomonda birlik matritsa $E$ hosil qilinsa, o'ng tomonda avtomatik $A^{-1}$ paydo bo'ladi."
          accent="amber"
        />
      </div>
    </div>
  );
}

const RANK_STEPS = [
  {
    title: "Boshlang'ich $3 \\times 3$ matritsa",
    opText: "Maqsad: 1-ustundagi ostki sonlarni nollab, zinapoya shakliga keltiramiz.",
    highlightRows: [],
    pivotRow: 0,
    matrix: [
      [1, 2, -1],
      [2, 4, 1],
      [3, 6, 0],
    ],
  },
  {
    title: '$R_2 \\to R_2 - 2\\cdot R_1$ (2-satr boshini nollash)',
    opText: '1-satrni $2$ ga ko‘paytirib 2-satrdan ayiramiz: $[2,4,1] - [2,4,-2] = [0, 0, 3]$.',
    highlightRows: [1],
    pivotRow: 0,
    matrix: [
      [1, 2, -1],
      [0, 0, 3],
      [3, 6, 0],
    ],
  },
  {
    title: '$R_3 \\to R_3 - 3\\cdot R_1$ (3-satr boshini nollash)',
    opText: '1-satrni $3$ ga ko‘paytirib 3-satrdan ayiramiz: $[3,6,0] - [3,6,-3] = [0, 0, 3]$.',
    highlightRows: [2],
    pivotRow: 0,
    matrix: [
      [1, 2, -1],
      [0, 0, 3],
      [0, 0, 3],
    ],
  },
  {
    title: '$R_3 \\to R_3 - R_2$ (3-satr to‘liq nolga aylanadi!)',
    opText: '2- va 3-satrlar bir xil $[0, 0, 3]$ bo‘lib qoldi! Ayirsak, 3-satr $[0, 0, 0]$ ga aylanadi.',
    highlightRows: [2],
    pivotRow: 1,
    isFinal: true,
    matrix: [
      [1, 2, -1],
      [0, 0, 3],
      [0, 0, 0],
    ],
  },
];

const invDemoA = [
  [2, 1],
  [5, 3],
];
const invDemoSteps = [
  {
    title: "1-qadam: $[A \\mid E]$ kengaytirilgan matritsani tuzamiz",
    opText: "Chap tomonga $A$, o'ng tomonga birlik matritsa $E$ ni yozamiz.",
    activeRow: -1,
    matrix: [
      [2, 1, 1, 0],
      [5, 3, 0, 1],
    ],
  },
  {
    title: '2-qadam: $R_1 \\to \\frac{1}{2} R_1$ (yetakchi elementni $1$ qilish)',
    opText: '1-satrni $2$ ga bo‘lamiz, shunda chap yuqorida $1$ hosil bo‘ladi.',
    activeRow: 0,
    matrix: [
      [1, 0.5, 0.5, 0],
      [5, 3, 0, 1],
    ],
  },
  {
    title: '3-qadam: $R_2 \\to R_2 - 5\\cdot R_1$ (2-satr boshini nollash)',
    opText: '1-satrni $5$ ga ko‘paytirib 2-satrdan ayiramiz.',
    activeRow: 1,
    matrix: [
      [1, 0.5, 0.5, 0],
      [0, 0.5, -2.5, 1],
    ],
  },
  {
    title: '4-qadam: $R_2 \\to 2\\cdot R_2$ (2-satr diagonalini $1$ qilish)',
    opText: '2-satrni $2$ ga ko‘paytiramiz: $[0, 1 \\mid -5, 2]$.',
    activeRow: 1,
    matrix: [
      [1, 0.5, 0.5, 0],
      [0, 1, -5, 2],
    ],
  },
  {
    title: '5-qadam: $R_1 \\to R_1 - \\frac{1}{2} R_2 \\implies [E \\mid A^{-1}]$ tayyor!',
    opText: "Chap tomon birlik matritsa $E$ bo'ldi, o'ng tomonda esa $A^{-1}$ hosil bo'ldi!",
    activeRow: 0,
    isFinal: true,
    matrix: [
      [1, 0, 3, -1],
      [0, 1, -5, 2],
    ],
  },
];

function VisualSteps() {
  const [mode, setMode] = useState('rank'); // 'rank' | 'inverse'
  const [stepIdx, setStepIdx] = useState(0);

  const stepsList = mode === 'rank' ? RANK_STEPS : invDemoSteps;
  const safeIdx = Math.min(stepIdx, stepsList.length - 1);
  const current = stepsList[safeIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Bosqichma-bosqich vizual namoyish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang va &ldquo;Keyingi qadam&rdquo; tugmasi orqali jarayonni kuzating.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('rank');
              setStepIdx(0);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              mode === 'rank'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Matritsa rangini topish (Zinapoya usuli)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('inverse');
              setStepIdx(0);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              mode === 'inverse'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Teskari matritsa (Gauss–Jordan [A | E])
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

      {/* Mode 1: Rang (Zinapoya usuli) */}
      {mode === 'rank' && (
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="rounded-xl border-x-4 border-slate-800 bg-white px-4 py-3 dark:border-slate-200 dark:bg-slate-900">
              <div className="grid gap-2">
                {current.matrix.map((row, rIdx) => {
                  const isZeroRow = row.every((v) => v === 0);
                  const isFinalKeep = current.isFinal && !isZeroRow;
                  const isPivot = !current.isFinal && rIdx === current.pivotRow;
                  const isChanged = !current.isFinal && current.highlightRows.includes(rIdx);

                  return (
                    <div
                      key={rIdx}
                      className={`flex items-center gap-3 rounded-lg px-2 py-1 transition-all ${
                        isFinalKeep
                          ? 'bg-emerald-50 ring-2 ring-emerald-500 dark:bg-emerald-950/50'
                          : isZeroRow
                            ? 'bg-slate-100 opacity-50 line-through dark:bg-slate-800'
                            : isChanged
                              ? 'bg-amber-50 ring-2 ring-amber-400 dark:bg-amber-950/50'
                              : isPivot
                                ? 'bg-indigo-50 ring-2 ring-indigo-400 dark:bg-indigo-950/50'
                                : ''
                      }`}
                    >
                      <span className="w-8 text-xs font-extrabold text-slate-400">
                        R{rIdx + 1}:
                      </span>
                      {row.map((val, cIdx) => (
                        <span
                          key={cIdx}
                          className="flex h-10 w-10 items-center justify-center font-mono text-base font-extrabold text-slate-900 dark:text-white"
                        >
                          {val}
                        </span>
                      ))}
                      {current.isFinal && (
                        <span
                          className={`ml-2 rounded-md px-2 py-0.5 text-xs font-bold ${
                            isZeroRow
                              ? 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {isZeroRow ? 'Nol satr (ortiqcha)' : 'Haqiqiy satr'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-center text-sm font-medium text-slate-700 dark:text-slate-300 sm:text-base">
              <RichMath text={current.opText} />
            </p>

            {current.isFinal && (
              <div className="rounded-xl border border-emerald-400 bg-emerald-600 px-6 py-3 text-center text-white shadow-md">
                <p className="text-lg font-extrabold">
                  2 ta nolmas satr qoldi ⇒ <MathTex math="r(A) = 2" />
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Teskari matritsa [A | E] -> [E | A^-1] */}
      {mode === 'inverse' && (
        <div className="space-y-5">
          <div className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-6 text-xs font-bold uppercase">
              <span className="text-indigo-600 dark:text-indigo-400">
                Chap tomon ({current.isFinal ? 'Birlik E' : 'Matritsa A'})
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">
                O&apos;ng tomon ({current.isFinal ? 'Teskari A⁻¹' : 'Birlik E'})
              </span>
            </div>

            <div className="rounded-xl border-x-4 border-slate-800 bg-white px-4 py-3 dark:border-slate-200 dark:bg-slate-900">
              <div className="grid gap-2">
                {current.matrix.map((row, rIdx) => {
                  const isActive = rIdx === current.activeRow;
                  return (
                    <div
                      key={rIdx}
                      className={`flex items-center gap-2 rounded-lg px-2 py-1 transition-all ${
                        current.isFinal
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                          : isActive
                            ? 'bg-amber-50 ring-2 ring-amber-400 dark:bg-amber-950/50'
                            : ''
                      }`}
                    >
                      {row.map((val, cIdx) => {
                        const isRight = cIdx >= 2;
                        return (
                          <span
                            key={cIdx}
                            className={`flex h-11 min-w-[3rem] items-center justify-center rounded-md px-2 font-mono text-base font-extrabold ${
                              cIdx === 2
                                ? 'border-l-2 border-dashed border-indigo-400 pl-4 dark:border-indigo-500'
                                : ''
                            } ${
                              current.isFinal && isRight
                                ? 'bg-emerald-600 text-white'
                                : current.isFinal && !isRight
                                  ? 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/60 dark:text-indigo-100'
                                  : isRight
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-indigo-900 dark:text-indigo-100'
                            }`}
                          >
                            <MathTex math={toLatexFrac(val)} />
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-center text-sm font-medium text-slate-700 dark:text-slate-300 sm:text-base">
              <RichMath text={current.opText} />
            </p>

            {current.isFinal && (
              <div className="w-full rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
                <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                  <RichMath text="Tekshiruv: $A \\cdot A^{-1} = E$" />
                </p>
                <MathTex
                  math={`${matrixToLatex(invDemoA)} \\cdot ${matrixToLatex([
                    [3, -1],
                    [-5, 2],
                  ])} = ${matrixToLatex([
                    [1, 0],
                    [0, 1],
                  ])} = E`}
                  block
                />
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
    question: 'Qanday kvadrat matritsaning teskari matritsasi ($A^{-1}$) mavjud EMAS?',
    options: [
      '$\\det(A) > 0$ bo‘lganda',
      '$\\det(A) = 0$ bo‘lganda',
      'Birlik matritsa $E$ bo‘lganda',
      'Simmetrik matritsa bo‘lganda',
    ],
    correctIndex: 1,
    explanation: 'Oltin shart: agar $\\det(A) = 0$ bo‘lsa, nolga bo‘lish mumkin bo‘lmagani uchun $A^{-1}$ mavjud emas.',
  },
  {
    question: '$3 \\times 3$ matritsa elementar almashtirishdan keyin $1$ ta satri to‘liq $0$ bo‘lib qoldi (qolgan $2$ ta satr nol emas). Uning rangi nechiga teng?',
    options: ['$3$', '$1$', '$2$', '$0$'],
    correctIndex: 2,
    explanation: 'Matritsa rangi — zinapoyasimon shaklda qolgan nolga teng bo‘lmagan satrlar soniga teng: $r(A) = 2$.',
  },
  {
    question: '$A \\cdot A^{-1}$ ko‘paytma nimaga teng?',
    options: ['Nol matritsa $O$', 'Birlik matritsa $E$', '$A^T$ matritsa', '$2A$'],
    correctIndex: 1,
    explanation: 'Teskari matritsa ta’rifiga ko‘ra $A \\cdot A^{-1} = A^{-1} \\cdot A = E$.',
  },
  {
    question: '$2 \\times 2$ matritsaning teskari matritsasini topishda birinchi qadam nima?',
    options: [
      'Determinantni ($\\det(A)$) tekshirish',
      'Matritsani 2 ga bo‘lish',
      'Barcha sonlarni manfiy qilish',
      'Satrlarini qo‘shish',
    ],
    correctIndex: 0,
    explanation: 'Avval $\\det(A) \\neq 0$ ekanini tekshirish kerak — agar $0$ bo‘lsa, teskari matritsa yo‘q!',
  },
  {
    question: 'Agar $3 \\times 3$ matritsaning determinanti $0$ ga teng bo‘lmasa ($\\det(A) \\neq 0$), uning rangi nechiga teng?',
    options: ['$1$ ga', '$2$ ga', '$3$ ga', '$0$ ga'],
    correctIndex: 2,
    explanation: 'Noldan farqli eng katta minor tartibi $3$ ga teng bo‘lgani uchun $r(A) = 3$.',
  },
];

function computeAdjugate3x3(M) {
  const cofactors = Array.from({ length: 3 }, () => Array(3).fill(0));
  const items = [];
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const sign = (i + j) % 2 === 0 ? 1 : -1;
      const minor = minorMatrix(M, i, j);
      const mVal = det2(minor);
      const cof = sign * mVal;
      cofactors[i][j] = cof;
      items.push({ i: i + 1, j: j + 1, sign, mVal, cof });
    }
  }
  const adjugate = cofactors[0].map((_, c) => cofactors.map((r) => r[c]));
  return { cofactors, adjugate, items };
}

function makePreset(n, mode) {
  if (n === 2) {
    return mode === 'rank'
      ? [
          [2, 4],
          [1, 2],
        ]
      : [
          [4, 3],
          [2, 2],
        ];
  }
  return mode === 'rank'
    ? [
        [1, 2, -1],
        [2, 4, 1],
        [3, 6, 0],
      ]
    : [
        [1, 2, 0],
        [0, 1, 1],
        [2, 0, 1],
      ];
}

function AiTutor() {
  const [tutorMode, setTutorMode] = useState('rank'); // 'rank' | 'inverse'
  const [size, setSize] = useState(3);
  const [fractionMode, setFractionMode] = useState(true);
  const [matrix, setMatrix] = useState(() => makePreset(3, 'rank'));
  const [pulse, setPulse] = useState(0);

  const switchMode = (m) => {
    setTutorMode(m);
    setMatrix(makePreset(size, m));
    setPulse((p) => p + 1);
  };

  const switchSize = (n) => {
    setSize(n);
    setMatrix(makePreset(n, tutorMode));
    setPulse((p) => p + 1);
  };

  const handleRandom = () => {
    const next = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => Math.floor(Math.random() * 9) - 3),
    );
    // Rang rejimida ko'pincha bitta bog'liq satr chiqishi uchun qulay misol
    if (tutorMode === 'rank' && size === 3 && Math.random() < 0.6) {
      next[2] = next[0].map((v, idx) => v + next[1][idx]);
    }
    setMatrix(next);
    setPulse((p) => p + 1);
  };

  const handleClear = () => {
    setMatrix(Array.from({ length: size }, () => Array(size).fill(0)));
    setPulse((p) => p + 1);
  };

  const M = normalizeMatrix(matrix);
  const detVal = size === 2 ? det2(M) : det3(M);
  const rrefRes = rrefWithSteps(M);
  const invRes = invertMatrix(M);

  const teachingSteps = [];

  if (tutorMode === 'rank') {
    teachingSteps.push({
      title: '1-qadam: Satrlar ustida elementar almashtirishlar bajaramiz',
      explanation:
        "Matritsani zinapoyasimon ko'rinishga keltirib, o'zaro bog'liq (ortiqcha) satrlarni nolga aylantiramiz:",
      content: (
        <div className="space-y-3">
          {rrefRes.steps.map((s, idx) => (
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
              <MatrixView matrix={s.matrix} fractionMode={fractionMode} />
            </div>
          ))}
        </div>
      ),
    });

    teachingSteps.push({
      isCheck: true,
      title: `2-qadam: Yakuniy rang — $r(A) = ${rrefRes.rank}$`,
      explanation: `Zinapoyasimon matritsada ${rrefRes.rank} ta nolga teng bo'lmagan satr qoldi. Demak, matritsa rangi $r(A) = ${rrefRes.rank}$.`,
      tex: `r(A) = ${rrefRes.rank}`,
    });
  } else {
    teachingSteps.push({
      title: '1-qadam: Determinant $\\det(A)$ ni tekshiramiz',
      explanation:
        Math.abs(detVal) > 1e-8
          ? `$\\det(A) = ${fmtNum(detVal)} \\neq 0$ chiqdi! Demak matritsa xosmas va teskari matritsa $A^{-1}$ mavjud.`
          : 'Teskari matritsa mavjud emas, chunki $\\det(A) = 0$! Nolga bo‘lish mumkin bo‘lmagani uchun jarayon shu yerda to‘xtaydi.',
      tex:
        size === 2
          ? `\\det(A) = (${fmtNum(M[0][0])})(${fmtNum(M[1][1])}) - (${fmtNum(M[0][1])})(${fmtNum(M[1][0])}) = ${fmtNum(detVal)}`
          : `\\det(A) = ${fmtNum(detVal)}`,
    });

    if (invRes.invertible) {
      if (size === 2) {
        const adj2 = [
          [M[1][1], -M[0][1]],
          [-M[1][0], M[0][0]],
        ];
        teachingSteps.push({
          title: "2-qadam: Qo'shma matritsa $A^*$ va $A^{-1}$ ni tuzamiz",
          explanation:
            "Asosiy diagonal elementlari o'rnini almashtiramiz, yordamchi diagonal elementlarining ishorasini o'zgartiramiz va $\\det(A)$ ga bo'lamiz:",
          tex: `A^{-1} = \\frac{1}{${fmtNum(detVal)}} ${matrixToLatex(adj2)} = ${matrixToLatex(invRes.inverse, { fractionMode })}`,
        });
      } else {
        const adj3 = computeAdjugate3x3(M);
        teachingSteps.push({
          title: "2-qadam: Algebraik to'ldiruvchilar ($A_{ij}$) va transponirlangan qo'shma matritsa $A^*$",
          texLines: [
            adj3.items
              .slice(0, 5)
              .map((it) => `A_{${it.i}${it.j}} = ${fmtNum(it.cof)}`)
              .join(', \\; '),
            adj3.items
              .slice(5)
              .map((it) => `A_{${it.i}${it.j}} = ${fmtNum(it.cof)}`)
              .join(', \\; '),
            `A^* = ${matrixToLatex(adj3.adjugate)}, \\qquad A^{-1} = \\frac{1}{${fmtNum(detVal)}} A^* = ${matrixToLatex(invRes.inverse, { fractionMode })}`,
          ],
        });
      }

      const checkE = multiplyMatrices(M, invRes.inverse);
      teachingSteps.push({
        isCheck: true,
        title: '3-qadam: Tekshiruv ($A \\cdot A^{-1} = E$)',
        tex: `${matrixToLatex(M)} \\cdot ${matrixToLatex(invRes.inverse, { fractionMode })} = ${matrixToLatex(checkE)} = E \\; \\checkmark`,
      });
    }
  }

  const projectorSpeech =
    tutorMode === 'rank'
      ? `"Satrlar ustida elementar almashtirishlar bajarganimizda ${rrefRes.rank} ta haqiqiy (nolmas) satr qoldi — shuning uchun matritsa rangi ${rrefRes.rank} ga teng!"`
      : invRes.invertible
        ? `"Avval determinantni tekshirdik (${fmtNum(detVal)} ≠ 0), so'ng qo'shma matritsani determinantga bo'lib teskari matritsani oldik va A · A⁻¹ = E bilan tekshirdik!"`
        : `"Determinant nolga teng chiqdi (det(A) = 0), demak satrlar o'zaro bog'liq va bu matritsaning teskarisi mavjud emas!"`;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Rang va Teskari Matritsa Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Rejim va o&apos;lchamni tanlang — har bir elementar almashtirish yoki teskari matritsa
          bosqichi to&apos;liq tushuntiriladi.
        </p>
      </div>

      {/* Rejim va o'lcham */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchMode('rank')}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              tutorMode === 'rank'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            Matritsa rangini topish
          </button>
          <button
            type="button"
            onClick={() => switchMode('inverse')}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              tutorMode === 'inverse'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            Teskari matritsani topish (A⁻¹)
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {[2, 3].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => switchSize(n)}
              className={`rounded-xl px-3.5 py-2 text-sm font-bold ${
                size === n
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {n} × {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setFractionMode((v) => !v)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-sm"
          >
            {fractionMode ? 'Aniq kasr' : "O'nli son"}
          </button>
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

      {/* Kiritish va qisqa natija */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Matritsa A" matrix={matrix} onChange={setMatrix} />

        {tutorMode === 'rank' ? (
          <div className="rounded-xl bg-emerald-600 px-5 py-3 text-white shadow-sm">
            <p className="text-xs font-bold uppercase opacity-85">Matritsa rangi</p>
            <div className="text-2xl font-extrabold">
              <MathTex math={`r(A) = ${rrefRes.rank}`} />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-slate-900">
              <MathTex math={`\\det(A) = ${fmtNum(detVal)}`} />
            </div>
            {invRes.invertible ? (
              <MatrixView
                label="$A^{-1}$"
                matrix={invRes.inverse}
                fractionMode={fractionMode}
              />
            ) : (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-bold text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
                <RichMath text="Teskari matritsa mavjud emas, chunki $\\det(A) = 0$!" />
              </div>
            )}
          </div>
        )}
      </div>

      <div key={pulse} className="space-y-5">
        <TeachingSteps steps={teachingSteps} />

        {/* Proyektorda nima deyish kerak? */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100">
          <Mic className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="text-sm sm:text-base">
            <p className="font-extrabold">Proyektorda nima deyish kerak?</p>
            <p className="mt-0.5 leading-relaxed">{projectorSpeech}</p>
          </div>
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun $A^{-1}$ ni o'nli son emas, kasr ko'rinishida yozish yaxshiroq?",
            a: "Masalan $-\\frac{1}{34}$ ni $-0.03$ deb yaxlitlasangiz, $A \\cdot A^{-1} = E$ tekshiruvida xatolik yuzaga keladi. Aniq kasr ko'rinishi hech qanday aniqlikni yo'qotmaydi.",
          },
          {
            q: "Matritsa rangi bilan determinant qanday bog'langan?",
            a: "Kvadrat $n \\times n$ matritsada agar $\\det(A) \\neq 0$ bo'lsa, hech qanday satr ortiqcha emas va rang to'liq $r(A) = n$ ga teng bo'ladi.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic3({ onSelectTopic }) {
  const topic = getTopicById(3);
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
