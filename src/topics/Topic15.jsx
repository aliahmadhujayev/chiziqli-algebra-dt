import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { eigenvalues2x2, fmtNum, solveSystemRK4, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Oddiy differensial tenglamalar sistemasi</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Bir nechta noma'lum funksiyalar ($x(t), y(t)$) va ularning hosilalari bog'langan tenglamalar to'plami ODT sistemasi deyiladi. Ayniqsa, chiziqli o'zgarmas koeffitsiyentli normal sistema ($X' = A X$) muhandislik, biologiya va iqtisodiyotda keng qo'llanadi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1. Eliminatsiya (yo'qotish) usuli"
          tex="\frac{dx}{dt} = f(x, y) \implies x'' + px' + qx = 0"
          note="Bitta tenglamadan $y$ ni topib, ikkinchisiga qo'yish orqali bitta $2$-tartibli tenglamaga keltiriladi."
        />
        <FormulaCard
          title="2. Xos qiymatlar usuli (Eyler usuli)"
          tex="X' = A X \implies \det(A - \lambda E) = 0, \quad X(t) = C_1 v_1 e^{\lambda_1 t} + C_2 v_2 e^{\lambda_2 t}"
          note="Chiziqli algebraning xos qiymatlari (8-mavzu) bu yerda faza portretini aniqlaydi!"
          accent="emerald"
        />
      </div>

      <TipBox title="Faza tekisligidagi muvozanat nuqtalari">
        <RichMath text="$\lambda_1, \lambda_2$ ga qarab trayektoriyalar har xil shakl oladi: haqiqiy bir xil ishorali — tugun, har xil ishorali — egar, kompleks — fokus (spiral) yoki markaz (ellips/aylana)." />
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Markaz (Aylanalar)',
    title: '1-misol: $\\frac{dx}{dt} = y, \\; \\frac{dy}{dt} = -x$ (Markaz)',
    description:
      'Matritsa $A = \\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix}$. Xos qiymatlar $\\lambda = \\pm i$ (sof mavhum). Trayektoriyalar — yopiq aylanalar!',
    render: () => (
      <OdeGraph
        xMin={-3}
        xMax={3}
        yMin={-3}
        yMax={3}
        xLabel="x(t)"
        yLabel="y(t)"
        curves={[
          { color: '#4f46e5', points: solveSystemRK4((_, y) => y, (x) => -x, 2, 0, 6.4, 0.05) },
          { color: '#10b981', points: solveSystemRK4((_, y) => y, (x) => -x, 1, 0, 6.4, 0.05) },
        ]}
        points={[{ x: 0, y: 0, label: 'Markaz (0,0)' }]}
      />
    ),
  },
  {
    shortTitle: 'Barqaror fokus',
    title: '2-misol: $\\frac{dx}{dt} = -0.3x + y, \\; \\frac{dy}{dt} = -x - 0.3y$ (Spiral)',
    description:
      'Xos qiymatlar $\\lambda = -0.3 \\pm i$ (manfiy haqiqiy qism). Trayektoriyalar spiral bo‘lib $(0, 0)$ ga yaqinlashadi.',
    render: () => (
      <OdeGraph
        xMin={-3}
        xMax={3}
        yMin={-3}
        yMax={3}
        xLabel="x(t)"
        yLabel="y(t)"
        curves={[
          {
            color: '#ef4444',
            points: solveSystemRK4((x, y) => -0.3 * x + y, (x, y) => -x - 0.3 * y, 2.5, 0, 10, 0.05),
          },
        ]}
        points={[
          { x: 2.5, y: 0, label: 'Start (2.5, 0)', color: '#4f46e5' },
          { x: 0, y: 0, label: 'Fokus (0,0)' },
        ]}
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "$X' = A X$ chiziqli ODT sistemasining xos qiymatlari $\\lambda_1 = -2, \\; \\lambda_2 = -5$ bo'lsa, $(0, 0)$ qanday nuqta?",
    options: ['Barqaror tugun', 'Egar (nobarqaror)', 'Markaz', 'Fokus'],
    correctIndex: 0,
    explanation: 'Ikkala xos qiymat haqiqiy va manfiy bo‘lsa, barcha trayektoriyalar $(0, 0)$ ga kirib boradi — barqaror tugun.',
  },
  {
    question: 'Agar $\\lambda_1 = 3$ va $\\lambda_2 = -1$ (qarama-qarshi ishorali haqiqiy sonlar) bo‘lsa, bu qaysi muvozanat nuqtasi?',
    options: ['Markaz', 'Egar (saddle)', 'Barqaror fokus', 'Barqaror tugun'],
    correctIndex: 1,
    explanation: 'Bir musbat va bir manfiy xos qiymat egar (saddle) nuqtasini beradi (har doim nobarqaror).',
  },
  {
    question: 'Eliminatsiya usuli nimaga asoslanadi?',
    options: [
      'Sistemani bitta yuqori tartibli differensial tenglamaga keltirishga',
      'Kramer qoidasini faqat 1 marta qo‘llashga',
      'Barcha hosilalarni nolga tenglashga',
      'Faza tekisligini o‘chirishga',
    ],
    correctIndex: 0,
    explanation: "Bir funksiyani boshqasi va uning hosilasi orqali ifodalab, sistema bitta $2$-tartibli DT ga keltiriladi.",
  },
  {
    question: 'Kompleks xos qiymatlar $\\lambda = \\alpha \\pm i\\beta$ da $\\alpha = 0$ bo‘lsa, faza portreti qanday ko‘rinishda bo‘ladi?',
    options: ['Yopiq ellipslar/aylanalar (Markaz)', 'To‘g‘ri chiziqlar', 'Egar', 'Spiral (Fokus)'],
    correctIndex: 0,
    explanation: 'Haqiqiy qism $\\alpha = 0$ bo‘lganda amplituda o‘zgarmaydi va davriy yopiq egri chiziqlar (Markaz) hosil bo‘ladi.',
  },
];

function classifyEquilibrium(eig) {
  if (eig.type === 'real') {
    if (eig.l1 * eig.l2 < -1e-7) {
      return {
        name: 'Egar (nobarqaror)',
        reason: '$\\lambda_1$ va $\\lambda_2$ qarama-qarshi ishorali: bir yo‘nalishda $(0,0)$ ga kiradi, ikkinchisida chiqib ketadi.',
      };
    }
    if (eig.l1 < 0 && eig.l2 < 0) {
      return {
        name: 'Barqaror tugun',
        reason: 'Ikkala $\\lambda < 0$ bo‘lgani uchun $e^{\\lambda t} \\to 0$ va barcha trayektoriyalar $(0,0)$ ga yaqinlashadi.',
      };
    }
    if (eig.l1 > 0 && eig.l2 > 0) {
      return {
        name: 'Nobarqaror tugun',
        reason: 'Ikkala $\\lambda > 0$ bo‘lgani uchun $e^{\\lambda t} \\to \\infty$ va trayektoriyalar $(0,0)$ dan uzoqlashadi.',
      };
    }
    return { name: 'Chiziqli maxsus nuqta', reason: 'Xos qiymatlardan biri nolga teng.' };
  }
  if (Math.abs(eig.realPart) < 1e-6) {
    return {
      name: 'Markaz (davriy yopiq)',
      reason: 'Haqiqiy qism $\\alpha = 0 \\implies$ Amplituda o‘zgarmaydi, trayektoriyalar yopiq ellips/aylana chizadi.',
    };
  }
  if (eig.realPart < 0) {
    return {
      name: 'Barqaror fokus (kiruvchi spiral)',
      reason: `$\\alpha = ${fmtNum(eig.realPart)} < 0$ bo‘lgani uchun aylanish bilan birga amplituda so‘nadi.`,
    };
  }
  return {
    name: 'Nobarqaror fokus (chiquvchi spiral)',
    reason: `$\\alpha = ${fmtNum(eig.realPart)} > 0$ bo‘lgani uchun aylanish bilan birga amplituda kattalashadi.`,
  };
}

function AiTutor() {
  const [mat, setMat] = useState([
    [-0.3, 1],
    [-1, -0.3],
  ]);
  const [x0, setX0] = useState(2);
  const [y0, setY0] = useState(1);

  const A = normalizeMatrix(mat);
  const eig = eigenvalues2x2(A);
  const eqInfo = classifyEquilibrium(eig);
  const trajectory = solveSystemRK4(
    (x, y) => A[0][0] * x + A[0][1] * y,
    (x, y) => A[1][0] * x + A[1][1] * y,
    x0,
    y0,
    8,
    0.04,
  );

  const dx0 = A[0][0] * x0 + A[0][1] * y0;
  const dy0 = A[1][0] * x0 + A[1][1] * y0;

  const teachingSteps = [
    {
      title: '1-qadam: Sistema matritsasidan xarakteristik tenglama tuzamiz',
      explanation: `$\\det(A - \\lambda E) = 0$ uchun $\\operatorname{tr}(A) = ${fmtNum(eig.trace)}$ va $\\det(A) = ${fmtNum(eig.det)}$:`,
      tex: `\\lambda^2 - (${fmtNum(eig.trace)})\\lambda + (${fmtNum(eig.det)}) = 0`,
    },
    {
      title: '2-qadam: Xos qiymatlar $\\lambda_1, \\lambda_2$ ni topamiz',
      texLines:
        eig.type === 'real'
          ? [
              `D = ${fmtNum(eig.disc)} \\ge 0 \\implies \\lambda_1 = ${toLatexFrac(eig.l1)}, \\quad \\lambda_2 = ${toLatexFrac(eig.l2)}`,
              `X(t) = C_1 v_1 e^{${fmtNum(eig.l1)}t} + C_2 v_2 e^{${fmtNum(eig.l2)}t}`,
            ]
          : [
              `D = ${fmtNum(eig.disc)} < 0 \\implies \\lambda_{1,2} = ${fmtNum(eig.realPart)} \\pm ${fmtNum(eig.imagPart)}i`,
              `X(t) \\sim e^{${fmtNum(eig.realPart)}t}\\big(\\cos(${fmtNum(eig.imagPart)}t),\\; \\sin(${fmtNum(eig.imagPart)}t)\\big)`,
            ],
    },
    {
      title: `3-qadam: Muvozanat nuqtasi turi — ${eqInfo.name}`,
      explanation: eqInfo.reason,
    },
    {
      isCheck: true,
      title: `4-qadam: Start nuqtadagi $(${fmtNum(x0)}, ${fmtNum(y0)})$ tezlik vektori`,
      tex: `\\left.\\frac{dx}{dt}\\right|_{t=0} = ${fmtNum(dx0)}, \\qquad \\left.\\frac{dy}{dt}\\right|_{t=0} = ${fmtNum(dy0)}`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2×2 ODT Sistemasi va Faza Portretini O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <MathTex math="X' = A X" /> sistemaning <MathTex math="A" /> matritsasi va
          boshlang&apos;ich nuqtasini kiriting — barcha hisob-kitoblar matematik yozuvda chiqariladi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Sistema matritsasi A" matrix={mat} onChange={setMat} />
        <div className="space-y-2 text-sm font-bold">
          <p className="text-xs uppercase text-slate-500">
            <RichMath text="Boshlang'ich nuqta $(x_0, y_0)$:" />
          </p>
          <div className="flex items-center gap-2">
            <MathTex math="(" />
            <input type="number" step="0.5" value={x0} onChange={(e) => setX0(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
            <span>,</span>
            <input type="number" step="0.5" value={y0} onChange={(e) => setY0(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
            <MathTex math=")" />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={-4}
            xMax={4}
            yMin={-4}
            yMax={4}
            xLabel="x(t)"
            yLabel="y(t)"
            curves={[{ color: '#4f46e5', points: trajectory }]}
            points={[
              { x: x0, y: y0, label: 'Start', color: '#10b981' },
              { x: 0, y: 0, label: '(0,0)', color: '#ef4444' },
            ]}
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Chiziqli algebradagi xos qiymatlar bilan differensial tenglamalar qanday bog'langan?",
            a: "$X' = A X$ sistemada yechim $e^{\\lambda t}$ shaklida bo'ladi. Shuning uchun $\\lambda$ ning ishorasi $t \\to \\infty$ da sistema barqaror so'nadimi ($\\lambda < 0$) yoki portlab o'sadimi ($\\lambda > 0$) shuni belgilaydi!",
          },
        ]}
      />
    </div>
  );
}

export default function Topic15({ onSelectTopic }) {
  const topic = getTopicById(15);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Faza tekisligida trayektoriyalar" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
