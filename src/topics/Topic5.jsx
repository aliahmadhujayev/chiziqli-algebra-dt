import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, matrixToLatex, rrefWithSteps, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Bir jinsli sistema nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Barcha ozod hadlari nolga teng bo'lgan sistema bir jinsli chiziqli tenglamalar sistemasi deyiladi va $A \cdot X = 0$ ko'rinishda yoziladi. Bunday sistema har doim birgalikda bo'ladi, chunki $X = (0, 0, \dots, 0)^T$ (trivial yechim) uni hamisha qanoatlantiradi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Notrivial yechim sharti"
          tex="\operatorname{rank}(A) < n \quad (\text{kvadrat holda: } \det(A) = 0)"
          note="Bu yerda $n$ — noma'lumlar soni. Agar $\operatorname{rank}(A) = n$ bo'lsa, faqat nol yechim mavjud."
        />
        <FormulaCard
          title="Fundamental yechimlar sistemasi (FYS)"
          tex="X = C_1 E_1 + C_2 E_2 + \dots + C_k E_k, \quad k = n - \operatorname{rank}(A)"
          note="FYS tarkibidagi chiziqli mustaqil yechimlar soni erkin noma'lumlar soniga teng."
          accent="emerald"
        />
      </div>

      <TipBox title="FYS tuzish algoritmi">
        <RichMath text="1) Matritsa $A$ ni Gauss usulida pog'onasimon shaklga keltiring. 2) Asosiy va erkin noma'lumlarni ajrating ($k = n - r$). 3) Har bir erkin noma'lumga navbatma-navbat $1$, qolganlariga $0$ berib FYS vektorlarini toping." />
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Boshlang‘ich',
    title: '1-qadam: Sistemani matritsa shaklida yozamiz',
    description: '$x_1 + 2x_2 - x_3 = 0$ va $2x_1 + 4x_2 - 2x_3 = 0$ sistemasi berilgan ($n = 3$ noma’lum).',
    render: () => (
      <div className="flex justify-center">
        <MatrixView
          label="$A$ matritsa"
          matrix={[
            [1, 2, -1],
            [2, 4, -2],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: 'Gauss qadami',
    title: '2-qadam: $R_2 \\to R_2 - 2 R_1$ (nollash)',
    description: '2-satr butunlay nolga aylandi. Demak, $\\operatorname{rank}(A) = 1 < 3$ (cheksiz ko‘p yechim bor).',
    render: () => (
      <div className="flex justify-center">
        <MatrixView
          label="Pog'onasimon shakl"
          matrix={[
            [1, 2, -1],
            [0, 0, 0],
          ]}
          highlightRow={0}
        />
      </div>
    ),
  },
  {
    shortTitle: 'Erkin noma’lumlar',
    title: '3-qadam: Asosiy va erkin noma’lumlar',
    description:
      'Asosiy noma’lum: $x_1 = -2x_2 + x_3$. Erkin noma’lumlar soni $k = 3 - 1 = 2$ ta ($x_2$ va $x_3$).',
    render: () => <FormulaCard tex="x_1 = -2x_2 + x_3" />,
  },
  {
    shortTitle: 'FYS vektorlari',
    title: '4-qadam: Fundamental yechimlar sistemasi ($E_1, E_2$)',
    description:
      '1) $x_2=1, x_3=0 \\implies E_1 = (-2, 1, 0)^T$. 2) $x_2=0, x_3=1 \\implies E_2 = (1, 0, 1)^T$. Umumiy yechim: $X = C_1 E_1 + C_2 E_2$.',
    render: () => (
      <div className="flex flex-wrap justify-center gap-6">
        <MatrixView label="$E_1$" matrix={[[-2], [1], [0]]} />
        <MatrixView label="$E_2$" matrix={[[1], [0], [1]]} />
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: 'Bir jinsli sistema $A \\cdot X = 0$ haqida qaysi fikr DOIMO to‘g‘ri?',
    options: [
      'Hech qachon yechimga ega emas',
      'Har doim kamida nol yechimga ($X = 0$) ega',
      'Faqat $\\det(A) \\neq 0$ bo‘lganda yechimi bor',
      'Yechimi faqat bitta bo‘ladi',
    ],
    correctIndex: 1,
    explanation: '$X = 0$ qo‘yilganda $A\\cdot 0 = 0$ ayniyat bajariladi, shu bois bir jinsli sistema har doim birgalikda.',
  },
  {
    question: '$n = 5$ ta noma’lumli bir jinsli sistemada $\\operatorname{rank}(A) = 3$ bo‘lsa, FYS da nechta vektor bo‘ladi?',
    options: ['$3$', '$5$', '$2$', '$8$'],
    correctIndex: 2,
    explanation: 'Fundamental yechimlar soni $k = n - \\operatorname{rank}(A) = 5 - 3 = 2$ ta.',
  },
  {
    question: '$3 \\times 3$ kvadrat bir jinsli sistema faqat trivial (nol) yechimga ega bo‘lishi uchun:',
    options: ['$\\det(A) = 0$', '$\\det(A) \\neq 0$', '$\\operatorname{rank}(A) = 1$', '$\\operatorname{rank}(A) < 3$'],
    correctIndex: 1,
    explanation: '$\\det(A) \\neq 0$ bo‘lganda $\\operatorname{rank}(A) = 3 = n$ va yagona yechim faqat $X = 0$ bo‘ladi.',
  },
  {
    question: 'FYS vektorlari o‘zaro qanday bog‘lanishda bo‘ladi?',
    options: ['Chiziqli bog‘liq', 'Chiziqli mustaqil', 'Har doim teng', 'Nolga teng'],
    correctIndex: 1,
    explanation: 'Fundamental yechimlar sistemasi yechimlar fazosining bazisidir, ya’ni ular chiziqli mustaqil.',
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

function AiTutor() {
  const [mat, setMat] = useState([
    [1, 2, -1],
    [2, 4, -2],
    [1, 2, -1],
  ]);

  const A = normalizeMatrix(mat);
  const { rref, rank, steps: rrefSteps } = rrefWithSteps(A);
  const { pivotCols, freeCols, basis } = computeNullspace(rref, 3);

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

  const teachingSteps = [
    {
      title: '1-qadam: Matritsani Gauss-Jordan (RREF) shaklga keltiramiz',
      tex: rrefSteps.map((s) => matrixToLatex(s.matrix, { fractionMode: true })).join(' \\longrightarrow '),
    },
    {
      title: `2-qadam: Rang ($\\operatorname{rank}(A) = ${rank}$) va erkin noma'lumlar sonini aniqlaymiz`,
      explanation: `Nol bo'lmagan satrlar soni $\\operatorname{rank}(A) = ${rank}$. Noma'lumlar $n = 3$ ta bo'lgani uchun erkin noma'lumlar soni $k = 3 - ${rank} = ${3 - rank}$ ta.`,
      texLines:
        basis.length === 0
          ? ['x_1 = 0, \\quad x_2 = 0, \\quad x_3 = 0 \\; (\\text{faqat trivial yechim})']
          : eqTexLines,
    },
  ];

  if (basis.length > 0) {
    teachingSteps.push({
      title: '3-qadam: Erkin noma’lumlarga $(1, 0, \\dots)$ berib FYS vektorlarini topamiz',
      tex: basis
        .map((vec, i) => `E_${i + 1} = ${matrixToLatex(vec.map((v) => [v]), { fractionMode: true })}`)
        .join(', \\qquad '),
    });

    const firstVec = basis[0];
    const checkProd = A.map((row) => [
      row[0] * firstVec[0] + row[1] * firstVec[1] + row[2] * firstVec[2],
    ]);
    teachingSteps.push({
      isCheck: true,
      title: '4-qadam: Tekshiruv ($A \\cdot E_1 = 0$)',
      tex: `${matrixToLatex(A)} \\cdot ${matrixToLatex(firstVec.map((v) => [v]), { fractionMode: true })} = ${matrixToLatex(checkProd)} \\; \\checkmark`,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Bir Jinsli Sistema va FYS Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <RichMath text="$3$ noma'lumli bir jinsli sistema koeffitsiyentlarini kiriting — barcha qadamlar matematik yozuvda ko'rsatiladi." />
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Koeffitsiyentlar A (A·X = 0)" matrix={mat} onChange={setMat} />
        <MathTex math="\longrightarrow" className="text-xl font-bold text-indigo-500" />
        <MatrixView label="Keltirilgan shakl (RREF)" matrix={rref} fractionMode />
      </div>

      <TeachingSteps steps={teachingSteps} />

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun erkin noma'lumlarga aynan $1$ va $0$ qiymatlar beramiz?",
            a: "Bu eng oddiy chiziqli mustaqil tanlovdir (birlik bazis). Istalgan chiziqli mustaqil sonlar bersa ham bo'ladi, lekin $1$ va $0$ hisoblashni juda osonlashtiradi.",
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
        visual: <StepPlayer steps={VISUAL_STEPS} title="FYS qurish bosqichlari" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
