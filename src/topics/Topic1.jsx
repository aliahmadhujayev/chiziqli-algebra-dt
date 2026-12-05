import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import {
  addMatrices,
  fmtNum,
  multiplyMatrices,
  transposeMatrix,
} from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Matritsa nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <strong>Matritsa</strong> — bu <code>m</code> ta satr va <code>n</code> ta ustundan iborat
        to&apos;g&apos;ri to&apos;rtburchak shaklidagi sonlar jadvali. Masalan, 2 ta satr va 3 ta
        ustundan iborat matritsa <strong>2 × 3 o&apos;lchamli</strong> deyiladi. Matritsalar odatda
        katta lotin harflari (<code>A, B, C</code>) bilan, uning elementlari esa <code>aᵢⱼ</code>{' '}
        (<code>i</code>-satr, <code>j</code>-ustun) bilan belgilanadi.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixView
          label="A (2 × 3 matritsa)"
          matrix={[
            [2, -1, 5],
            [0, 4, 3],
          ]}
        />
        <MatrixView
          label="E (2 × 2 birlik matritsa)"
          matrix={[
            [1, 0],
            [0, 1],
          ]}
        />
      </div>

      <SectionTitle>Asosiy turlari va amallar</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1. Qo'shish va ayirish"
          formula="C = A ± B  ⇒  cᵢⱼ = aᵢⱼ ± bᵢⱼ"
          note="Faqat bir xil o'lchamdagi (m × n) matritsalarni qo'shish yoki ayirish mumkin."
        />
        <FormulaCard
          title="2. Songa ko'paytirish"
          formula="(k · A)ᵢⱼ = k · aᵢⱼ"
          note="Matritsaning har bir elementi k soniga alohida ko'paytiriladi."
          accent="emerald"
        />
        <FormulaCard
          title="3. Matritsalarni ko'paytirish"
          formula="A(m×n) · B(n×p) = C(m×p)"
          note="A ning ustunlar soni B ning satrlar soniga teng bo'lishi shart! cᵢⱼ = i-satr · j-ustun."
        />
        <FormulaCard
          title="4. Transponirlash (Aᵀ)"
          formula="(Aᵀ)ᵢⱼ = aⱼᵢ"
          note="Satrlar va ustunlar o'rni almashtiriladi. Masalan, 2×3 matritsa 3×2 ga aylanadi."
          accent="amber"
        />
      </div>

      <TipBox title="Eng ko'p uchraydigan xato!" variant="warning">
        Oddiy sonlardan farqli o&apos;laroq, matritsalarni ko&apos;paytirishda o&apos;rin almashtirish
        qonuni umuman olganda bajarilmaydi: <strong>A · B ≠ B · A</strong>!
      </TipBox>
    </div>
  );
}

const demoA = [
  [2, 3],
  [1, 4],
];
const demoB = [
  [5, -1],
  [0, 2],
];

