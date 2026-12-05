import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, toFraction } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Hosilaga nisbatan yechilmagan tenglamalar</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        Ba&apos;zan tenglama <code>y&apos; = f(x, y)</code> shaklda emas, balki{' '}
        <strong>F(x, y, y&apos;) = 0</strong> (masalan, <code>(y&apos;)²</code> yoki{' '}
        <code>sin(y&apos;)</code>) ko&apos;rinishida beriladi. Bunday hollarda{' '}
        <strong>y&apos; = p</strong> parametrini kiritish usuli qo&apos;llanadi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Klero tenglamasi"
          formula="y = x · y' + ψ(y')   ⇒   y = C·x + ψ(C)"
          note="Umumiy yechim — to'g'ri chiziqlar oilasi. Shuningdek, ularni o'rab turuvchi maxsus yechim (o'rama egri chiziq) ham mavjud!"
        />
        <FormulaCard
          title="Lagranj tenglamasi"
          formula="y = x · φ(y') + ψ(y')"
          note="y' = p deb olib, x bo'yicha differensiallash orqali x(p) ga nisbatan chiziqli tenglamaga keltiriladi."
          accent="emerald"
        />
      </div>

      <TipBox title="Maxsus yechim (o'rama egri chiziq) nima?">
        Klero tenglamasining barcha umumiy yechim to&apos;g&apos;ri chiziqlariga har bir nuqtada
        urinma bo&apos;lib o&apos;tuvchi egri chiziq <strong>maxsus yechim</strong> deyiladi. Uni
        topish uchun <code>x + ψ&apos;(p) = 0</code> tenglamadan <code>p</code> ni yo&apos;qotish
        yetarli!
      </TipBox>
    </div>
  );
}

function makeLine(c, a = -1) {
  return [
    { x: -4, y: c * -4 + a * c * c },
    { x: 4, y: c * 4 + a * c * c },
  ];
}

function makeParabola(a = -1) {
  const pts = [];
  for (let x = -4; x <= 4.01; x += 0.2) {
    pts.push({ x, y: -(x * x) / (4 * a) });
  }
  return pts;
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Parametr kiritish',
    title: "1-qadam: y = x·y' − (y')² Klero tenglamasida y' = p qo'yish",
    description:
      "y = x·p − p² ni x bo'yicha differensiallaymiz (dy/dx = p): p = p + (x − 2p)·(dp/dx) ⇒ (x − 2p)·(dp/dx) = 0.",
    render: () => <FormulaCard formula="(x − 2p) · (dp / dx) = 0" />,
  },
  {
    shortTitle: 'To‘g‘ri chiziqlar oilasi',
    title: '2-qadam: dp/dx = 0 ⇒ p = C ⇒ y = C·x − C²',
    description: 'Turli C = −1, 0, 1, 2 qiymatlar to‘g‘ri chiziqlar oilasini hosil qiladi.',
    render: () => (
      <OdeGraph
        xMin={-4}
        xMax={4}
        yMin={-3}
        yMax={5}
        curves={[-1.5, -0.5, 0.5, 1.5].map((c) => ({
          color: '#94a3b8',
          dashed: true,
          points: makeLine(c, -1),
        }))}
        caption="y = C·x − C² umumiy yechim to'g'ri chiziqlari"
      />
    ),
  },
  {
    shortTitle: 'Maxsus yechim (o‘rama)',
    title: '3-qadam: x − 2p = 0 ⇒ p = x/2 ⇒ y = x² / 4',
    description:
      'Qizil parabola barcha to‘g‘ri chiziqlarga urinma bo‘lib o‘tadi — bu Klero tenglamasining maxsus yechimi!',
    render: () => (
      <OdeGraph
        xMin={-4}
        xMax={4}
        yMin={-3}
        yMax={5}
        curves={[
          ...[-1.5, -0.5, 0.5, 1.5].map((c) => ({
            color: '#94a3b8',
            dashed: true,
            points: makeLine(c, -1),
          })),
          { color: '#ef4444', strokeWidth: 3.2, points: makeParabola(-1) },
        ]}
        caption="Qizil parabola y = x²/4 — to'g'ri chiziqlar oilasining o'rama chizig'i"
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "y = x·y' + (y')³ tenglama qaysi turga kiradi?",
    options: ['Bernulli tenglamasi', 'Klero tenglamasi', 'Chiziqli bir jinsli', 'To‘la differensialli'],
    correctIndex: 1,
    explanation: 'y = x·y\' + ψ(y\') ko‘rinishidagi tenglama — Klero tenglamasi.',
  },
  {
    question: "y = x·y' + cos(y') Klero tenglamasining umumiy yechimi qanday yoziladi?",
    options: ['y = C·x + cos(C)', 'y = x² + C', 'y = C·cos(x)', 'y = sin(x) + C'],
    correctIndex: 0,
    explanation: "Klero tenglamasida umumiy yechimni olish uchun shunchaki y' o'rniga C qo'yiladi: y = C·x + ψ(C).",
  },
  {
    question: 'Klero tenglamasining maxsus yechimi geometrik jihatdan nimani anglatadi?',
    options: [
      'Faqat koordinata boshini',
      'Umumiy yechim to‘g‘ri chiziqlarini o‘rab turuvchi urinma egri chiziqni',
      'Gorizontal asimptotani',
      'Nol yechimni',
    ],
    correctIndex: 1,
    explanation: "Maxsus yechim umumiy yechim to'g'ri chiziqlar oilasining o'ramasidir (envelope).",
  },
  {
    question: "F(x, y, y') = 0 tenglamani yechishda parametr kiritish usuli nimadan iborat?",
    options: ["y' = p deb belgilashdan", 'y = 0 qo‘yishdan', 'x = y deb olishdan', 'Determinant tuzishdan'],
    correctIndex: 0,
    explanation: "Hosilani p = y' (dy = p·dx) deb belgilab, tenglama parametrli ko'rinishda yechiladi.",
  },
];

