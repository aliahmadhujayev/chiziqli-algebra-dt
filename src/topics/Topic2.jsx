import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { det2, det3, fmtNum, matrixToLatex, minorMatrix } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Determinant nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Determinant ($\det(A)$ yoki $|A|$) — faqat kvadrat matritsa uchun aniqlanadigan yagona son. Geometrik jihatdan, $2 \times 2$ determinant vektorlar hosil qilgan parallelogramm yuzasini, $3 \times 3$ determinant esa parallelepiped hajmini bildiradi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="2-tartibli determinant"
          tex="\begin{vmatrix} a & b \\ c & d \end{vmatrix} = a \cdot d - b \cdot c"
          note="Asosiy diagonal ko'paytmasidan yordamchi diagonal ko'paytmasi ayiriladi."
        />
        <FormulaCard
          title="Algebraik to'ldiruvchi"
          tex="A_{ij} = (-1)^{i+j} \cdot M_{ij}"
          note="$M_{ij}$ — $i$-satr va $j$-ustunni o'chirishdan qoladigan minor."
          accent="emerald"
        />
      </div>

      <FormulaCard
        title="Laplas teoremasi ($i$-satr bo'yicha yoyish)"
        tex="\det(A) = \sum_{j=1}^{n} a_{ij} A_{ij} = a_{i1}A_{i1} + a_{i2}A_{i2} + \dots + a_{in}A_{in}"
        note="Nollar ko'p bo'lgan satr yoki ustunni tanlash hisoblashni osonlashtiradi!"
        accent="amber"
      />

      <TipBox title="Determinant nolga teng bo'ladigan holatlar">
        <RichMath text="Agar matritsaning biror satri (ustuni) to'liq nollardan iborat bo'lsa, yoki ikki satr bir xil yoxud proporsional bo'lsa, $\det(A) = 0$ bo'ladi." />
      </TipBox>
    </div>
  );
}

const demoM = [
  [2, 1, 3],
  [0, 4, -1],
  [5, 2, 1],
];

