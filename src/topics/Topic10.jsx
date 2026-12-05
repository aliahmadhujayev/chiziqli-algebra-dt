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
      <SectionTitle>1. O‘zgaruvchilari ajraladigan tenglamalar</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        Agar 1-tartibli tenglamani bir tomonida faqat <code>y</code> va <code>dy</code>, ikkinchi
        tomonida faqat <code>x</code> va <code>dx</code> turadigan shaklga keltirish mumkin
        bo&apos;lsa, bu <strong>o&apos;zgaruvchilari ajraladigan tenglama</strong> deyiladi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="O'zgaruvchilari ajraladigan DT"
          formula="y' = f(x)·g(y)  ⇒  ∫ dy/g(y) = ∫ f(x)dx + C"
          note="g(y) = 0 bo'ladigan ildizlarni alohida tekshirish kerak (maxsus yechim yo'qolmasligi uchun)."
        />
        <FormulaCard
          title="Bir jinsli 1-tartibli DT"
          formula="y' = φ(y / x)   ⇒   y = u · x"
          note="y = u(x)·x almashtirish qilsak, y' = u'·x + u bo'lib, tenglama u va x bo'yicha ajraladigan shaklga o'tadi!"
          accent="emerald"
        />
      </div>

      <TipBox title="Tenglama bir jinsli ekanini qanday bilamiz?">
        Agar <code>M(x, y)dx + N(x, y)dy = 0</code> tenglamada <code>x → tx</code> va{' '}
        <code>y → ty</code> almashtirilganda <code>M</code> va <code>N</code> bir xil{' '}
        <code>tᵏ</code> darajaga ko&apos;payib chiqsa, tenglama <strong>bir jinsli</strong>{' '}
        hisoblanadi.
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Bir jinsli shakl',
    title: "1-qadam: y' = (x + y) / x tenglamani tekshirish",
    description:
      'Surat va maxrajni x ga bo‘lamiz: y\' = 1 + (y/x). Tenglama faqat y/x nisbatiga bog‘liq — demak u bir jinsli!',
    render: () => <FormulaCard formula="y' = 1 + (y / x)" />,
  },
  {
    shortTitle: 'Almashtirish',
    title: "2-qadam: y = u·x,  y' = u'·x + u almashtirish",
    description:
      "Tenglamaga qo‘yamiz: u'·x + u = 1 + u. Har ikki tomondagi u lar qisqarib ketadi: x · (du/dx) = 1.",
    render: () => <FormulaCard formula="x · (du / dx) = 1  ⇒  du = dx / x" accent="emerald" />,
  },
  {
    shortTitle: 'Integrallash',
    title: '3-qadam: Integrallash va u = y/x ga qaytish',
    description:
      '∫du = ∫(1/x)dx ⇒ u = ln|x| + C. Endi u = y/x ni qaytarsak: y = x·(ln|x| + C).',
    render: () => (
      <OdeGraph
        xMin={0.1}
        xMax={4}
        yMin={-2}
        yMax={5}
        slopeFn={(x, y) => (x + y) / x}
        curves={[
          { color: '#4f46e5', points: solveODE_RK4((x, y) => (x + y) / x, 1, 1, 4, 0.05) },
          { color: '#10b981', points: solveODE_RK4((x, y) => (x + y) / x, 1, 0, 4, 0.05) },
        ]}
        points={[{ x: 1, y: 1, label: 'y(1)=1 ⇒ C=1' }]}
        caption="y = x·(ln x + C) egri chiziqlari (x > 0)"
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "y' = x² · y tenglama qaysi turga kiradi?",
    options: [
      "O'zgaruvchilari ajraladigan",
      '2-tartibli tenglama',
      'To‘la differensialli (faqat)',
      'Klero tenglamasi',
    ],
    correctIndex: 0,
    explanation: "dy/y = x² dx ko'rinishida x va y larni to'liq ajratish mumkin.",
  },
  {
    question: 'Bir jinsli 1-tartibli tenglamani yechishda qanday almashtirish ishlatiladi?',
    options: ['y = u + x', 'y = u · x', 'y = u / x²', 'x = sin u'],
    correctIndex: 1,
    explanation: "y = u·x (ya'ni u = y/x) almashtirish tenglamani o'zgaruvchilari ajraladigan shaklga keltiradi.",
  },
  {
    question: "y = u·x almashtirishda y' (dy/dx) nimaga teng bo'ladi?",
    options: ["u'", "u'·x + u", "u'·x − u", 'u / x'],
    correctIndex: 1,
    explanation: "Ko'paytma hosilasi qoidasiga ko'ra (u·x)' = u'·x + u·1 = u'·x + u.",
  },
  {
    question: "dy/y = dx/x tenglamaning umumiy yechimi qanday?",
    options: ['y = x + C', 'y = C·x', 'y = C / x', 'y = eˣ + C'],
    correctIndex: 1,
    explanation: 'ln|y| = ln|x| + ln|C| ⇒ y = C·x.',
  },
];

