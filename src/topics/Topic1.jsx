import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import {
  addMatrices,
  fmtNum,
  matrixToLatex,
  multiplyMatrices,
  transposeMatrix,
} from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Matritsa nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Matritsa — bu $m$ ta satr va $n$ ta ustundan iborat to'g'ri to'rtburchak shaklidagi sonlar jadvali. Masalan, $2$ ta satr va $3$ ta ustundan iborat matritsa $2 \\times 3$ o'lchamli deyiladi. Matritsalar katta lotin harflari ($A, B, C$), elementlari esa $a_{ij}$ ($i$-satr, $j$-ustun) bilan belgilanadi." />
      </p>

      <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixView
          label="$A$ ($2 \\times 3$ matritsa)"
          matrix={[
            [2, -1, 5],
            [0, 4, 3],
          ]}
        />
        <MatrixView
          label="$E$ ($2 \\times 2$ birlik matritsa)"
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
          tex="C = A \pm B \implies c_{ij} = a_{ij} \pm b_{ij}"
          note="Faqat bir xil o'lchamdagi ($m \times n$) matritsalarni qo'shish yoki ayirish mumkin."
        />
        <FormulaCard
          title="2. Songa ko'paytirish"
          tex="(k \cdot A)_{ij} = k \cdot a_{ij}"
          note="Matritsaning har bir elementi $k$ soniga alohida ko'paytiriladi."
          accent="emerald"
        />
        <FormulaCard
          title="3. Matritsalarni ko'paytirish"
          tex="A_{m \times n} \cdot B_{n \times p} = C_{m \times p}, \quad c_{ij} = \sum_{k=1}^{n} a_{ik}b_{kj}"
          note="$A$ ning ustunlar soni $B$ ning satrlar soniga teng bo'lishi shart!"
        />
        <FormulaCard
          title="4. Transponirlash"
          tex="(A^T)_{ij} = a_{ji}"
          note="Satrlar va ustunlar o'rni almashtiriladi. Masalan, $2 \times 3$ matritsa $3 \times 2$ ga aylanadi."
          accent="amber"
        />
      </div>

      <TipBox title="Eng ko'p uchraydigan xato!" variant="warning">
        <RichMath text="Oddiy sonlardan farqli o'laroq, matritsalarni ko'paytirishda o'rin almashtirish qonuni umuman olganda bajarilmaydi: $A \cdot B \neq B \cdot A$!" />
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
      '$A$ ($2\\times 2$) va $B$ ($2\\times 2$) matritsalar berilgan. $A$ ning ustunlar soni ($2$) $B$ ning satrlar soniga ($2$) teng, demak ko‘paytma $C = A \\cdot B$ mavjud.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="$A$" matrix={demoA} />
        <MathTex math="\times" />
        <MatrixView label="$B$" matrix={demoB} />
        <MathTex math="=" />
        <MatrixView
          label="$C$"
          matrix={[
            ['$c_{11}$', '$c_{12}$'],
            ['$c_{21}$', '$c_{22}$'],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: '$c_{11}$ element',
    title: '2-qadam: $c_{11}$ (1-satr $\\times$ 1-ustun)',
    description:
      '$A$ ning 1-satrini $[2, 3]$ $B$ ning 1-ustuniga $[5, 0]^T$ skalyar ko‘paytiramiz: $2\\cdot 5 + 3\\cdot 0 = 10$.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="$A$ (1-satr)" matrix={demoA} highlightRow={0} />
        <MathTex math="\times" />
        <MatrixView label="$B$ (1-ustun)" matrix={demoB} highlightCol={0} />
        <MathTex math="=" />
        <MatrixView
          label="$C$"
          matrix={[
            [10, '$?$'],
            ['$?$', '$?$'],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: '$c_{12}$ element',
    title: '3-qadam: $c_{12}$ (1-satr $\\times$ 2-ustun)',
    description:
      '$A$ ning 1-satri $[2, 3]$ va $B$ ning 2-ustuni $[-1, 2]^T$: $2\\cdot(-1) + 3\\cdot 2 = -2 + 6 = 4$.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="$A$ (1-satr)" matrix={demoA} highlightRow={0} />
        <MathTex math="\times" />
        <MatrixView label="$B$ (2-ustun)" matrix={demoB} highlightCol={1} />
        <MathTex math="=" />
        <MatrixView
          label="$C$"
          matrix={[
            [10, 4],
            ['$?$', '$?$'],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: '$c_{21}$ va $c_{22}$',
    title: '4-qadam: 2-satr elementlari ($c_{21}$ va $c_{22}$)',
    description:
      '$c_{21} = 1\\cdot 5 + 4\\cdot 0 = 5$; $c_{22} = 1\\cdot(-1) + 4\\cdot 2 = 7$. Natijaviy matritsa $C$ to‘liq hosil bo‘ldi!',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView label="$A$ (2-satr)" matrix={demoA} highlightRow={1} />
        <MathTex math="\times" />
        <MatrixView label="$B$" matrix={demoB} />
        <MathTex math="=" />
        <MatrixView label="$C = A \cdot B$" matrix={multiplyMatrices(demoA, demoB)} />
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "$A$ matritsa $3 \\times 4$ o'lchamda, $B$ matritsa $4 \\times 2$ o'lchamda bo'lsa, $A \\cdot B$ ning o'lchami qanday bo'ladi?",
    options: ['$3 \\times 2$', '$4 \\times 4$', '$2 \\times 3$', "Ko'paytirib bo'lmaydi"],
    correctIndex: 0,
    explanation:
      "$(m \\times n) \\cdot (n \\times p) = (m \\times p)$ qoidasiga ko'ra, $3 \\times 4$ va $4 \\times 2$ ko'paytmasi $3 \\times 2$ matritsa beradi.",
  },
  {
    question: 'Kvadrat matritsani birlik matritsa $E$ ga ko‘paytirsak nima hosil bo‘ladi ($A \\cdot E$)?',
    options: ['Nol matritsa $O$', 'Birlik matritsa $E$', "$A$ ning o'zi", '$2A$'],
    correctIndex: 2,
    explanation: 'Birlik matritsa $E$ sonlardagi $1$ vazifasini bajaradi: $A \\cdot E = E \\cdot A = A$.',
  },
  {
    question: 'Matritsalarni transponirlash xossasi qaysi javobda to‘g‘ri ko‘rsatilgan?',
    options: [
      '$(A \\cdot B)^T = A^T \\cdot B^T$',
      '$(A \\cdot B)^T = B^T \\cdot A^T$',
      '$(A + B)^T = A^T - B^T$',
      '$(A^T)^T = -A$',
    ],
    correctIndex: 1,
    explanation: "Ko'paytmani transponirlashda ko'paytuvchilar o'rni almashadi: $(A \\cdot B)^T = B^T \\cdot A^T$.",
  },
  {
    question: 'Qaysi holda $A + B$ amali bajariladi?',
    options: [
      '$A$ va $B$ kvadrat bo‘lganda',
      "$A$ ning ustuni $B$ ning satriga teng bo'lganda",
      "$A$ va $B$ ning o'lchamlari bir xil bo'lganda",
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
  let formulaTex = 'C';
  let steps = [];

  if (op === 'add' || op === 'sub') {
    const sign = op === 'add' ? 1 : -1;
    const sym = op === 'add' ? '+' : '-';
    result = addMatrices(A, B, sign);
    formulaTex = `C = A ${sym} B`;
    steps = [
      {
        title: "O'lchamlarni tekshiramiz",
        explanation: `$A$ ham, $B$ ham $2\\times 2$ o'lchamli. Mos o'rinlarda turgan elementlarni ${op === 'add' ? "qo'shamiz" : 'ayiramiz'}:`,
        tex: `${matrixToLatex(A)} ${sym} ${matrixToLatex(B)} = ${matrixToLatex(result)}`,
      },
      {
        title: '1-satr elementlari ($c_{11}$ va $c_{12}$)',
        texLines: [
          `c_{11} = ${fmtNum(A[0][0])} ${sym} (${fmtNum(B[0][0])}) = ${fmtNum(result[0][0])}`,
          `c_{12} = ${fmtNum(A[0][1])} ${sym} (${fmtNum(B[0][1])}) = ${fmtNum(result[0][1])}`,
        ],
      },
      {
        title: '2-satr elementlari ($c_{21}$ va $c_{22}$)',
        texLines: [
          `c_{21} = ${fmtNum(A[1][0])} ${sym} (${fmtNum(B[1][0])}) = ${fmtNum(result[1][0])}`,
          `c_{22} = ${fmtNum(A[1][1])} ${sym} (${fmtNum(B[1][1])}) = ${fmtNum(result[1][1])}`,
        ],
      },
    ];
  } else if (op === 'mul') {
    result = multiplyMatrices(A, B);
    const reverseProd = multiplyMatrices(B, A);
    formulaTex = 'C = A \\cdot B';
    steps = [
      {
        title: 'Ko‘paytirish qoidasi: "Satr $\\times$ Ustun"',
        explanation:
          "Har bir $c_{ij}$ elementni topish uchun $A$ ning $i$-satrini $B$ ning $j$-ustuniga moslab ko'paytirib qo'shamiz:",
        tex: `${matrixToLatex(A)} \\cdot ${matrixToLatex(B)} = ${matrixToLatex(result)}`,
      },
      {
        title: '1-satr natijalari ($c_{11}$ va $c_{12}$)',
        texLines: [
          `c_{11} = (${fmtNum(A[0][0])})\\cdot(${fmtNum(B[0][0])}) + (${fmtNum(A[0][1])})\\cdot(${fmtNum(B[1][0])}) = ${fmtNum(result[0][0])}`,
          `c_{12} = (${fmtNum(A[0][0])})\\cdot(${fmtNum(B[0][1])}) + (${fmtNum(A[0][1])})\\cdot(${fmtNum(B[1][1])}) = ${fmtNum(result[0][1])}`,
        ],
      },
      {
        title: '2-satr natijalari ($c_{21}$ va $c_{22}$)',
        texLines: [
          `c_{21} = (${fmtNum(A[1][0])})\\cdot(${fmtNum(B[0][0])}) + (${fmtNum(A[1][1])})\\cdot(${fmtNum(B[1][0])}) = ${fmtNum(result[1][0])}`,
          `c_{22} = (${fmtNum(A[1][0])})\\cdot(${fmtNum(B[0][1])}) + (${fmtNum(A[1][1])})\\cdot(${fmtNum(B[1][1])}) = ${fmtNum(result[1][1])}`,
        ],
      },
      {
        isCheck: true,
        title: 'Taqqoslash: $A \\cdot B$ va $B \\cdot A$ bir xilmi?',
        explanation: "Matritsalarni o'rnini almashtirib ko'paytirib ko'ramiz:",
        tex: `A\\cdot B = ${matrixToLatex(result)}, \\qquad B\\cdot A = ${matrixToLatex(reverseProd)}`,
      },
    ];
  } else if (op === 'scalar') {
    const k = Number(scalar) || 0;
    result = A.map((row) => row.map((v) => v * k));
    formulaTex = `C = ${fmtNum(k)} \\cdot A`;
    steps = [
      {
        title: `Har bir elementni $k = ${fmtNum(k)}$ ga ko'paytiramiz`,
        tex: `${fmtNum(k)} \\cdot ${matrixToLatex(A)} = ${matrixToLatex(result)}`,
      },
    ];
  } else {
    result = transposeMatrix(A);
    formulaTex = 'C = A^T';
    steps = [
      {
        title: "Satrlar va ustunlar o'rnini almashtiramiz",
        explanation: "$A$ ning satrlari $A^T$ ning ustunlariga aylanadi:",
        tex: `A = ${matrixToLatex(A)} \\implies A^T = ${matrixToLatex(result)}`,
      },
    ];
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Matritsa Amallarini Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Matritsa elementlarini kiriting va amalni tanlang — AI Ustoz barcha hisob-kitoblarni
          matematik yozuvda tushuntiradi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'mul', label: '$A \\cdot B$' },
          { id: 'add', label: '$A + B$' },
          { id: 'sub', label: '$A - B$' },
          { id: 'scalar', label: '$k \\cdot A$' },
          { id: 'transpose', label: '$A^T$' },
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
            <RichMath text={item.label} />
          </button>
        ))}

        {op === 'scalar' && (
          <label className="ml-2 flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
            <MathTex math="k =" />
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
        <MathTex math="=" className="text-xl font-bold text-indigo-600 dark:text-indigo-400" />
        <MatrixView label={`$${formulaTex}$`} matrix={result} />
      </div>

      <TeachingSteps steps={steps} />

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun matritsalarni ko'paytirishda oddiy sonlardek $a_{11}b_{11}$ qilib qo'ya olmaymiz?",
            a: "Matritsalar ko'paytmasi chiziqli almashtirishlarning ketma-ket bajarilishini bildiradi, shuning uchun satrni ustunga skalyar ko'paytirish qoidasi ishlatiladi.",
          },
          {
            q: 'Qachon $A \\cdot B = B \\cdot A$ tenglik bajariladi?',
            a: "Masalan, birlik matritsa $E$ ga ko'paytirganda ($AE = EA = A$) yoki diagonal matritsalarda teng chiqadi, lekin umumiy holda $AB \\neq BA$.",
          },
        ]}
      />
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
