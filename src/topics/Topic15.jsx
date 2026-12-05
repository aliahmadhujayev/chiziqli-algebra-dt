import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { eigenvalues2x2, fmtNum, solveSystemRK4, toFraction } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Oddiy differensial tenglamalar sistemasi</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        Bir nechta noma&apos;lum funksiyalar (<code>x(t), y(t)</code>) va ularning hosilalari
        bog&apos;langan tenglamalar to&apos;plami <strong>ODT sistemasi</strong> deyiladi.
        Ayniqsa, chiziqli o&apos;zgarmas koeffitsiyentli normal sistema (<code>X&apos; = A · X</code>)
        muhandislik, biologiya va iqtisodiyotda keng qo&apos;llanadi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1. Eliminatsiya (yo'qotish) usuli"
          formula="dx/dt = f(x, y)  ⇒  x'' + p·x' + q·x = 0"
          note="Bitta tenglamadan y ni topib, ikkinchisiga qo'yish orqali bitta 2-tartibli tenglamaga keltiriladi."
        />
        <FormulaCard
          title="2. Xos qiymatlar usuli (Eyler usuli)"
          formula="X' = A·X  ⇒  det(A − λE) = 0,   X = C₁v₁e^(λ₁t) + C₂v₂e^(λ₂t)"
          note="Chiziqli algebraning xos qiymatlari (8-mavzu) bu yerda faza portretini aniqlaydi!"
          accent="emerald"
        />
      </div>

      <TipBox title="Faza tekisligidagi muvozanat nuqtalari">
        <code>λ₁, λ₂</code> ga qarab trayektoriyalar har xil shakl oladi: haqiqiy bir xil ishorali —{' '}
        <strong>tugun</strong>, har xil ishorali — <strong>egar</strong>, kompleks —{' '}
        <strong>fokus</strong> (spiral) yoki <strong>markaz</strong> (ellips/aylana).
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Markaz (Aylanalar)',
    title: '1-misol: dx/dt = y,  dy/dt = −x (Markaz)',
    description:
      'Matritsa A = [0, 1; −1, 0]. Xos qiymatlar λ = ±i (sof mavhum). Trayektoriyalar — yopiq aylanalar!',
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
    title: '2-misol: dx/dt = −0.3x + y,  dy/dt = −x − 0.3y (Spiral)',
    description:
      'Xos qiymatlar λ = −0.3 ± i (manfiy haqiqiy qism). Trayektoriyalar spiral bo‘lib (0, 0) ga yaqinlashadi.',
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
    question: "X' = A·X chiziqli ODT sistemasining xos qiymatlari λ₁ = −2, λ₂ = −5 bo'lsa, (0, 0) qanday nuqta?",
    options: ['Barqaror tugun', 'Egar (nobarqaror)', 'Markaz', 'Fokus'],
    correctIndex: 0,
    explanation: 'Ikkala xos qiymat haqiqiy va manfiy bo‘lsa, barcha trayektoriyalar (0, 0) ga kirib boradi — barqaror tugun.',
  },
  {
    question: 'Agar λ₁ = 3 va λ₂ = −1 (qarama-qarshi ishorali haqiqiy sonlar) bo‘lsa, bu qaysi muvozanat nuqtasi?',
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
    explanation: "Bir funksiyani boshqasi va uning hosilasi orqali ifodalab, sistema bitta 2-tartibli DT ga keltiriladi.",
  },
  {
    question: 'Kompleks xos qiymatlar λ = α ± iβ da α = 0 bo‘lsa, faza portreti qanday ko‘rinishda bo‘ladi?',
    options: ['Yopiq ellipslar/aylanalar (Markaz)', 'To‘g‘ri chiziqlar', 'Egar', 'Spiral (Fokus)'],
    correctIndex: 0,
    explanation: 'Haqiqiy qism α = 0 bo‘lganda amplituda o‘zgarmaydi va davriy yopiq egri chiziqlar (Markaz) hosil bo‘ladi.',
  },
];

