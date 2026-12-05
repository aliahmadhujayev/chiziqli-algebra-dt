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
      <SectionTitle>Matritsa rangi nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Matritsa rangi ($\operatorname{rank}(A)$ yoki $r(A)$) — matritsadagi chiziqli mustaqil satrlar (yoki ustunlar) soni, shuningdek nolga teng bo'lmagan eng katta tartibli minorning tartibidir. Elementar almashtirishlar matritsa rangini o'zgartirmaydi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Teskari matritsa ta'rifi"
          tex="A \cdot A^{-1} = A^{-1} \cdot A = E"
          note="Faqat kvadrat va $\det(A) \neq 0$ (maxsusmas) matritsalar teskarilanuvchidir."
        />
        <FormulaCard
          title="Gauss-Jordan usuli"
          tex="\left[ A \;\middle|\; E \right] \longrightarrow \left[ E \;\middle|\; A^{-1} \right]"
          note="Chap tomonda birlik matritsa $E$ hosil qilinsa, o'ng tomonda avtomatik $A^{-1}$ chiqadi."
          accent="emerald"
        />
      </div>

      <TipBox title="$2 \times 2$ matritsa uchun tezkor formula">
        <RichMath text="Agar $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$ va $\Delta = ad - bc \neq 0$ bo'lsa: $$A^{-1} = \frac{1}{\Delta} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$$" />
      </TipBox>
    </div>
  );
}

const demoInv = invertMatrix([
  [2, 1],
  [5, 3],
]);

const VISUAL_STEPS = demoInv.steps.map((step, idx) => ({
  shortTitle: `${idx + 1}-qadam`,
  title: step.title,
  description: step.description,
  render: () => (
    <div className="flex justify-center overflow-x-auto">
      <MatrixView label="$[A \mid E]$ holati" matrix={step.matrix} augmentCol={2} fractionMode />
    </div>
  ),
}));

