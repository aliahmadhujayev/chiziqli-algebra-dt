import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, solveSystemRK4, toFraction } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Ikkinchi tartibli chiziqli DT (o‘zgarmas koeffitsiyentli)</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        Eng muhim ikkinchi tartibli tenglamalardan biri —{' '}
        <strong>y&apos;&apos; + p·y&apos; + q·y = 0</strong> (masalan, prujina tebranishlari va
        elektr zanjirlar). Uni yechish uchun <code>y = e^(kx)</code> deb olib{' '}
        <strong>xarakteristik kvadrat tenglama</strong> tuzamiz: <code>k² + p·k + q = 0</code>.
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        <FormulaCard
          title="1. D > 0 (Ikki har xil haqiqiy ildiz)"
          formula="y = C₁e^(k₁x) + C₂e^(k₂x)"
          note="Silliq o'sish yoki so'nish (tebranish yo'q)."
        />
        <FormulaCard
          title="2. D = 0 (Bitta karrali ildiz k)"
          formula="y = (C₁ + C₂x)·e^(kx)"
          note="Kritik so'nish holati."
          accent="emerald"
        />
        <FormulaCard
          title="3. D < 0 (Kompleks ildizlar α ± iβ)"
          formula="y = e^(αx)(C₁cosβx + C₂sinβx)"
          note="Garmonik yoki so'nuvchi tebranishlar!"
          accent="amber"
        />
      </div>

      <TipBox title="Tartibni pasaytirish usullari">
        Agar tenglamada <code>y</code> qatnashmasa (<code>y&apos;&apos; = f(x, y&apos;)</code>),{' '}
        <code>y&apos; = z(x)</code> almashtirish 1-tartibli tenglama beradi. Agar <code>x</code>{' '}
        qatnashmasa (<code>y&apos;&apos; = f(y, y&apos;)</code>), <code>y&apos; = p(y)</code> va{' '}
        <code>y&apos;&apos; = p·(dp/dy)</code> qo&apos;llanadi.
      </TipBox>
    </div>
  );
}

function getSecondOrderCurve(p, q, y0 = 2, v0 = 0) {
  return solveSystemRK4(
    (_, v) => v,
    (y, v) => -p * v - q * y,
    y0,
    v0,
    8,
    0.05,
  ).map((pt) => ({ x: pt.t, y: pt.x }));
}