const VISUAL_STEPS = [
  {
    shortTitle: '1-satrni tanlash',
    title: '1-qadam: 1-satr bo‘yicha Laplas yoyilmasi',
    description:
      '$\\det(A) = a_{11}A_{11} + a_{12}A_{12} + a_{13}A_{13}$ formulasini qo‘llaymiz. 1-satr elementlari: $2, 1, 3$.',
    render: () => (
      <div className="flex flex-col items-center gap-4">
        <MatrixView label="$A$" matrix={demoM} brackets="bars" highlightRow={0} />
        <MathTex
          math="\det(A) = 2\cdot(+M_{11}) + 1\cdot(-M_{12}) + 3\cdot(+M_{13})"
          block
        />
      </div>
    ),
  },
  {
    shortTitle: '$A_{11}$ ni topish',
    title: '2-qadam: $a_{11} = 2$ uchun minor $M_{11}$ va $A_{11}$',
    description:
      '1-satr va 1-ustunni o‘chiramiz: $M_{11} = 4\\cdot 1 - (-1)\\cdot 2 = 6$. Ishora $(-1)^{1+1} = +1 \\implies A_{11} = +6$.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView matrix={demoM} brackets="bars" highlightRow={0} highlightCol={0} />
        <MathTex math="\implies" />
        <MatrixView label="$M_{11} = 6$" matrix={minorMatrix(demoM, 0, 0)} brackets="bars" />
      </div>
    ),
  },
  {
    shortTitle: '$A_{12}$ ni topish',
    title: '3-qadam: $a_{12} = 1$ uchun minor $M_{12}$ va $A_{12}$',
    description:
      '1-satr va 2-ustunni o‘chiramiz: $M_{12} = 0\\cdot 1 - (-1)\\cdot 5 = 5$. Ishora $(-1)^{1+2} = -1 \\implies A_{12} = -5$.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView matrix={demoM} brackets="bars" highlightRow={0} highlightCol={1} />
        <MathTex math="\implies" />
        <MatrixView label="$M_{12} = 5$" matrix={minorMatrix(demoM, 0, 1)} brackets="bars" />
      </div>
    ),
  },
  {
    shortTitle: 'Yakuniy yig‘indi',
    title: '4-qadam: $A_{13}$ va yakuniy determinant',
    description:
      '$M_{13} = 0\\cdot 2 - 4\\cdot 5 = -20$, $A_{13} = -20$. Umumiy natija hisoblanadi:',
    render: () => (
      <div className="space-y-3 text-center">
        <div className="flex justify-center">
          <MatrixView label="$M_{13} = -20$" matrix={minorMatrix(demoM, 0, 2)} brackets="bars" />
        </div>
        <MathTex
          math="\det(A) = 2\cdot 6 + 1\cdot(-5) + 3\cdot(-20) = 12 - 5 - 60 = -53"
          block
        />
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: '$\\begin{vmatrix} 3 & 5 \\\\ 2 & 4 \\end{vmatrix}$ 2-tartibli determinant qiymatini toping.',
    options: ['$2$', '$22$', '$-2$', '$10$'],
    correctIndex: 0,
    explanation: '$3\\cdot 4 - 5\\cdot 2 = 12 - 10 = 2$.',
  },
  {
    question: '$a_{23}$ elementning algebraik to‘ldiruvchisi $A_{23}$ qanday ishora bilan olinadi?',
    options: ['Musbat ($+$)', 'Manfiy ($-$)', 'Nol ($0$)', 'Elementning o‘ziga bog‘liq'],
    correctIndex: 1,
    explanation: '$(-1)^{2+3} = (-1)^5 = -1$, ya’ni manfiy ishora bilan: $A_{23} = -M_{23}$.',
  },
  {
    question: 'Agar matritsaning ikki satri o‘zaro almashtirilsa, determinant qanday o‘zgaradi?',
    options: [
      'O‘zgarmaydi',
      '2 marta ortadi',
      'Qarama-qarshi ishoraga o‘zgaradi',
      'Nolga aylanadi',
    ],
    correctIndex: 2,
    explanation: 'Determinantning ikki satri (yoki ustuni) o‘rni almashtirilsa, uning ishorasi qarama-qarshisiga o‘zgaradi.',
  },
  {
    question: 'Laplas teoremasida hisoblashni osonlashtirish uchun qaysi satrni tanlash ma’qul?',
    options: [
      'Faqat 1-satrni',
      'Eng katta sonlar bor satrni',
      'Eng ko‘p nollar qatnashgan satr/ustunni',
      'Oxirgi satrni',
    ],
    correctIndex: 2,
    explanation: "Nol elementlar ko'paytmada yo'qolib ketgani uchun ularning minorini hisoblash shart emas.",
  },
];