function AiTutor() {
  const [k, setK] = useState(2);
  const [x0, setX0] = useState(1);
  const [y0, setY0] = useState(1);

  const safeX0 = Math.abs(x0) < 0.2 ? 1 : x0;
  const x0PowK = Math.pow(Math.abs(safeX0), k);
  const cVal = y0 / x0PowK;
  const fn = (x, y) => (Math.abs(x) < 0.08 ? NaN : (k * y) / x);
  const curve = solveODE_RK4(fn, safeX0, y0, 3.5, 0.04);
  const curveBack = solveODE_RK4(fn, safeX0, y0, 0.2, 0.04).reverse();

  const teachingSteps = [
    {
      title: '1-qadam: O‘zgaruvchilarni ajratamiz (y ni chapga, x ni o‘ngga)',
      explanation: "dy/dx = k·(y/x) tenglamaning ikkala tomonini y ga bo'lib, dx ga ko'paytiramiz:",
      math: `dy / y = (${fmtNum(k)} / x) · dx`,
    },
    {
      title: '2-qadam: Ikkala tomonni integrallaymiz',
      math: `∫ (1/y) dy = ${fmtNum(k)} · ∫ (1/x) dx\nln|y| = ${fmtNum(k)} · ln|x| + ln|C| = ln(|C| · x^${fmtNum(k)})\n⇒ Umumiy yechim: y = C · x^${fmtNum(k)}`,
    },
    {
      title: `3-qadam: Koshi shartidan y(${fmtNum(safeX0)}) = ${fmtNum(y0)} o'zgarmas C ni topamiz`,
      math: `${fmtNum(y0)} = C · (${fmtNum(safeX0)})^${fmtNum(k)} = C · ${fmtNum(x0PowK)}\n⇒ C = ${fmtNum(y0)} / ${fmtNum(x0PowK)} = ${toFraction(cVal)}\nXususiy yechim: y(x) = (${toFraction(cVal)}) · x^${fmtNum(k)}`,
    },
    {
      isCheck: true,
      title: '4-qadam: Tekshiruv (x₀ nuqtadagi qiymat va hosila)',
      math: `y(${fmtNum(safeX0)}) = (${toFraction(cVal)})·(${fmtNum(safeX0)})^${fmtNum(k)} = ${fmtNum(y0)} ✓\ny'(${fmtNum(safeX0)}) = ${fmtNum((k * y0) / safeX0)} = k·y₀/x₀ ✓`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — O&apos;zgaruvchilari Ajraladigan DT ni Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <code>y&apos; = k · (y / x)</code> tenglama uchun <code>k</code> va boshlang&apos;ich
          shartni kiriting — integrallash va C ni topish bosqichlari chiqadi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <span>k = {fmtNum(k)}</span>
          <input type="range" min="-2" max="3" step="0.5" value={k} onChange={(e) => setK(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>x₀ = {fmtNum(safeX0)}</span>
          <input type="range" min="0.5" max="2.5" step="0.5" value={safeX0} onChange={(e) => setX0(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>y₀ = {fmtNum(y0)}</span>
          <input type="range" min="-2" max="3" step="0.5" value={y0} onChange={(e) => setY0(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={0}
            xMax={3.5}
            yMin={-3}
            yMax={5}
            slopeFn={fn}
            curves={[{ color: '#4f46e5', points: [...curveBack.slice(0, -1), ...curve] }]}
            points={[{ x: safeX0, y: y0, label: `(${fmtNum(safeX0)}, ${fmtNum(y0)})` }]}
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: 'Nima uchun integrallashda C o‘rniga ln|C| yozdik?',
            a: "Ikkala tomonda ln bo'lgani uchun o'zgarmasni ham ln|C| deb yozsak, logarifmlar yig'indisini ko'paytmaga (ln|C·xᵏ|) aylantirish va javobni chiroyli yozish juda oson bo'ladi.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic10({ onSelectTopic }) {
  const topic = getTopicById(10);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Bir jinsli DT yechish qadamlari" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