const VISUAL_STEPS = [
  {
    shortTitle: 'D > 0 holat',
    title: "1-holat (D > 0): y'' − y = 0 ⇒ k = ±1",
    description: 'Ildizlar haqiqiy va har xil (k₁ = 1, k₂ = −1). Grafikda eksponensial o‘sish/so‘nish ko‘rinadi.',
    render: () => (
      <OdeGraph
        xMin={0}
        xMax={5}
        yMin={-3}
        yMax={5}
        xLabel="x"
        yLabel="y"
        curves={[{ color: '#4f46e5', points: getSecondOrderCurve(0, -1, 1, -0.5) }]}
        caption="y'' − y = 0: Haqiqiy ildizlar"
      />
    ),
  },
  {
    shortTitle: 'D = 0 holat',
    title: "2-holat (D = 0): y'' + 2y' + y = 0 ⇒ k = −1",
    description: 'Ildizlar teng (k₁ = k₂ = −1). Yechim: y = (C₁ + C₂x)·e⁻ˣ tez nolga intiladi.',
    render: () => (
      <OdeGraph
        xMin={0}
        xMax={6}
        yMin={-1}
        yMax={3}
        xLabel="x"
        yLabel="y"
        curves={[{ color: '#10b981', points: getSecondOrderCurve(2, 1, 2, 1) }]}
        caption="y'' + 2y' + y = 0: Kritik so'nish"
      />
    ),
  },
  {
    shortTitle: 'D < 0 holat',
    title: "3-holat (D < 0): y'' + 0.5y' + 4y = 0 (Tebranish!)",
    description: 'Kompleks ildizlar α = −0.25, β ≈ 1.98 ⇒ So‘nuvchi sinusoida hosil bo‘ladi.',
    render: () => (
      <OdeGraph
        xMin={0}
        xMax={8}
        yMin={-3}
        yMax={3}
        xLabel="x"
        yLabel="y"
        curves={[{ color: '#ef4444', points: getSecondOrderCurve(0.5, 4, 2.5, 0) }]}
        caption="Kompleks ildizlar: So'nuvchi tebranishlar"
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "y'' + 4y = 0 tenglamaning xarakteristik tenglamasi va ildizlari qanday?",
    options: ['k² + 4 = 0 ⇒ ±2i', 'k² + 4k = 0 ⇒ 0, −4', 'k² − 4 = 0 ⇒ ±2', 'k + 4 = 0 ⇒ −4'],
    correctIndex: 0,
    explanation: 'y\'\' ga k², y ga 1 mos keladi: k² + 4 = 0 ⇒ k = ±2i (kompleks ildizlar).',
  },
  {
    question: 'Agar xarakteristik tenglama bitta karrali k = 3 ildizga ega bo‘lsa, umumiy yechim qanday?',
    options: [
      'y = C₁e^(3x) + C₂e^(−3x)',
      'y = (C₁ + C₂x)·e^(3x)',
      'y = C₁cos(3x) + C₂sin(3x)',
      'y = C₁e^(3x)',
    ],
    correctIndex: 1,
    explanation: 'D = 0 va karrali k ildizda ikkinchi mustaqil yechim x·e^(kx) ko‘rinishida olinadi.',
  },
  {
    question: "y'' = f(x, y') ko'rinishidagi tenglamada tartibni pasaytirish uchun qaysi almashtirish qilinadi?",
    options: ['y = u·x', "y' = z(x)", 'z = y²', 'x = eᵗ'],
    correctIndex: 1,
    explanation: "y' = z(x) olsak, y'' = z'(x) bo'ladi va tenglama 1-tartibli z' = f(x, z) ga aylanadi.",
  },
  {
    question: '2-tartibli DT ning umumiy yechimi nechta ixtiyoriy o‘zgarmasni o‘z ichiga oladi?',
    options: ['1 ta', '2 ta', '3 ta', '0 ta'],
    correctIndex: 1,
    explanation: 'Tartib 2 bo‘lgani uchun umumiy yechimda C₁ va C₂ (2 ta) o‘zgarmas bo‘ladi.',
  },
];

function AiTutor() {
  const [p, setP] = useState(0.6);
  const [q, setQ] = useState(4);
  const [y0, setY0] = useState(2);
  const [v0, setV0] = useState(0);

  const disc = p * p - 4 * q;
  const curve = getSecondOrderCurve(p, q, y0, v0);

  let rootStepMath = '';
  let generalFormula = '';
  let koshiMath = '';

  if (disc > 1e-6) {
    const k1 = (-p + Math.sqrt(disc)) / 2;
    const k2 = (-p - Math.sqrt(disc)) / 2;
    const c2 = (v0 - k1 * y0) / (k2 - k1);
    const c1 = y0 - c2;
    rootStepMath = `D = (${fmtNum(p)})² − 4·(${fmtNum(q)}) = ${fmtNum(disc)} > 0\nk₁ = ${fmtNum(k1)},  k₂ = ${fmtNum(k2)}`;
    generalFormula = `y = C₁·e^(${fmtNum(k1)}x) + C₂·e^(${fmtNum(k2)}x)`;
    koshiMath = `y(0) = C₁ + C₂ = ${fmtNum(y0)}\ny'(0) = ${fmtNum(k1)}C₁ + ${fmtNum(k2)}C₂ = ${fmtNum(v0)}\n⇒ C₁ = ${toFraction(c1)},  C₂ = ${toFraction(c2)}\nXususiy: y = (${toFraction(c1)})e^(${fmtNum(k1)}x) + (${toFraction(c2)})e^(${fmtNum(k2)}x)`;
  } else if (Math.abs(disc) <= 1e-6) {
    const k = -p / 2;
    const c1 = y0;
    const c2 = v0 - k * y0;
    rootStepMath = `D = 0  ⇒  Karrali ildiz: k₁ = k₂ = −(${fmtNum(p)})/2 = ${fmtNum(k)}`;
    generalFormula = `y = (C₁ + C₂x)·e^(${fmtNum(k)}x)`;
    koshiMath = `y(0) = C₁ = ${fmtNum(c1)}\ny'(0) = k·C₁ + C₂ = ${fmtNum(v0)} ⇒ C₂ = ${fmtNum(c2)}\nXususiy: y = (${fmtNum(c1)} + ${fmtNum(c2)}x)·e^(${fmtNum(k)}x)`;
  } else {
    const alpha = -p / 2;
    const beta = Math.sqrt(-disc) / 2;
    const c1 = y0;
    const c2 = (v0 - alpha * y0) / beta;
    rootStepMath = `D = (${fmtNum(p)})² − 4·(${fmtNum(q)}) = ${fmtNum(disc)} < 0 (Tebranish!)\nα = −p/2 = ${fmtNum(alpha)},  β = √|D|/2 = ${fmtNum(beta)}`;
    generalFormula = `y = e^(${fmtNum(alpha)}x)·(C₁cos(${fmtNum(beta)}x) + C₂sin(${fmtNum(beta)}x))`;
    koshiMath = `y(0) = C₁ = ${fmtNum(c1)}\ny'(0) = α·C₁ + β·C₂ = ${fmtNum(v0)} ⇒ C₂ = ${fmtNum(c2)}\nXususiy: y = e^(${fmtNum(alpha)}x)·(${fmtNum(c1)}cos(${fmtNum(beta)}x) + ${fmtNum(c2)}sin(${fmtNum(beta)}x))`;
  }

  const teachingSteps = [
    {
      title: '1-qadam: Xarakteristik kvadrat tenglamani tuzamiz',
      explanation: "y'' o'rniga k², y' o'rniga k, y o'rniga 1 qo'yamiz:",
      math: `k² + (${fmtNum(p)})·k + (${fmtNum(q)}) = 0`,
    },
    {
      title: '2-qadam: Diskriminant D va xarakteristik ildizlarni topamiz',
      math: rootStepMath,
    },
    {
      title: '3-qadam: Umumiy yechimni yozamiz',
      math: generalFormula,
    },
    {
      isCheck: true,
      title: `4-qadam: Koshi shartlaridan y(0)=${fmtNum(y0)}, y'(0)=${fmtNum(v0)} o'zgarmaslarni topamiz`,
      math: koshiMath,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2-Tartibli DT ni Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Koeffitsiyentlar va boshlang&apos;ich shartlarni o&apos;zgartiring — xarakteristik
          ildizlar, C₁, C₂ ni topish va grafik jonli ko&apos;rsatiladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <span>p = {fmtNum(p)}</span>
          <input type="range" min="-2" max="4" step="0.2" value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>q = {fmtNum(q)}</span>
          <input type="range" min="-2" max="6" step="0.5" value={q} onChange={(e) => setQ(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>y(0) = {fmtNum(y0)}</span>
          <input type="range" min="-3" max="3" step="0.5" value={y0} onChange={(e) => setY0(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>y&apos;(0) = {fmtNum(v0)}</span>
          <input type="range" min="-3" max="3" step="0.5" value={v0} onChange={(e) => setV0(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={0}
            xMax={8}
            yMin={-4}
            yMax={4}
            xLabel="x"
            yLabel="y(x)"
            curves={[{ color: '#4f46e5', points: curve }]}
            points={[{ x: 0, y: y0, label: `y(0)=${fmtNum(y0)}` }]}
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun D < 0 da javobda sin va cos paydo bo'ladi?",
            a: "Eyler formulasi e^(iβx) = cos(βx) + i·sin(βx) tufayli kompleks eksponentlar haqiqiy tebranuvchi sinus va kosinus funksiyalarga aylanadi!",
          },
        ]}
      />
    </div>
  );
}

export default function Topic12({ onSelectTopic }) {
  const topic = getTopicById(12);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="3 xil ildiz holatining grafigi" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
