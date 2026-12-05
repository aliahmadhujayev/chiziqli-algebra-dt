import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import OdeGraph from '../components/OdeGraph';
import { eigenvalues2x2, fmtNum, solveSystemRK4 } from '../utils/mathHelpers';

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
    if (eig.l1 * eig.l2 < -1e-7) return 'Egar (nobarqaror)';
    if (eig.l1 < 0 && eig.l2 < 0) return 'Barqaror tugun';
    if (eig.l1 > 0 && eig.l2 > 0) return 'Nobarqaror tugun';
    return 'Chiziqli maxsus nuqta';
  }
  if (Math.abs(eig.realPart) < 1e-6) return 'Markaz (davriy yopiq)';
  if (eig.realPart < 0) return 'Barqaror fokus (kiruvchi spiral)';
  return 'Nobarqaror fokus (chiquvchi spiral)';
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
  const eqType = classifyEquilibrium(eig);
  const trajectory = solveSystemRK4(
    (x, y) => A[0][0] * x + A[0][1] * y,
    (x, y) => A[1][0] * x + A[1][1] * y,
    x0,
    y0,
    8,
    0.04,
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2×2 ODT Sistemasi va Faza Portreti
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <code>X&apos; = A · X</code> sistemaning <code>A</code> matritsasi va boshlang&apos;ich
          nuqta <code>(x₀, y₀)</code> ni kiriting.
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

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 font-mono text-sm dark:border-indigo-800/70 dark:bg-indigo-950/40">
          {eig.type === 'real' ? (
            <p>Xos qiymatlar: λ₁ = {fmtNum(eig.l1)}, λ₂ = {fmtNum(eig.l2)}</p>
          ) : (
            <p>
              Xos qiymatlar: λ = {fmtNum(eig.realPart)} ± {fmtNum(eig.imagPart)}i
            </p>
          )}
          <p className="pt-1 text-base font-extrabold text-indigo-700 dark:text-indigo-300">
            Muvozanat nuqtasi turi: {eqType}
          </p>
          <p className="font-sans text-slate-700 dark:text-slate-300">
            Grafikda ({fmtNum(x0)}, {fmtNum(y0)}) nuqtadan boshlangan faza trayektoriyasi
            ko&apos;rsatilgan.
          </p>
        </div>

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
