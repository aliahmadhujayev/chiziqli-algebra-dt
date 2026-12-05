import { useState } from 'react';
import { Shuffle, Eraser, Sparkles, ChevronRight, RotateCcw, Mic, CheckCircle2 } from 'lucide-react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { det3, fmtNum, matrixToLatex, rrefWithSteps, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Bir jinsli sistema nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="O'ng tomonidagi barcha ozod hadlari nolga teng bo'lgan sistema bir jinsli chiziqli tenglamalar sistemasi deyiladi: $A \cdot X = 0$." />
      </p>

      <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-100 sm:p-5">
        <p className="text-sm font-extrabold sm:text-base">Muhim fakt:</p>
        <p className="mt-1 text-sm leading-relaxed sm:text-base">
          <RichMath text="Bir jinsli sistema HECH QACHON yechimsiz bo'lmaydi — kamida $(0, 0, \dots, 0)$ &ldquo;trivial&rdquo; (nol) yechim doimo mavjud! Chunki hamma noma'lumga $0$ qo'ysak, $0 = 0$ chiqaveradi." />
        </p>
      </div>

      <SectionTitle>Qachon faqat nol yechim, qachon cheksiz ko&apos;p yechim chiqadi?</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1) Faqat nol (trivial) yechim"
          tex="\Delta \neq 0 \quad (\text{yoki } r(A) = n) \implies X = (0, 0, 0)^T"
          note="Kvadrat sistemada determinant nolga teng bo'lmasa (yoki rang noma'lumlar soniga teng bo'lsa), faqat bitta nol yechim bor."
        />
        <FormulaCard
          title="2) Cheksiz ko'p (nolmas) yechimlar"
          tex="\Delta = 0 \quad (\text{yoki } r(A) < n) \implies \text{FYS mavjud!}"
          note="Agar rang noma'lumlar sonidan kichik bo'lsa ($r < n$), ozod noma'lumlar paydo bo'ladi va cheksiz ko'p yechim chiqadi."
          accent="emerald"
        />
      </div>

      <SectionTitle>Fundamental yechimlar sistemasi (FYS) nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        FYS — bu barcha cheksiz yechimlarni yasab beradigan <strong>&ldquo;asosiy g&apos;ishtchalar&rdquo;</strong>{' '}
        (bazis vektorlar) to&apos;plami:
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/70 dark:bg-indigo-950/40">
          <p className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">
            Asosiy (bazis) noma&apos;lumlar
          </p>
          <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
            Soni = <MathTex math="r" /> (matritsa rangi)
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
          <p className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">
            Ozod noma&apos;lumlar
          </p>
          <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
            Soni = <MathTex math="n - r" /> (FYS vektorlari soni)
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/40">
          <p className="text-xs font-bold uppercase text-amber-700 dark:text-amber-300">
            Umumiy yechim
          </p>
          <div className="mt-1 text-base font-extrabold">
            <MathTex math="X = C_1 E_1 + C_2 E_2 + \dots" />
          </div>
        </div>
      </div>

      <TipBox title="Bir jinsli bo'lmagan sistema bilan bog'liqligi">
        <RichMath text="Bir jinsli bo'lmagan sistemaning ixtiyoriy xususiy yechimiga mos bir jinsli sistemaning umumiy yechimini qo'shsak, yana to'liq yechim hosil bo'ladi: $X_{\text{umumiy}} = X_{\text{xususiy}} + X_{\text{birjinsli}}$." />
      </TipBox>
    </div>
  );
}

// 3 tenglama, 4 noma'lumli misol (r = 2, n = 4)
// x1 + 2x3 - x4 = 0
// x1 + x2 + 3x3 + x4 = 0
// 2x1 + x2 + 5x3 = 0
const DEMO_3X4 = [
  [1, 0, 2, -1],
  [1, 1, 3, 1],
  [2, 1, 5, 0],
];

const DEMO_RREF = [
  [1, 0, 2, -1],
  [0, 1, 1, 2],
  [0, 0, 0, 0],
];

const DEMO_E1 = [-2, -1, 1, 0];
const DEMO_E2 = [1, -2, 0, 1];