function classifyEquilibrium(eig) {
  if (eig.type === 'real') {
    if (eig.l1 * eig.l2 < -1e-7) {
      return {
        name: 'Egar (nobarqaror)',
        reason: 'λ₁ va λ₂ qarama-qarshi ishorali: bir yo‘nalishda (0,0) ga kiradi, ikkinchisida chiqib ketadi.',
      };
    }
    if (eig.l1 < 0 && eig.l2 < 0) {
      return {
        name: 'Barqaror tugun',
        reason: 'Ikkala λ < 0 bo‘lgani uchun e^(λt) → 0 va barcha trayektoriyalar (0,0) ga yaqinlashadi.',
      };
    }
    if (eig.l1 > 0 && eig.l2 > 0) {
      return {
        name: 'Nobarqaror tugun',
        reason: 'Ikkala λ > 0 bo‘lgani uchun e^(λt) → ∞ va barcha trayektoriyalar (0,0) dan uzoqlashadi.',
      };
    }
    return { name: 'Chiziqli maxsus nuqta', reason: 'Xos qiymatlardan biri nolga teng.' };
  }
  if (Math.abs(eig.realPart) < 1e-6) {
    return {
      name: 'Markaz (davriy yopiq)',
      reason: 'Haqiqiy qism α = 0 ⇒ Amplituda o‘zgarmaydi, trayektoriyalar yopiq ellips/aylana chizadi.',
    };
  }
  if (eig.realPart < 0) {
    return {
      name: 'Barqaror fokus (kiruvchi spiral)',
      reason: `α = ${fmtNum(eig.realPart)} < 0 bo‘lgani uchun aylanish bilan birga amplituda so‘nadi.`,
    };
  }
  return {
    name: 'Nobarqaror fokus (chiquvchi spiral)',
    reason: `α = ${fmtNum(eig.realPart)} > 0 bo‘lgani uchun aylanish bilan birga amplituda kattalashadi.`,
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
      explanation: `det(A − λE) = 0 uchun iz tr(A) = ${fmtNum(eig.trace)} va det(A) = ${fmtNum(eig.det)} ni hisoblaymiz:`,
      math: `λ² − (${fmtNum(eig.trace)})·λ + (${fmtNum(eig.det)}) = 0`,
    },
    {
      title: '2-qadam: Xos qiymatlar λ₁, λ₂ ni topamiz',
      math:
        eig.type === 'real'
          ? `D = ${fmtNum(eig.disc)} ≥ 0  ⇒  λ₁ = ${toFraction(eig.l1)},  λ₂ = ${toFraction(eig.l2)}\nUmumiy yechim: X(t) = C₁v₁e^(${fmtNum(eig.l1)}t) + C₂v₂e^(${fmtNum(eig.l2)}t)`
          : `D = ${fmtNum(eig.disc)} < 0  ⇒  λ₁,₂ = ${fmtNum(eig.realPart)} ± ${fmtNum(eig.imagPart)}i\nYechim e^(${fmtNum(eig.realPart)}t) va cos/sin(${fmtNum(eig.imagPart)}t) dan iborat.`,
    },
    {
      title: `3-qadam: Muvozanat nuqtasi turi — ${eqInfo.name}`,
      explanation: eqInfo.reason,
    },
    {
      isCheck: true,
      title: `4-qadam: Start nuqtadagi (${fmtNum(x0)}, ${fmtNum(y0)}) tezlik vektori`,
      explanation: "t = 0 da trayektoriya qaysi tomonga harakatlanishini X'(0) = A·X(0) ko'rsatadi:",
      math: `dx/dt(0) = ${fmtNum(dx0)},  dy/dt(0) = ${fmtNum(dy0)}`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2×2 ODT Sistemasi va Faza Portretini O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <code>X&apos; = A · X</code> sistemaning <code>A</code> matritsasi va boshlang&apos;ich
          nuqtasini kiriting — xos qiymatlar, muvozanat turi va faza trayektoriyasi tushuntiriladi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Sistema matritsasi A" matrix={mat} onChange={setMat} />
        <div className="space-y-2 font-mono text-sm font-bold">
          <p className="font-sans text-xs uppercase text-slate-500">Boshlang&apos;ich nuqta (x₀, y₀):</p>
          <div className="flex items-center gap-2">
            <span>(</span>
            <input type="number" step="0.5" value={x0} onChange={(e) => setX0(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
            <span>,</span>
            <input type="number" step="0.5" value={y0} onChange={(e) => setY0(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
            <span>)</span>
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
            a: "X' = A·X sistemada yechim e^(λt) shaklida bo'ladi. Shuning uchun λ ning ishorasi t → ∞ da sistema barqaror so'nadimi (λ < 0) yoki portlab o'sadimi (λ > 0) shuni belgilaydi!",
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
