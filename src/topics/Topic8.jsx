import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { eigenvalues2x2, fmtNum, matrixToLatex, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli operator va uning matritsasi</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Chiziqli operator $A$ — vektorlarni boshqa vektorlarga akslantiruvchi va chiziqlilikni saqlovchi qoida: $A(\alpha x + \beta y) = \alpha A(x) + \beta A(y)$. Masalan, tekislikda burish, cho'zish yoki simmetriya — chiziqli operatorlardir." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Xos vektor va xos qiymat"
          tex="A \cdot v = \lambda \cdot v \quad (v \neq 0)"
          note="Operator ta'sirida yo'nalishini o'zgartirmaydigan (faqat $\lambda$ marta cho'ziladigan) vektor — xos vektor deyiladi."
        />
        <FormulaCard
          title="Xarakteristik tenglama"
          tex="\det(A - \lambda E) = 0 \implies \lambda^2 - \operatorname{tr}(A)\lambda + \det(A) = 0"
          note="$2\times 2$ matritsa izi $\operatorname{tr}(A) = a_{11} + a_{22}$."
          accent="emerald"
        />
      </div>

      <TipBox title="Yadro ($\ker A$) va Obraz ($\operatorname{Im} A$)">
        <RichMath text="Operator nolga aylantiradigan vektorlar to'plami yadro ($\ker A$), operator qiymatlari to'plami esa obraz ($\operatorname{Im} A$) deyiladi: $\dim(\ker A) + \dim(\operatorname{Im} A) = \dim V$." />
      </TipBox>
    </div>
  );
}

const demoOp = [
  [2, 1],
  [1, 2],
];

const VISUAL_STEPS = [
  {
    shortTitle: 'Operator matritsasi',
    title: '1-qadam: $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$ simmetrik operatori',
    description: 'Bu operator tekislikdagi vektorlarni cho‘zadi va buradi, ammo ikkita maxsus yo‘nalish o‘zgarmaydi!',
    render: () => (
      <div className="flex justify-center">
        <MatrixView label="Operator $A$" matrix={demoOp} />
      </div>
    ),
  },
  {
    shortTitle: 'Xos qiymatlar',
    title: '2-qadam: $\\det(A - \\lambda E) = 0$ tenglamani yechamiz',
    description: '$(2 - \\lambda)^2 - 1 = 0 \\implies \\lambda_1 = 3, \\; \\lambda_2 = 1$.',
    render: () => (
      <FormulaCard title="Xarakteristik tenglama" tex="\lambda^2 - 4\lambda + 3 = 0 \implies \lambda_1 = 3, \quad \lambda_2 = 1" />
    ),
  },
  {
    shortTitle: 'Xos vektorlar',
    title: '3-qadam: Xos vektorlarga operator ta’siri',
    description:
      '$v_1 = (1, 1)$ uchun $A v_1 = (3, 3) = 3 v_1$. $v_2 = (1, -1)$ uchun $A v_2 = (1, -1) = 1 v_2$.',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={4}
        yMin={-2}
        yMax={4}
        vectors={[
          { x1: 1, y1: 1, label: 'v₁(1,1)', color: '#4f46e5' },
          { x1: 3, y1: 3, label: 'A·v₁ = 3v₁', color: '#818cf8', dashed: true },
          { x1: 1, y1: -1, label: 'v₂ = A·v₂', color: '#10b981' },
        ]}
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: 'Qaysi vektorlar chiziqli operatorning xos vektorlari deyiladi?',
    options: [
      '$A v = 0$ bo‘ladigan barcha vektorlar',
      '$A v = \\lambda v \\; (v \\neq 0)$ shartni qanoatlantiruvchi vektorlar',
      'Uzunligi $1$ ga teng vektorlar',
      'Faqat koordinata o‘qlari',
    ],
    correctIndex: 1,
    explanation: 'Operator ta’siridan keyin o‘ziga kollinear ($\\lambda v$) bo‘lib qoladigan noldan farqli vektor — xos vektordir.',
  },
  {
    question: 'Xos qiymatlar qaysi tenglamadan topiladi?',
    options: ['$\\det(A) = 0$', '$\\det(A - \\lambda E) = 0$', '$AX = B$', '$A + \\lambda E = 0$'],
    correctIndex: 1,
    explanation: '$(A - \\lambda E) v = 0$ bir jinsli sistemada notrivial yechim bo‘lishi uchun $\\det(A - \\lambda E) = 0$ bo‘lishi kerak.',
  },
  {
    question: '$A = \\begin{pmatrix} 5 & 0 \\\\ 0 & -2 \\end{pmatrix}$ diagonal matritsaning xos qiymatlari nechaga teng?',
    options: ['$5$ va $-2$', '$0$ va $0$', '$3$ va $-10$', '$5$ va $2$'],
    correctIndex: 0,
    explanation: 'Diagonal matritsaning xos qiymatlari uning bosh diagonal elementlariga teng.',
  },
  {
    question: '$\\dim(\\ker A) + \\dim(\\operatorname{Im} A)$ yig‘indisi nimaga teng?',
    options: ['$0$', '$\\det(A)$', 'Fazo o‘lchami $\\dim V$', '$1$'],
    correctIndex: 2,
    explanation: 'Yadro o‘lchami va obraz o‘lchami yig‘indisi fazo o‘lchamiga teng.',
  },
];