const VISUAL_STEPS = [
  {
    shortTitle: 'Shartni tekshirish',
    title: '1-qadam: O‘lchamlarni tekshiramiz',
    description:
      'A (2×2) va B (2×2) matritsalar berilgan. A ning ustunlar soni (2) B ning satrlar soniga (2) teng, demak ko‘paytma C (2×2) mavjud.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="A" matrix={demoA} />
        <span className="text-2xl font-bold">×</span>
        <MatrixView label="B" matrix={demoB} />
        <span className="text-2xl font-bold">=</span>
        <MatrixView
          label="C"
          matrix={[
            ['c₁₁', 'c₁₂'],
            ['c₂₁', 'c₂₂'],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: 'c₁₁ element',
    title: '2-qadam: c₁₁ (1-satr × 1-ustun)',
    description: 'A ning 1-satrini [2, 3] B ning 1-ustuniga [5, 0] skalyar ko‘paytiramiz: 2·5 + 3·0 = 10.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="A (1-satr)" matrix={demoA} highlightRow={0} />
        <span className="text-2xl font-bold">×</span>
        <MatrixView label="B (1-ustun)" matrix={demoB} highlightCol={0} />
        <span className="text-2xl font-bold">=</span>
        <MatrixView
          label="C"
          matrix={[
            [10, '?'],
            ['?', '?'],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: 'c₁₂ element',
    title: '3-qadam: c₁₂ (1-satr × 2-ustun)',
    description: 'A ning 1-satri [2, 3] va B ning 2-ustuni [-1, 2]: 2·(-1) + 3·2 = -2 + 6 = 4.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="A (1-satr)" matrix={demoA} highlightRow={0} />
        <span className="text-2xl font-bold">×</span>
        <MatrixView label="B (2-ustun)" matrix={demoB} highlightCol={1} />
        <span className="text-2xl font-bold">=</span>
        <MatrixView
          label="C"
          matrix={[
            [10, 4],
            ['?', '?'],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: 'c₂₁ va c₂₂',
    title: '4-qadam: 2-satr elementlari (c₂₁ va c₂₂)',
    description:
      'c₂₁ = 1·5 + 4·0 = 5; c₂₂ = 1·(-1) + 4·2 = 7. Natijaviy matritsa C to‘liq hosil bo‘ldi!',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="A (2-satr)" matrix={demoA} highlightRow={1} />
        <span className="text-2xl font-bold">×</span>
        <MatrixView label="B" matrix={demoB} />
        <span className="text-2xl font-bold">=</span>
        <MatrixView label="C = A · B" matrix={multiplyMatrices(demoA, demoB)} />
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "A matritsa 3 × 4 o'lchamda, B matritsa 4 × 2 o'lchamda bo'lsa, A · B ning o'lchami qanday bo'ladi?",
    options: ['3 × 2', '4 × 4', '2 × 3', "Ko'paytirib bo'lmaydi"],
    correctIndex: 0,
    explanation:
      "(m × n) · (n × p) = (m × p) qoidasiga ko'ra, 3 × 4 va 4 × 2 ko'paytmasi 3 × 2 matritsa beradi.",
  },
  {
    question: 'Kvadrat matritsani birlik matritsa E ga ko‘paytirsak nima hosil bo‘ladi (A · E)?',
    options: ['Nol matritsa', 'E matritsa', "A ning o'zi", '2 · A'],
    correctIndex: 2,
    explanation: 'Birlik matritsa E sonlardagi 1 vazifasini bajaradi: A · E = E · A = A.',
  },
  {
    question: 'Matritsalarni transponirlash xossasi qaysi javobda to‘g‘ri ko‘rsatilgan?',
    options: ['(A · B)ᵀ = Aᵀ · Bᵀ', '(A · B)ᵀ = Bᵀ · Aᵀ', '(A + B)ᵀ = Aᵀ - Bᵀ', '(Aᵀ)ᵀ = -A'],
    correctIndex: 1,
    explanation: "Ko'paytmani transponirlashda ko'paytuvchilar o'rni almashadi: (A · B)ᵀ = Bᵀ · Aᵀ.",
  },
  {
    question: 'Qaysi holda A + B amali bajariladi?',
    options: [
      'A va B kvadrat bo‘lganda',
      "A ning ustuni B ning satriga teng bo'lganda",
      "A va B ning o'lchamlari bir xil bo'lganda",
      'Har doim bajariladi',
    ],
    correctIndex: 2,
    explanation: "Matritsalarni qo'shish va ayirish uchun ularning satr va ustun sonlari aynan teng bo'lishi kerak.",
  },
];

function AiTutor() {
  const [matA, setMatA] = useState([
    [2, 1],
    [0, 3],
  ]);
  const [matB, setMatB] = useState([
    [1, -2],
    [4, 2],
  ]);
  const [op, setOp] = useState('mul');
  const [scalar, setScalar] = useState(3);

  const A = normalizeMatrix(matA);
  const B = normalizeMatrix(matB);

  let result = A;
  let formulaDesc = '';
  let stepsLog = [];

  if (op === 'add') {
    result = addMatrices(A, B, 1);
    formulaDesc = 'C = A + B';
    stepsLog = [
      `c₁₁ = ${fmtNum(A[0][0])} + (${fmtNum(B[0][0])}) = ${fmtNum(result[0][0])}`,
      `c₁₂ = ${fmtNum(A[0][1])} + (${fmtNum(B[0][1])}) = ${fmtNum(result[0][1])}`,
      `c₂₁ = ${fmtNum(A[1][0])} + (${fmtNum(B[1][0])}) = ${fmtNum(result[1][0])}`,
      `c₂₂ = ${fmtNum(A[1][1])} + (${fmtNum(B[1][1])}) = ${fmtNum(result[1][1])}`,
    ];
  } else if (op === 'sub') {
    result = addMatrices(A, B, -1);
    formulaDesc = 'C = A - B';
    stepsLog = [
      `c₁₁ = ${fmtNum(A[0][0])} - (${fmtNum(B[0][0])}) = ${fmtNum(result[0][0])}`,
      `c₁₂ = ${fmtNum(A[0][1])} - (${fmtNum(B[0][1])}) = ${fmtNum(result[0][1])}`,
      `c₂₁ = ${fmtNum(A[1][0])} - (${fmtNum(B[1][0])}) = ${fmtNum(result[1][0])}`,
      `c₂₂ = ${fmtNum(A[1][1])} - (${fmtNum(B[1][1])}) = ${fmtNum(result[1][1])}`,
    ];
  } else if (op === 'mul') {
    result = multiplyMatrices(A, B);
    formulaDesc = 'C = A · B';
    stepsLog = [
      `c₁₁ = ${fmtNum(A[0][0])}·${fmtNum(B[0][0])} + ${fmtNum(A[0][1])}·${fmtNum(B[1][0])} = ${fmtNum(result[0][0])}`,
      `c₁₂ = ${fmtNum(A[0][0])}·${fmtNum(B[0][1])} + ${fmtNum(A[0][1])}·${fmtNum(B[1][1])} = ${fmtNum(result[0][1])}`,
      `c₂₁ = ${fmtNum(A[1][0])}·${fmtNum(B[0][0])} + ${fmtNum(A[1][1])}·${fmtNum(B[1][0])} = ${fmtNum(result[1][0])}`,
      `c₂₂ = ${fmtNum(A[1][0])}·${fmtNum(B[0][1])} + ${fmtNum(A[1][1])}·${fmtNum(B[1][1])} = ${fmtNum(result[1][1])}`,
    ];
  } else if (op === 'scalar') {
    const k = Number(scalar) || 0;
    result = A.map((row) => row.map((v) => v * k));
    formulaDesc = `C = ${fmtNum(k)} · A`;
    stepsLog = [
      `Har bir element ${fmtNum(k)} ga ko'paytirildi.`,
      `1-satr: [${fmtNum(result[0][0])}, ${fmtNum(result[0][1])}], 2-satr: [${fmtNum(result[1][0])}, ${fmtNum(result[1][1])}]`,
    ];
  } else {
    result = transposeMatrix(A);
    formulaDesc = 'C = Aᵀ';
    stepsLog = [
      'A ning 1-satri C ning 1-ustuniga aylandi.',
      'A ning 2-satri C ning 2-ustuniga aylandi.',
    ];
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2×2 Matritsa Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Matritsa elementlarini kiriting va amalni tanlang — AI Ustoz har bir element qanday
          topilganini tushuntirib beradi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'mul', label: 'A · B' },
          { id: 'add', label: 'A + B' },
          { id: 'sub', label: 'A - B' },
          { id: 'scalar', label: 'k · A' },
          { id: 'transpose', label: 'Aᵀ' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOp(item.id)}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              op === item.id
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}

        {op === 'scalar' && (
          <label className="ml-2 flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
            <span>k =</span>
            <input
              type="number"
              value={scalar}
              onChange={(e) => setScalar(e.target.value)}
              className="w-20 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-800"
            />
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Matritsa A" matrix={matA} onChange={setMatA} />
        {(op === 'mul' || op === 'add' || op === 'sub') && (
          <MatrixInput label="Matritsa B" matrix={matB} onChange={setMatB} />
        )}
        <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">=</div>
        <MatrixView label={formulaDesc} matrix={result} />
      </div>

      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/70 dark:bg-indigo-950/40">
        <p className="mb-2 text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
          AI Ustoz izohi ({formulaDesc}):
        </p>
        <ul className="space-y-1.5 font-mono text-sm text-indigo-900 dark:text-indigo-200">
          {stepsLog.map((line, i) => (
            <li key={i}>• {line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Topic1({ onSelectTopic }) {
  const topic = getTopicById(1);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="2×2 Matritsalarni ko'paytirish" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