const QUIZ_QUESTIONS = [
  {
    question: "$3 \\times 5$ o'lchamli matritsaning rangi ko'pi bilan nechaga teng bo'lishi mumkin?",
    options: ['$5$', '$3$', '$8$', '$15$'],
    correctIndex: 1,
    explanation: 'Matritsa rangi doimo $\\min(m, n)$ dan oshmaydi: $\\min(3, 5) = 3$.',
  },
  {
    question: 'Kvadrat $A$ matritsaning teskarisi $A^{-1}$ qachon mavjud bo‘ladi?',
    options: ['$\\det(A) = 0$ bo‘lganda', '$\\det(A) \\neq 0$ bo‘lganda', 'Faqat birlik matritsa uchun', 'Har doim'],
    correctIndex: 1,
    explanation: "Teskari matritsa mavjud bo'lishi uchun zarur va yetarli shart — $\\det(A) \\neq 0$.",
  },
  {
    question: '$4 \\times 4$ birlik matritsa $E$ ning rangi nechaga teng?',
    options: ['$1$', '$0$', '$4$', '$16$'],
    correctIndex: 2,
    explanation: '$4 \\times 4$ birlik matritsada $4$ ta chiziqli mustaqil satr mavjud, demak $\\operatorname{rank}(E) = 4$.',
  },
  {
    question: 'Agar $A = \\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}$ bo‘lsa, uning rangi nechaga teng?',
    options: ['$2$', '$1$', '$0$', '$4$'],
    correctIndex: 1,
    explanation: '2-satr 1-satrning $2$ ga ko‘paytmasidan iborat, $\\det(A) = 0$, demak $\\operatorname{rank}(A) = 1$.',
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

function AiTutor() {
  const [size, setSize] = useState(2);
  const [method, setMethod] = useState('adjugate');
  const [fractionMode, setFractionMode] = useState(true);
  const [mat2, setMat2] = useState([
    [-32, 1],
    [6, 3],
  ]);
  const [mat3, setMat3] = useState([
    [1, 2, 0],
    [0, 1, 1],
    [2, 0, 1],
  ]);

  const M = normalizeMatrix(size === 2 ? mat2 : mat3);
  const detVal = size === 2 ? det2(M) : det3(M);
  const rrefRes = rrefWithSteps(M);
  const invRes = invertMatrix(M);

  const detTex =
    size === 2
      ? `\\det(A) = ${matrixToLatex(M, { brackets: 'vmatrix' })} = (${fmtNum(M[0][0])})\\cdot(${fmtNum(M[1][1])}) - (${fmtNum(M[0][1])})\\cdot(${fmtNum(M[1][0])}) = ${fmtNum(M[0][0] * M[1][1])} - (${fmtNum(M[0][1] * M[1][0])}) = ${fmtNum(detVal)}`
      : `\\det(A) = ${fmtNum(M[0][0])}\\cdot(${fmtNum(det2(minorMatrix(M, 0, 0)))}) - ${fmtNum(M[0][1])}\\cdot(${fmtNum(det2(minorMatrix(M, 0, 1)))}) + ${fmtNum(M[0][2])}\\cdot(${fmtNum(det2(minorMatrix(M, 0, 2)))}) = ${fmtNum(detVal)}`;

  const adj2 =
    size === 2
      ? [
          [M[1][1], -M[0][1]],
          [-M[1][0], M[0][0]],
        ]
      : null;

  const adj3Info = size === 3 ? computeAdjugate3x3(M) : null;

  const teachingSteps = [
    {
      title: '1-qadam: Determinantni ($\\det(A)$) hisoblaymiz',
      explanation:
        Math.abs(detVal) > 1e-8
          ? `Natija $${fmtNum(detVal)} \\neq 0$ chiqdi — demak $A$ maxsusmas va teskari matritsa $A^{-1}$ mavjud!`
          : '$\\det(A) = 0$ chiqdi! Nolga bo‘lish mumkin bo‘lmagani uchun bu matritsaning teskarisi mavjud emas.',
      tex: detTex,
    },
    {
      title: `2-qadam: Gauss usuli bilan matritsa rangini topamiz $\\implies \\operatorname{rank}(A) = ${rrefRes.rank}$`,
      explanation: `Elementar satr amallari bilan pog'onasimon shaklga keltiramiz. Oxirgi matritsada ${rrefRes.rank} ta noldan farqli satr qolgani uchun $\\operatorname{rank}(A) = ${rrefRes.rank}$.`,
      tex: rrefRes.steps.map((s) => matrixToLatex(s.matrix, { fractionMode })).join(' \\longrightarrow '),
    },
  ];

  if (invRes.invertible) {
    if (method === 'gauss') {
      teachingSteps.push({
        title: '3-qadam: Gauss-Jordan usuli ($[A \\mid E] \\to [E \\mid A^{-1}]$)',
        explanation:
          "Matritsa $A$ yoniga birlik matritsa $E$ ni yozamiz va chap tomon $E$ ga aylangunicha satr amallarini bajaramiz:",
        content: (
          <div className="space-y-3">
            {invRes.steps.map((s, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="min-w-[12rem] flex-1">
                  <p className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                    {idx + 1}-bosqich: {s.title}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">
                    <RichMath text={s.description} />
                  </p>
                </div>
                <MathTex math={matrixToLatex(s.matrix, { augmentCol: size, fractionMode })} />
              </div>
            ))}
          </div>
        ),
      });
    } else if (size === 2) {
      teachingSteps.push({
        title: "3-qadam: Qo'shma matritsa formulasi bilan $A^{-1}$ ni topamiz",
        explanation:
          "Asosiy diagonal elementlari o'rnini almashtiring, yordamchi diagonal elementlarining ishorasini o'zgartiring va $\\det(A)$ ga bo'ling:",
        texLines: [
          `A^{-1} = \\frac{1}{\\det(A)} A^* = \\frac{1}{${fmtNum(detVal)}} ${matrixToLatex(adj2)} = ${matrixToLatex(invRes.inverse, { fractionMode })}`,
          `(A^{-1})_{11} = \\frac{${fmtNum(adj2[0][0])}}{${fmtNum(detVal)}} = ${toLatexFrac(invRes.inverse[0][0])}, \\quad (A^{-1})_{12} = \\frac{${fmtNum(adj2[0][1])}}{${fmtNum(detVal)}} = ${toLatexFrac(invRes.inverse[0][1])}`,
          `(A^{-1})_{21} = \\frac{${fmtNum(adj2[1][0])}}{${fmtNum(detVal)}} = ${toLatexFrac(invRes.inverse[1][0])}, \\quad (A^{-1})_{22} = \\frac{${fmtNum(adj2[1][1])}}{${fmtNum(detVal)}} = ${toLatexFrac(invRes.inverse[1][1])}`,
        ],
      });
    } else {
      teachingSteps.push({
        title: "3-qadam: Algebraik to'ldiruvchilar ($A_{ij}$) va Qo'shma matritsa $A^*$",
        explanation:
          "Har bir element uchun $A_{ij} = (-1)^{i+j} M_{ij}$ ni hisoblab, transponirlaymiz ($A^*$) va $\\det(A)$ ga bo'lamiz:",
        texLines: [
          adj3Info.items
            .slice(0, 5)
            .map((it) => `A_{${it.i}${it.j}} = ${fmtNum(it.cof)}`)
            .join(', \\; '),
          adj3Info.items
            .slice(5)
            .map((it) => `A_{${it.i}${it.j}} = ${fmtNum(it.cof)}`)
            .join(', \\; '),
          `A^{-1} = \\frac{1}{${fmtNum(detVal)}} ${matrixToLatex(adj3Info.adjugate)} = ${matrixToLatex(invRes.inverse, { fractionMode })}`,
        ],
      });
    }

    const checkProduct = multiplyMatrices(M, invRes.inverse);
    teachingSteps.push({
      isCheck: true,
      title: '4-qadam: Javobni tekshirish ($A \\cdot A^{-1} = E$)',
      explanation: "Asl matritsa $A$ ni topilgan $A^{-1}$ ga ko'paytiramiz — birlik matritsa $E$ hosil bo'lishi shart!",
      tex: `${matrixToLatex(M)} \\cdot ${matrixToLatex(invRes.inverse, { fractionMode })} = ${matrixToLatex(checkProduct)} = E`,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Rang va Teskari Matritsani Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Matritsa elementlarini kiriting — barcha hisob-kitoblar matematik kasrlar va matritsalar
          shaklida ko&apos;rsatiladi.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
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
              <RichMath text={`$${n} \\times ${n}$ Matritsa`} />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMethod('adjugate')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
              method === 'adjugate'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="Usul 1: Qo'shma matritsa ($A^*$)" />
          </button>
          <button
            type="button"
            onClick={() => setMethod('gauss')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
              method === 'gauss'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            Usul 2: Gauss-Jordan
          </button>
          <button
            type="button"
            onClick={() => setFractionMode((v) => !v)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-sm"
          >
            {fractionMode ? 'Aniq kasr' : "O'nli son"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        {size === 2 ? (
          <MatrixInput label="Matritsa A" matrix={mat2} onChange={setMat2} />
        ) : (
          <MatrixInput label="Matritsa A" matrix={mat3} onChange={setMat3} />
        )}

        <div className="space-y-2">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-slate-900">
            <MathTex math={`\\det(A) = ${fmtNum(detVal)}`} />
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400">
            <MathTex math={`\\operatorname{rank}(A) = ${rrefRes.rank}`} />
          </div>
        </div>

        {invRes.invertible ? (
          <MatrixView
            label="$A^{-1}$"
            matrix={invRes.inverse}
            fractionMode={fractionMode}
          />
        ) : (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200">
            <RichMath text="$\\det(A) = 0$ bo'lgani uchun $A^{-1}$ mavjud emas!" />
          </div>
        )}
      </div>

      <TeachingSteps steps={teachingSteps} />

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun $A^{-1}$ ni o'nli son emas, kasr ko'rinishida yozish muhim?",
            a: "Masalan $-\\frac{1}{34}$ ni $-0.03$ deb yaxlitlasangiz, $A \\cdot A^{-1} = E$ tekshiruvida xatolik yuzaga keladi. Aniq kasr ko'rinishi hech qanday aniqlikni yo'qotmaydi.",
          },
          {
            q: 'Nega $\\det(A) = 0$ bo‘lganda teskari matritsa mavjud emas?',
            a: "Formulada $\\frac{1}{\\det(A)}$ ga bo'lish qatnashadi. Nolga bo'lish mumkin bo'lmagani kabi, $\\det(A) = 0$ bo'lgan matritsani teskarilab bo'lmaydi.",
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
        visual: <StepPlayer steps={VISUAL_STEPS} title="Gauss-Jordan usulida A⁻¹ topish" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