function AiTutor() {
  const [a, setA] = useState(-1);
  const [cParam, setCParam] = useState(1);

  const safeA = Math.abs(a) < 0.2 ? -1 : a;
  const tangentX = -2 * safeA * cParam;
  const tangentY = cParam * tangentX + safeA * cParam * cParam;

  const teachingSteps = [
    {
      title: "1-qadam: y' = p deb belgilab x bo'yicha differensiallaymiz",
      explanation: "dy/dx = p ekanini eslab, tenglamaning har ikki tomonidan x bo'yicha hosila olamiz:",
      math: `y = x·p + (${fmtNum(safeA)})·p²\np = p + (x + (${fmtNum(2 * safeA)})p) · (dp/dx)\n⇒ (x + (${fmtNum(2 * safeA)})p) · (dp/dx) = 0`,
    },
    {
      title: "2-qadam: Birinchi ko'paytuvchi dp/dx = 0 ⇒ Umumiy yechim",
      explanation: "dp/dx = 0 dan p = C (o'zgarmas) kelib chiqadi — bu to'g'ri chiziqlar oilasi:",
      math: `Umumiy yechim: y = C·x + (${fmtNum(safeA)})·C²\nC = ${fmtNum(cParam)} da: y = ${fmtNum(cParam)}x + (${fmtNum(safeA * cParam * cParam)})`,
    },
    {
      title: "3-qadam: Ikkinchi ko'paytuvchi = 0 ⇒ Maxsus yechim (o'rama egri chiziq)",
      explanation: `x + (${fmtNum(2 * safeA)})p = 0 dan p ni x orqali topib tenglamaga qo'yamiz:`,
      math: `p = −x / (${fmtNum(2 * safeA)}) = (${toFraction(-1 / (2 * safeA))})x\ny = x·p + (${fmtNum(safeA)})·p² = −x² / (${fmtNum(4 * safeA)}) = (${toFraction(-1 / (4 * safeA))})x²`,
    },
    {
      isCheck: true,
      title: `4-qadam: Urinish nuqtasi tekshiruvi (C = ${fmtNum(cParam)})`,
      math: `x = ${fmtNum(tangentX)} da chiziq ham, parabola ham y = ${fmtNum(tangentY)} dan o'tadi ✓`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Klero Tenglamasini Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <code>a</code> koeffitsiyentini va <code>C</code> parametrini suring — umumiy to&apos;g&apos;ri
          chiziqlar va o&apos;rama parabola qanday topilishi tushuntiriladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <span>a = {fmtNum(safeA)}</span>
          <input type="range" min="-2" max="2" step="0.5" value={safeA} onChange={(e) => setA(Number(e.target.value) || -1)} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>Tanlangan C = {fmtNum(cParam)}</span>
          <input type="range" min="-2" max="2" step="0.25" value={cParam} onChange={(e) => setCParam(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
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
            yMax={5}
            curves={[
              ...[-1.5, -0.5, 0.5, 1.5].map((c) => ({
                color: '#cbd5e1',
                dashed: true,
                points: makeLine(c, safeA),
              })),
              { color: '#ef4444', strokeWidth: 3, points: makeParabola(safeA) },
              { color: '#4f46e5', strokeWidth: 2.8, points: makeLine(cParam, safeA) },
            ]}
            points={[{ x: tangentX, y: tangentY, label: 'Urinish', color: '#10b981' }]}
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun maxsus yechim umumiy yechimdan C ni tanlab olinmaydi?",
            a: "Maxsus yechimning har bir nuqtasida egri chiziqqa turlicha C qiymatli to'g'ri chiziqlar urinadi. Shu bois u oilaga kirmaydi, lekin tenglamaning haqiqiy yechimi bo'lib qoladi!",
          },
        ]}
      />
    </div>
  );
}

export default function Topic14({ onSelectTopic }) {
  const topic = getTopicById(14);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Klero tenglamasi va o'rama egri chiziq" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
