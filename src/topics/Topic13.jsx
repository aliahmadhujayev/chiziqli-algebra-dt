import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, solveODE_RK4, toFraction } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>To‘la differensialli tenglama nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <code>P(x, y)dx + Q(x, y)dy = 0</code> ko&apos;rinishidagi tenglamaning chap tomoni biror{' '}
        <code>U(x, y)</code> funksiyaning to&apos;la differensiali bo&apos;lsa (<code>dU = Pdx + Qdy</code>),
        bu <strong>to&apos;la differensialli tenglama</strong> deyiladi. Shunda umumiy yechim darhol{' '}
        <strong>U(x, y) = C</strong> ko&apos;rinishda yoziladi!
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="To'la differensial sharti (Eyler sharti)"
          formula="∂P / ∂y = ∂Q / ∂x"
          note="P ni y bo'yicha, Q ni x bo'yicha xususiy hosila olib tengligini tekshiramiz."
        />
        <FormulaCard
          title="Potensial U(x, y) ni tiklash"
          formula="U(x, y) = ∫ P(x, y)dx + φ(y),   ∂U/∂y = Q"
          note="x bo'yicha integrallab, noma'lum φ(y) ni ∂U/∂y = Q tenglikdan topamiz."
          accent="emerald"
        />
      </div>

      <TipBox title="Integrallovchi ko'paytuvchi">
        Agar <code>∂P/∂y ≠ ∂Q/∂x</code> bo&apos;lsa, tenglamaning ikkala tomonini maxsus{' '}
        <code>μ(x, y)</code> (<strong>integrallovchi ko&apos;paytuvchi</strong>) ga ko&apos;paytirib,
        to&apos;la differensialli tenglamaga aylantirish mumkin.
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Shartni tekshirish',
    title: '1-qadam: (2xy + 3)dx + (x² + 4y)dy = 0 uchun ∂P/∂y = ∂Q/∂x',
    description:
      'P = 2xy + 3 ⇒ ∂P/∂y = 2x. Q = x² + 4y ⇒ ∂Q/∂x = 2x. Ikkalasi teng — demak to‘la differensialli!',
    render: () => <FormulaCard formula="∂P/∂y = 2x  =  ∂Q/∂x = 2x  ✓" accent="emerald" />,
  },
  {
    shortTitle: 'x bo‘yicha integral',
    title: '2-qadam: U(x, y) = ∫(2xy + 3)dx + φ(y)',
    description: 'y ni o‘zgarmas deb olib x bo‘yicha integrallaymiz: U(x, y) = x²y + 3x + φ(y).',
    render: () => <FormulaCard formula="U(x, y) = x²y + 3x + φ(y)" />,
  },
  {
    shortTitle: 'φ(y) ni topish',
    title: '3-qadam: ∂U/∂y = Q(x, y) tenglikdan φ(y) ni topish',
    description:
      "∂U/∂y = x² + φ'(y) = x² + 4y ⇒ φ'(y) = 4y ⇒ φ(y) = 2y². Umumiy yechim: x²y + 3x + 2y² = C.",
    render: () => (
      <OdeGraph
        xMin={-3}
        xMax={3}
        yMin={-3}
        yMax={3}
        slopeFn={(x, y) => {
          const den = x * x + 4 * y;
          return Math.abs(den) < 0.15 ? NaN : -(2 * x * y + 3) / den;
        }}
        curves={[
          {
            color: '#4f46e5',
            points: solveODE_RK4(
              (x, y) => (Math.abs(x * x + 4 * y) < 0.15 ? NaN : -(2 * x * y + 3) / (x * x + 4 * y)),
              0,
              1,
              2.5,
              0.04,
            ),
          },
        ]}
        points={[{ x: 0, y: 1, label: '(0, 1) ⇒ C=2' }]}
        caption="x²y + 3x + 2y² = C daraja chizig'i va yo'nalish maydoni"
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: 'P(x,y)dx + Q(x,y)dy = 0 tenglamaning to‘la differensialli bo‘lish sharti qaysi?',
    options: ['P = Q', '∂P/∂x = ∂Q/∂y', '∂P/∂y = ∂Q/∂x', 'P·Q = 1'],
    correctIndex: 2,
    explanation: 'Eyler shartiga ko‘ra P ning y bo‘yicha hosilasi Q ning x bo‘yicha hosilasiga teng bo‘lishi kerak.',
  },
  {
    question: '(3x² + y)dx + (x − 2y)dy = 0 tenglama to‘la differensiallimi?',
    options: [
      'Ha, chunki ∂P/∂y = 1 va ∂Q/∂x = 1',
      'Yo‘q, chunki 3x² ≠ −2y',
      'Faqat x = 0 da',
      'Aniqlab bo‘lmaydi',
    ],
    correctIndex: 0,
    explanation: '∂(3x² + y)/∂y = 1 va ∂(x − 2y)/∂x = 1. Teng bo‘lgani uchun ha, to‘la differensialli!',
  },
  {
    question: 'To‘la differensialli tenglamaning umumiy yechimi qanday ko‘rinishda bo‘ladi?',
    options: ['U(x, y) = C', 'y = C·x', 'P(x, y) = 0', 'Q(x, y) = C'],
    correctIndex: 0,
    explanation: 'dU = 0 bo‘lgani uchun U(x, y) = const (C) uning umumiy integralidir.',
  },
  {
    question: 'Agar ∂P/∂y ≠ ∂Q/∂x bo‘lsa, tenglamani qanday qilib to‘la differensialliga keltiramiz?',
    options: [
      'Differensiallab',
      'Integrallovchi ko‘paytuvchi μ ga ko‘paytirib',
      'Tartibini oshirib',
      'Kramer qoidasini qo‘llab',
    ],
    correctIndex: 1,
    explanation: 'μ(x, y) integrallovchi ko‘paytuvchiga ko‘paytirish shartni qanoatlantiradi.',
  },
];