function findEigenvector2x2(A, lambda) {
  const r1a = A[0][0] - lambda;
  const r1b = A[0][1];
  const r2a = A[1][0];
  const r2b = A[1][1] - lambda;
  if (Math.abs(r1a) + Math.abs(r1b) >= Math.abs(r2a) + Math.abs(r2b)) {
    if (Math.abs(r1b) > 1e-7) return [1, -r1a / r1b];
    if (Math.abs(r1a) > 1e-7) return [0, 1];
  } else {
    if (Math.abs(r2b) > 1e-7) return [1, -r2a / r2b];
    if (Math.abs(r2a) > 1e-7) return [0, 1];
  }
  return [1, 0];
}

function AiTutor() {
  const [mat, setMat] = useState(demoOp);
  const [vx, setVx] = useState(1);
  const [vy, setVy] = useState(1);

  const A = normalizeMatrix(mat);
  const eig = eigenvalues2x2(A);
  const avx = A[0][0] * vx + A[0][1] * vy;
  const avy = A[1][0] * vx + A[1][1] * vy;
  const maxC = Math.max(4, Math.abs(vx), Math.abs(vy), Math.abs(avx), Math.abs(avy)) + 1;

  const teachingSteps = [
    {
      title: '1-qadam: Xarakteristik tenglamani tuzamiz ($\\det(A - \\lambda E) = 0$)',
      explanation: `Matritsa izi $\\operatorname{tr}(A) = ${fmtNum(A[0][0])} + ${fmtNum(A[1][1])} = ${fmtNum(eig.trace)}$, determinant $\\det(A) = ${fmtNum(eig.det)}$.`,
      tex: `\\begin{vmatrix} ${fmtNum(A[0][0])} - \\lambda & ${fmtNum(A[0][1])} \\\\ ${fmtNum(A[1][0])} & ${fmtNum(A[1][1])} - \\lambda \\end{vmatrix} = \\lambda^2 - (${fmtNum(eig.trace)})\\lambda + (${fmtNum(eig.det)}) = 0`,
    },
    {
      title: '2-qadam: Diskriminant $D$ va xos qiymatlar ($\\lambda_1, \\lambda_2$) ni topamiz',
      texLines:
        eig.type === 'real'
          ? [
              `D = (${fmtNum(eig.trace)})^2 - 4(${fmtNum(eig.det)}) = ${fmtNum(eig.disc)} \\ge 0`,
              `\\lambda_1 = \\frac{${fmtNum(eig.trace)} + \\sqrt{${fmtNum(Math.max(0, eig.disc))}}}{2} = ${toLatexFrac(eig.l1)}, \\qquad \\lambda_2 = \\frac{${fmtNum(eig.trace)} - \\sqrt{${fmtNum(Math.max(0, eig.disc))}}}{2} = ${toLatexFrac(eig.l2)}`,
            ]
          : [
              `D = ${fmtNum(eig.disc)} < 0 \\implies \\lambda_{1,2} = ${fmtNum(eig.realPart)} \\pm ${fmtNum(eig.imagPart)}i`,
            ],
    },
  ];

  if (eig.type === 'real') {
    const evec1 = findEigenvector2x2(A, eig.l1);
    const evec2 = findEigenvector2x2(A, eig.l2);
    teachingSteps.push({
      title: '3-qadam: Xos vektorlarni ($(A - \\lambda E)v = 0$) topamiz',
      texLines: [
        `\\lambda_1 = ${toLatexFrac(eig.l1)} \\implies v_1 = ${matrixToLatex([[evec1[0]], [evec1[1]]], { fractionMode: true })}`,
        `\\lambda_2 = ${toLatexFrac(eig.l2)} \\implies v_2 = ${matrixToLatex([[evec2[0]], [evec2[1]]], { fractionMode: true })}`,
      ],
    });
  }

  teachingSteps.push({
    isCheck: true,
    title: '4-qadam: Sinov vektori $v$ ga operator ta’sirini hisoblaymiz ($A \\cdot v$)',
    tex: `A \\cdot v = ${matrixToLatex(A)} ${matrixToLatex([[vx], [vy]])} = ${matrixToLatex([[avx], [avy]])}`,
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Chiziqli Operator va Xos Qiymatlarni O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <RichMath text="Operator matritsasi $A$ va $v$ vektorni kiriting — xarakteristik tenglama, xos qiymatlar va xos vektorlar matematik yozuvda tushuntiriladi." />
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Operator A" matrix={mat} onChange={setMat} />
        <div className="space-y-2 text-sm font-bold">
          <p className="text-xs uppercase text-slate-500">
            <RichMath text="Sinov vektori $v$:" />
          </p>
          <div className="flex items-center gap-2">
            <MathTex math="v = (" />
            <input type="number" value={vx} onChange={(e) => setVx(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
            <span>,</span>
            <input type="number" value={vy} onChange={(e) => setVy(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
            <MathTex math=")^T" />
          </div>
          <div className="text-indigo-600 dark:text-indigo-400">
            <MathTex math={`A v = (${fmtNum(avx)}, ${fmtNum(avy)})^T`} />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={-maxC}
            xMax={maxC}
            yMin={-maxC}
            yMax={maxC}
            vectors={[
              { x1: vx, y1: vy, label: 'v', color: '#4f46e5' },
              { x1: avx, y1: avy, label: 'A·v', color: '#ef4444' },
            ]}
            caption="v vektorining A operator ta'siridagi o'zgarishi"
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Xos qiymatlar kompleks chiqsa nimani anglatadi?",
            a: "Bu operator tekislikdagi vektorlarni biror burchakka burayotganini bildiradi — hech qanday haqiqiy yo'nalish o'z joyida qolmaydi!",
          },
        ]}
      />
    </div>
  );
}

export default function Topic8({ onSelectTopic }) {
  const topic = getTopicById(8);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Xos qiymatlar va vektorlar" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