function VisualSteps() {
  const [stepIdx, setStepIdx] = useState(0);
  const [c1, setC1] = useState(2);
  const [c2, setC2] = useState(-1);

  const stepsMeta = [
    {
      title: '1-qadam: Matritsani zinapoyaga keltiramiz va rangni topamiz ($r = 2$)',
      desc: '$R_2 \\to R_2 - R_1$, $R_3 \\to R_3 - 2R_1$ va $R_3 \\to R_3 - R_2$ amallaridan keyin 3-satr nolga aylandi — $2$ ta nolmas satr qoldi ($r = 2, \\; n = 4$).',
    },
    {
      title: '2-qadam: Asosiy (ko‘k) va ozod (yashil) noma’lumlarni ajratamiz',
      desc: 'Zinapoya boshidagi $x_1, x_2$ — asosiy ($r = 2$ ta); o‘ngda qolgan $x_3, x_4$ — ozod ($n - r = 2$ ta). Asosiylarni ozodlar orqali yozamiz!',
    },
    {
      title: '3-qadam: Birlik matritsa $[1, 0; \\; 0, 1]$ berib $E_1$ va $E_2$ ni topamiz',
      desc: 'Ozod noma’lumlarga avval $(x_3=1, x_4=0)$ berib $E_1$ ni, keyin $(x_3=0, x_4=1)$ berib $E_2$ ni topamiz (shunda ular aniq chiziqli mustaqil bo‘ladi!).',
    },
    {
      title: '4-qadam: Umumiy yechim $X = C_1 E_1 + C_2 E_2$ va jonli tekshiruv',
      desc: '$C_1$ va $C_2$ slayderlarini suring — har qanday qiymatda hosil bo‘lgan vektor barcha $3$ ta tenglamani $0$ ga aylantiradi!',
    },
  ];

  const current = stepsMeta[stepIdx];

  const liveX = [
    c1 * DEMO_E1[0] + c2 * DEMO_E2[0],
    c1 * DEMO_E1[1] + c2 * DEMO_E2[1],
    c1 * DEMO_E1[2] + c2 * DEMO_E2[2],
    c1 * DEMO_E1[3] + c2 * DEMO_E2[3],
  ];

  const eqChecks = DEMO_3X4.map((row) =>
    row.reduce((sum, coef, idx) => sum + coef * liveX[idx], 0),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            <RichMath text="FYS qurish: $3 \\times 4$ misol ($r = 2, \\; n = 4$)" />
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {stepIdx + 1}-qadam / {stepsMeta.length}: <RichMath text={current.title} />
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            disabled={stepIdx === 0}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Boshidan</span>
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((i) => Math.min(stepsMeta.length - 1, i + 1))}
            disabled={stepIdx === stepsMeta.length - 1}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            <span>Keyingi qadam</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Qadam pillari */}
      <div className="flex flex-wrap gap-2">
        {['1. Zinapoya (r=2)', '2. Asosiy va ozod', '3. E₁ va E₂ (FYS)', '4. Jonli C₁, C₂'].map(
          (lbl, idx) => (
            <button
              key={lbl}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold sm:text-sm ${
                stepIdx === idx
                  ? 'bg-indigo-600 text-white'
                  : idx < stepIdx
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {lbl}
            </button>
          ),
        )}
      </div>

      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 sm:text-base">
        <RichMath text={current.desc} />
      </p>

      {/* Step 0: Zinapoyaga keltirish */}
      {stepIdx === 0 && (
        <div className="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
          <MatrixView label="Boshlang'ich $A$" matrix={DEMO_3X4} />
          <MathTex math="\xrightarrow{\text{satr amallari}}" className="text-lg font-bold text-indigo-600" />
          <MatrixView label="Zinapoya ($r = 2$)" matrix={DEMO_RREF} highlightRow={2} />
        </div>
      )}

      {/* Step 1: Asosiy (ko'k) va ozod (yashil) ajratish */}
      {stepIdx === 1 && (
        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40 md:grid-cols-2">
          <div className="rounded-xl border-2 border-indigo-400 bg-indigo-50 p-4 dark:border-indigo-700 dark:bg-indigo-950/50">
            <p className="text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">
              <RichMath text="Chapda: Asosiy (bazis) noma'lumlar ($r = 2$)" />
            </p>
            <div className="mt-3 space-y-2">
              <MathTex math="x_1 = -2x_3 + x_4" block />
              <MathTex math="x_2 = -x_3 - 2x_4" block />
            </div>
          </div>

          <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 dark:border-emerald-700 dark:bg-emerald-950/50">
            <p className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
              <RichMath text="O'ngda: Ozod noma'lumlar ($n - r = 2$)" />
            </p>
            <div className="mt-3 space-y-2 text-center">
              <MathTex math="x_3 \in \mathbb{R}, \qquad x_4 \in \mathbb{R}" block />
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Ularga o&apos;zimiz istagan sonlarni bera olamiz!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: E1 va E2 birlik matritsa bilan */}
      {stepIdx === 2 && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <MatrixView
              label="Ozodlar uchun birlik"
              matrix={[
                [1, 0],
                [0, 1],
              ]}
            />
            <span className="max-w-md text-sm text-slate-700 dark:text-slate-300">
              Nima uchun <MathTex math="(1, 0)" /> va <MathTex math="(0, 1)" /> olamiz? Birlik
              matritsa determinanti <MathTex math="1 \neq 0" /> bo&apos;lgani uchun{' '}
              <MathTex math="E_1" /> va <MathTex math="E_2" /> albatta chiziqli mustaqil chiqadi!
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-indigo-200 bg-white p-4 text-center dark:border-indigo-800 dark:bg-slate-900">
              <p className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                <RichMath text="1) $x_3 = 1, \\; x_4 = 0$ qo'yamiz:" />
              </p>
              <MathTex math="E_1 = \begin{pmatrix} -2 \\ -1 \\ 1 \\ 0 \end{pmatrix}" block />
            </div>

            <div className="rounded-xl border border-emerald-200 bg-white p-4 text-center dark:border-emerald-800 dark:bg-slate-900">
              <p className="text-xs font-extrabold uppercase text-emerald-600 dark:text-emerald-400">
                <RichMath text="2) $x_3 = 0, \\; x_4 = 1$ qo'yamiz:" />
              </p>
              <MathTex math="E_2 = \begin{pmatrix} 1 \\ -2 \\ 0 \\ 1 \end{pmatrix}" block />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Jonli C1, C2 slayderlari */}
      {stepIdx === 3 && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
          <FormulaCard
            title="Umumiy yechim formulasi"
            tex="X = C_1 \begin{pmatrix} -2 \\ -1 \\ 1 \\ 0 \end{pmatrix} + C_2 \begin{pmatrix} 1 \\ -2 \\ 0 \\ 1 \end{pmatrix}"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="rounded-xl border border-slate-200 bg-white p-3 text-sm font-bold dark:border-slate-700 dark:bg-slate-900">
              <MathTex math={`C_1 = ${c1}`} />
              <input
                type="range"
                min="-4"
                max="4"
                step="1"
                value={c1}
                onChange={(e) => setC1(Number(e.target.value))}
                className="mt-2 w-full accent-indigo-600"
              />
            </label>
            <label className="rounded-xl border border-slate-200 bg-white p-3 text-sm font-bold dark:border-slate-700 dark:bg-slate-900">
              <MathTex math={`C_2 = ${c2}`} />
              <input
                type="range"
                min="-4"
                max="4"
                step="1"
                value={c2}
                onChange={(e) => setC2(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-600"
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col items-center justify-center rounded-xl border border-indigo-200 bg-white p-4 dark:border-indigo-800 dark:bg-slate-900">
              <span className="mb-1 text-xs font-bold uppercase text-slate-500">
                Hosil bo&apos;lgan aniq yechim:
              </span>
              <MathTex
                math={`X = (${liveX.join(', ')})^T`}
                block
              />
            </div>

            <div className="space-y-1.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                <span>Tekshiruv (barcha tenglamalar = 0):</span>
              </p>
              {eqChecks.map((val, idx) => (
                <p key={idx} className="font-mono text-xs sm:text-sm">
                  {idx + 1}-tenglama natijasi = {val} ✓
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const QUIZ_QUESTIONS = [
  {
    question: 'Bir jinsli sistemaning o‘ng tomonidagi ozod hadlar nimaga teng?',
    options: ['Hammasi $1$ ga', 'Hammasi $0$ ga', 'Ixtiyoriy sonlarga', 'Manfiy sonlarga'],
    correctIndex: 1,
    explanation: 'Bir jinsli sistema $A \\cdot X = 0$ ko‘rinishida bo‘lib, o‘ng tomoni faqat $0$ lardan iborat.',
  },
  {
    question: '$3 \\times 3$ bir jinsli sistemaning determinanti $\\Delta = 5$ chiqdi. U nechta yechimga ega?',
    options: [
      'Cheksiz ko‘p yechimga',
      'Faqat bitta trivial $(0, 0, 0)$ yechimga',
      'Yechimi yo‘q',
      '$5$ ta yechimga',
    ],
    correctIndex: 1,
    explanation: '$\\Delta = 5 \\neq 0$ bo‘lgani uchun Kramer qoidasiga ko‘ra barcha $\\Delta_i = 0$ va yagona yechim $(0, 0, 0)$ chiqadi.',
  },
  {
    question: '$5$ ta noma’lumli bir jinsli sistemaning rangi $r = 3$ bo‘lsa, fundamental yechimlar sistemasida (FYS) nechta vektor bo‘ladi?',
    options: ['$3$ ta', '$5$ ta', '$2$ ta', '$8$ ta'],
    correctIndex: 2,
    explanation: 'FYS vektorlari soni ozod noma’lumlar soniga teng: $n - r = 5 - 3 = 2$ ta.',
  },
  {
    question: 'Bir jinsli sistema &ldquo;yechimi yo‘q&rdquo; (birgalikda emas) bo‘lishi mumkinmi?',
    options: [
      'Ha, $\\Delta = 0$ bo‘lganda',
      'Yo‘q, hech qachon ($X = 0$ doim yechim!)',
      'Ha, $r(A) = 1$ bo‘lganda',
      'Faqat $4 \\times 4$ da',
    ],
    correctIndex: 1,
    explanation: 'Trivial nol yechim $X = (0, \\dots, 0)^T$ har qanday bir jinsli sistemani doim qanoatlantiradi.',
  },
  {
    question: 'Agar $E_1$ va $E_2$ fundamental yechimlar bo‘lsa, $3 E_1 - 2 E_2$ ham shu sistemaning yechimi bo‘ladimi?',
    options: [
      'Ha, chiziqli kombinatsiya ham doim yechim',
      'Yo‘q, faqat $E_1 + E_2$ yechim bo‘ladi',
      'Faqat $E_1 = 0$ bo‘lsa',
      'Bilish mumkin emas',
    ],
    correctIndex: 0,
    explanation: 'Chiziqlilik xossasiga ko‘ra: $A(3E_1 - 2E_2) = 3(AE_1) - 2(AE_2) = 3\\cdot 0 - 2\\cdot 0 = 0$.',
  },
];

function computeNullspace(rref, cols) {
  const pivotCols = [];
  rref.forEach((row) => {
    const p = row.findIndex((v) => Math.abs(v) > 1e-8);
    if (p !== -1) pivotCols.push(p);
  });
  const freeCols = [];
  for (let c = 0; c < cols; c += 1) {
    if (!pivotCols.includes(c)) freeCols.push(c);
  }
  const basis = freeCols.map((freeCol) => {
    const vec = Array(cols).fill(0);
    vec[freeCol] = 1;
    pivotCols.forEach((pCol, rowIdx) => {
      vec[pCol] = -rref[rowIdx][freeCol];
    });
    return vec;
  });
  return { pivotCols, freeCols, basis };
}

function makeHomogeneousPreset(cols, nonTrivial = true) {
  if (cols === 3) {
    return nonTrivial
      ? [
          [1, 2, -1],
          [2, 4, -2],
          [1, 2, -1],
        ]
      : [
          [2, 1, -1],
          [1, -1, 2],
          [3, 2, 1],
        ];
  }
  return DEMO_3X4;
}

function AiTutor() {
  const [cols, setCols] = useState(4); // 3 (3x3) | 4 (3x4)
  const [matrix, setMatrix] = useState(() => makeHomogeneousPreset(4, true));
  const [cParams, setCParams] = useState([1, 2, -1]);
  const [pulse, setPulse] = useState(0);

  const switchCols = (nCols) => {
    setCols(nCols);
    setMatrix(makeHomogeneousPreset(nCols, true));
    setPulse((p) => p + 1);
  };

  const handleRandomNonTrivial = () => {
    const next = Array.from({ length: 3 }, () =>
      Array.from({ length: cols }, () => Math.floor(Math.random() * 7) - 3),
    );
    // 3-satrni 1- va 2-satr yig'indisi qilib bog'laymiz, shunda albatta FYS chiqadi
    next[2] = next[0].map((v, idx) => v + next[1][idx]);
    setMatrix(next);
    setPulse((p) => p + 1);
  };

  const handleRandomTrivial = () => {
    setCols(3);
    let randA;
    for (let t = 0; t < 20; t += 1) {
      randA = Array.from({ length: 3 }, () =>
        Array.from({ length: 3 }, () => Math.floor(Math.random() * 7) - 3),
      );
      if (Math.abs(det3(randA)) >= 1) break;
    }
    if (Math.abs(det3(randA)) < 1) randA = makeHomogeneousPreset(3, false);
    setMatrix(randA);
    setPulse((p) => p + 1);
  };

  const handleClear = () => {
    setMatrix(Array.from({ length: 3 }, () => Array(cols).fill(0)));
    setPulse((p) => p + 1);
  };

  const updateCell = (r, c, raw) => {
    const val = raw === '' || raw === '-' ? raw : Number(raw);
    setMatrix((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) => (ri === r && ci === c ? (Number.isNaN(val) ? 0 : val) : cell)),
      ),
    );
  };

  const A = matrix.map((row) => row.map((v) => Number(v) || 0));
  const { rref, rank, steps: rrefSteps } = rrefWithSteps(A);
  const { pivotCols, freeCols, basis } = computeNullspace(rref, cols);
  const freeCount = cols - rank;

  const eqTexLines = pivotCols.map((pCol, rIdx) => {
    const terms = freeCols
      .map((fCol) => {
        const coeff = -rref[rIdx][fCol];
        if (Math.abs(coeff) < 1e-8) return null;
        return `\\left(${toLatexFrac(coeff)}\\right)x_${fCol + 1}`;
      })
      .filter(Boolean);
    return `x_${pCol + 1} = ${terms.length > 0 ? terms.join(' + ') : '0'}`;
  });

  const concreteX =
    basis.length > 0
      ? Array.from({ length: cols }, (_, idx) =>
          basis.reduce((sum, vec, bIdx) => sum + (Number(cParams[bIdx]) || 0) * vec[idx], 0),
        )
      : Array(cols).fill(0);

  const checkRow1 = A[0].reduce((sum, coef, idx) => sum + coef * concreteX[idx], 0);

  const teachingSteps = [
    {
      title: '1-qadam: Matritsani Gauss (RREF) usulida zinapoyaga keltiramiz',
      content: (
        <div className="space-y-3">
          {rrefSteps.map((s, idx) => (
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
              <MatrixView matrix={s.matrix} fractionMode />
            </div>
          ))}
        </div>
      ),
    },
    {
      title: `2-qadam: Rang $r(A) = ${rank}$ va ozod noma'lumlar soni $n - r = ${freeCount}$`,
      explanation:
        freeCount === 0
          ? `Ozod noma'lumlar yo'q ($${cols} - ${rank} = 0$). Faqat trivial yechim mavjud!`
          : `Asosiy noma'lumlar: ${pivotCols.map((c) => `$x_${c + 1}$`).join(', ')}. Ozod noma'lumlar: ${freeCols.map((c) => `$x_${c + 1}$`).join(', ')}.`,
      texLines:
        freeCount === 0
          ? ['x_1 = 0, \\quad x_2 = 0, \\quad x_3 = 0']
          : eqTexLines,
    },
  ];

  if (basis.length > 0) {
    teachingSteps.push({
      title: '3-qadam: Fundamental yechimlar sistemasi ($E_1, \\dots$) va umumiy yechim',
      texLines: [
        basis
          .map((vec, i) => `E_${i + 1} = ${matrixToLatex(vec.map((v) => [v]), { fractionMode: true })}`)
          .join(', \\qquad '),
        `X = ${basis.map((_, i) => `C_${i + 1} E_${i + 1}`).join(' + ')}`,
      ],
    });
  }

  const projectorSpeech =
    freeCount === 0
      ? `"Matritsa rangi noma'lumlar soniga teng chiqdi (r = ${rank} = ${cols}), ozod noma'lum qolmadi — demak faqat (0, 0, 0) trivial yechim mavjud!"`
      : `"Matritsa rangi ${rank}, noma'lumlar ${cols} ta — shuning uchun ${freeCount} ta ozod noma'lum qoldi va FYS ${freeCount} ta asosiy g'isht vektordan iborat!"`;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Bir Jinsli Sistema va FYS Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          O&apos;lchamni tanlang va koeffitsiyentlarni kiriting — Gauss qadamlari, rang va FYS
          vektorlari to&apos;liq tushuntiriladi.
        </p>
      </div>

      {/* O'lcham tanlash */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => switchCols(3)}
          className={`rounded-xl px-4 py-2 text-sm font-bold ${
            cols === 3
              ? 'bg-indigo-600 text-white'
              : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          3 × 3 (3 tenglama, 3 noma&apos;lum)
        </button>
        <button
          type="button"
          onClick={() => switchCols(4)}
          className={`rounded-xl px-4 py-2 text-sm font-bold ${
            cols === 4
              ? 'bg-indigo-600 text-white'
              : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          3 × 4 (3 tenglama, 4 noma&apos;lum)
        </button>
      </div>

      {/* Tezkor tugmalar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRandomNonTrivial}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>🎲 Tasodifiy nolmas yechimli misol</span>
        </button>
        <button
          type="button"
          onClick={handleRandomTrivial}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>🎲 Trivial yechimli misol (3×3)</span>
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
          <span>✨ Yech va tushuntir!</span>
        </button>
      </div>

      {/* Tenglamalar kiritish (= 0 avtomatik) */}
      <div className="space-y-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        {matrix.map((row, rIdx) => (
          <div key={rIdx} className="flex flex-wrap items-center gap-2 text-sm font-bold sm:text-base">
            <span className="w-24 text-xs uppercase text-slate-500">{rIdx + 1}-tenglama:</span>
            {row.map((val, cIdx) => (
              <div key={cIdx} className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={val}
                  onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}
                  className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900 sm:w-16"
                />
                <MathTex math={cIdx < cols - 1 ? `x_${cIdx + 1} +` : `x_${cIdx + 1} = 0`} />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div key={pulse} className="space-y-5">
        <TeachingSteps steps={teachingSteps} />

        {/* Konkret yechim slayderlari */}
        {basis.length > 0 && (
          <div className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800/70 dark:bg-indigo-950/40">
            <h4 className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100 sm:text-base">
              Ixtiyoriy <MathTex math="C_i" /> qiymat berib konkret yechimni tekshiring:
            </h4>

            <div className="grid gap-3 sm:grid-cols-3">
              {basis.map((_, i) => (
                <label
                  key={i}
                  className="rounded-xl border border-indigo-200 bg-white p-3 text-sm font-bold dark:border-slate-700 dark:bg-slate-900"
                >
                  <MathTex math={`C_${i + 1} = ${cParams[i] ?? 1}`} />
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="1"
                    value={cParams[i] ?? 1}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setCParams((prev) => {
                        const copy = [...prev];
                        copy[i] = val;
                        return copy;
                      });
                    }}
                    className="mt-2 w-full accent-indigo-600"
                  />
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-4 dark:bg-slate-900">
              <MathTex
                math={`X = (${concreteX.map((v) => toLatexFrac(v)).join(',\\; ')})^T`}
              />
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>1-tenglama tekshiruvi = {fmtNum(checkRow1)} ✓</span>
              </span>
            </div>
          </div>
        )}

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
            q: "Nima uchun erkin noma'lumlarga aynan $1$ va $0$ qiymatlar beramiz?",
            a: "Bu eng oddiy chiziqli mustaqil tanlovdir (birlik matritsa). Istalgan chiziqli mustaqil sonlar bersa ham bo'ladi, lekin $1$ va $0$ hisoblashni juda osonlashtiradi.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic5({ onSelectTopic }) {
  const topic = getTopicById(5);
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