function AiTutor() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const [d, setD] = useState(-2);

  const isExact = Math.abs(b - c) < 1e-9;
  const slopeFn = (x, y) => {
    const den = c * x + d * y;
    return Math.abs(den) < 0.12 ? NaN : -(a * x + b * y) / den;
  };
  const curve = solveODE_RK4(slopeFn, 1, 1, 3, 0.04);

  const teachingSteps = [
    {
      title: '1-qadam: Eyler shartini (∂P/∂y = ∂Q/∂x) tekshiramiz',
      explanation: isExact
        ? 'Ikkala xususiy hosila teng chiqdi — demak bu to‘la differensialli tenglama!'
        : `∂P/∂y = ${fmtNum(b)} va ∂Q/∂x = ${fmtNum(c)} teng emas! To'la differensialli bo'lishi uchun b = c bo'lishi shart.`,
      math: `P(x, y) = ${fmtNum(a)}x + ${fmtNum(b)}y  ⇒  ∂P/∂y = ${fmtNum(b)}\nQ(x, y) = ${fmtNum(c)}x + ${fmtNum(d)}y  ⇒  ∂Q/∂x = ${fmtNum(c)}`,
    },
  ];

  if (isExact) {
    teachingSteps.push({
      title: '2-qadam: P(x, y) ni x bo‘yicha integrallaymiz (y — o‘zgarmas)',
      math: `U(x, y) = ∫(${fmtNum(a)}x + ${fmtNum(b)}y)dx + φ(y) = (${toFraction(a / 2)})x² + (${fmtNum(b)})xy + φ(y)`,
    });
    teachingSteps.push({
      title: "3-qadam: U ni y bo'yicha differensiallab Q ga tenglaymiz (φ(y) ni topish)",
      math: `∂U/∂y = (${fmtNum(b)})x + φ'(y) = ${fmtNum(c)}x + ${fmtNum(d)}y\n⇒ φ'(y) = ${fmtNum(d)}y  ⇒  φ(y) = (${toFraction(d / 2)})y²`,
    });
    teachingSteps.push({
      isCheck: true,
      title: '4-qadam: Umumiy integral U(x, y) = C',
      math: `(${toFraction(a / 2)})x² + (${fmtNum(b)})xy + (${toFraction(d / 2)})y² = C\nTekshiruv: ∂U/∂x = ${fmtNum(a)}x + ${fmtNum(b)}y = P ✓,  ∂U/∂y = ${fmtNum(b)}x + ${fmtNum(d)}y = Q ✓`,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — To&apos;la Differensialli Tenglamani Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <code>(a·x + b·y)dx + (c·x + d·y)dy = 0</code> koeffitsiyentlarini kiriting — Eyler sharti
          va potensial U(x, y) ni tiklash bosqichlari ko&apos;rsatiladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40">
        {[
          { label: 'a', val: a, set: setA },
          { label: 'b (∂P/∂y)', val: b, set: setB },
          { label: 'c (∂Q/∂x)', val: c, set: setC },
          { label: 'd', val: d, set: setD },
        ].map((item) => (
          <label key={item.label} className="text-sm font-bold">
            <span>{item.label} =</span>
            <input
              type="number"
              value={item.val}
              onChange={(e) => item.set(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={-3}
            xMax={3}
            yMin={-3}
            yMax={3}
            slopeFn={slopeFn}
            curves={[{ color: '#4f46e5', points: curve }]}
            points={[{ x: 1, y: 1, label: '(1, 1)' }]}
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "P ni integrallaganda nima uchun o'zgarmas C emas, φ(y) funksiya qo'shamiz?",
            a: "Chunki biz faqat x bo'yicha integralladik — y ga bog'liq har qanday funksiya x bo'yicha hosilada nolga aylanib ketadi!",
          },
        ]}
      />
    </div>
  );
}

export default function Topic13({ onSelectTopic }) {
  const topic = getTopicById(13);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="To'la differensialli tenglama yechish" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