function AiTutor() {
  const [size, setSize] = useState(3);
  const [expandRow, setExpandRow] = useState(0);
  const [mat2, setMat2] = useState([
    [4, 3],
    [2, 5],
  ]);
  const [mat3, setMat3] = useState(demoM);

  const m2 = normalizeMatrix(mat2);
  const m3 = normalizeMatrix(mat3);
  const detVal = size === 2 ? det2(m2) : det3(m3);

  const terms3 = [0, 1, 2].map((col) => {
    const val = m3[expandRow][col];
    const sign = (expandRow + col) % 2 === 0 ? 1 : -1;
    const minor = minorMatrix(m3, expandRow, col);
    const mVal = det2(minor);
    const cof = sign * mVal;
    return { col, val, sign, minor, mVal, cof, prod: val * cof };
  });

  const teachingSteps =
    size === 2
      ? [
          {
            title: "Asosiy va yordamchi diagonal ko'paytmalarini hisoblaymiz",
            tex: `${matrixToLatex(m2, { brackets: 'vmatrix' })} = (${fmtNum(m2[0][0])})\\cdot(${fmtNum(m2[1][1])}) - (${fmtNum(m2[0][1])})\\cdot(${fmtNum(m2[1][0])}) = ${fmtNum(m2[0][0] * m2[1][1])} - (${fmtNum(m2[0][1] * m2[1][0])}) = ${fmtNum(detVal)}`,
          },
        ]
      : [
          {
            title: `${expandRow + 1}-satr bo'yicha Laplas yoyilmasi formulasini yozamiz`,
            tex: `\\det(A) = a_{${expandRow + 1}1}A_{${expandRow + 1}1} + a_{${expandRow + 1}2}A_{${expandRow + 1}2} + a_{${expandRow + 1}3}A_{${expandRow + 1}3}`,
          },
          ...terms3.map((t) => ({
            title: `$a_{${expandRow + 1}${t.col + 1}} = ${fmtNum(t.val)}$ uchun minor va to'ldiruvchi`,
            explanation: `${expandRow + 1}-satr va ${t.col + 1}-ustunni o'chiramiz. Ishora: $(-1)^{${expandRow + 1}+${t.col + 1}} = ${t.sign > 0 ? '+1' : '-1'}$.`,
            tex: `M_{${expandRow + 1}${t.col + 1}} = ${matrixToLatex(t.minor, { brackets: 'vmatrix' })} = ${fmtNum(t.mVal)}, \\quad A_{${expandRow + 1}${t.col + 1}} = ${fmtNum(t.cof)}, \\quad a_{${expandRow + 1}${t.col + 1}}A_{${expandRow + 1}${t.col + 1}} = ${fmtNum(t.prod)}`,
          })),
          {
            isCheck: true,
            title: "Yakuniy yig'indini hisoblaymiz",
            tex: `\\det(A) = ${terms3.map((t) => `(${fmtNum(t.prod)})`).join(' + ')} = ${fmtNum(detVal)}`,
          },
        ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Determinant va Laplasni Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          O&apos;lchamni va matritsa sonlarini kiriting — har bir minor va algebraik to&apos;ldiruvchi
          matematik yozuvda ko&apos;rsatiladi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {[2, 3].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setSize(n)}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              size === n
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text={`$${n} \\times ${n}$ Determinant`} />
          </button>
        ))}

        {size === 3 && (
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300">
            <span>Yoyish satri:</span>
            <select
              value={expandRow}
              onChange={(e) => setExpandRow(Number(e.target.value))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={0}>1-satr</option>
              <option value={1}>2-satr</option>
              <option value={2}>3-satr</option>
            </select>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        {size === 2 ? (
          <MatrixInput label="det(A)" matrix={mat2} onChange={setMat2} brackets="bars" />
        ) : (
          <MatrixInput label="det(A)" matrix={mat3} onChange={setMat3} brackets="bars" />
        )}
        <div className="rounded-xl bg-indigo-600 px-5 py-3 text-white shadow-sm dark:bg-indigo-500">
          <p className="text-xs font-bold uppercase opacity-80">Natija</p>
          <div className="text-xl font-extrabold">
            <MathTex math={`\\det(A) = ${fmtNum(detVal)}`} />
          </div>
        </div>
      </div>

      <TeachingSteps steps={teachingSteps} />

      <AiAskPills
        faqs={[
          {
            q: "Laplas teoremasida boshqa satrni tanlasam natija o'zgaradimi?",
            a: "Yo'q! Qaysi satr yoki ustunni tanlasangiz ham $\\det(A)$ qiymati aynan bir xil chiqadi.",
          },
          {
            q: "Ishoralarni ($+$, $-$) qanday tez eslab qolish mumkin?",
            a: "Shaxmat taxtasi kabi: $a_{11}$ dan $+$ bilan boshlang, keyin har qadamda ishora almashadi ($+ - + / - + - / + - +$).",
          },
        ]}
      />
    </div>
  );
}

export default function Topic2({ onSelectTopic }) {
  const topic = getTopicById(2);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Laplas teoremasi bo'yicha yoyish" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
