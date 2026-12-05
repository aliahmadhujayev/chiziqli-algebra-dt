import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, solveODE_RK4, toLatexFrac } from '../utils/mathHelpers';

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
          tex="y' = f(x)g(y) \implies \int \frac{dy}{g(y)} = \int f(x)\,dx + C"
          note="$g(y) = 0$ bo'ladigan ildizlarni alohida tekshirish kerak (maxsus yechim yo'qolmasligi uchun)."
        />
        <FormulaCard
          title="Bir jinsli 1-tartibli DT"
          tex="y' = \varphi\!\left(\frac{y}{x}\right) \implies y = u \cdot x, \quad y' = u'x + u"
          note="$y = u(x)\cdot x$ almashtirish tenglamani $u$ va $x$ bo'yicha ajraladigan shaklga o'tkazadi!"
          accent="emerald"
        />
      </div>

      <TipBox title="Tenglama bir jinsli ekanini qanday bilamiz?">
        <RichMath text="Agar $M(x, y)\\,dx + N(x, y)\\,dy = 0$ tenglamada $x \\to tx$ va $y \\to ty$ almashtirilganda $M$ va $N$ bir xil $t^k$ darajaga ko'payib chiqsa, tenglama bir jinsli hisoblanadi." />
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Bir jinsli shakl',
    title: "1-qadam: $y' = \\frac{x + y}{x}$ tenglamani tekshirish",
    description:
      'Surat va maxrajni $x$ ga bo‘lamiz: $y\' = 1 + \\frac{y}{x}$. Tenglama faqat $\\frac{y}{x}$ nisbatiga bog‘liq — demak u bir jinsli!',
    render: () => <FormulaCard tex="y' = 1 + \frac{y}{x}" />,
  },
  {
    shortTitle: 'Almashtirish',
    title: "2-qadam: $y = ux, \\; y' = u'x + u$ almashtirish",
    description:
      "Tenglamaga qo‘yamiz: $u'x + u = 1 + u$. Har ikki tomondagi $u$ lar qisqarib ketadi:",
    render: () => <FormulaCard tex="x \frac{du}{dx} = 1 \implies du = \frac{dx}{x}" accent="emerald" />,
  },
  {
    shortTitle: 'Integrallash',
    title: '3-qadam: Integrallash va $u = \\frac{y}{x}$ ga qaytish',
    description:
      '$\\int du = \\int \\frac{dx}{x} \\implies u = \\ln|x| + C$. Endi $u = \\frac{y}{x}$ ni qaytarsak: $y = x(\\ln|x| + C)$.',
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
    question: "$y' = x^2 y$ tenglama qaysi turga kiradi?",
    options: [
      "O'zgaruvchilari ajraladigan",
      '2-tartibli tenglama',
      'To‘la differensialli (faqat)',
      'Klero tenglamasi',
    ],
    correctIndex: 0,
    explanation: "$\\frac{dy}{y} = x^2\\,dx$ ko'rinishida $x$ va $y$ larni to'liq ajratish mumkin.",
  },
  {
    question: 'Bir jinsli 1-tartibli tenglamani yechishda qanday almashtirish ishlatiladi?',
    options: ['$y = u + x$', '$y = u \\cdot x$', '$y = \\frac{u}{x^2}$', '$x = \\sin u$'],
    correctIndex: 1,
    explanation: "$y = ux$ ($u = \\frac{y}{x}$) almashtirish tenglamani o'zgaruvchilari ajraladigan shaklga keltiradi.",
  },
  {
    question: "$y = ux$ almashtirishda $y' = \\frac{dy}{dx}$ nimaga teng bo'ladi?",
    options: ["$u'$", "$u'x + u$", "$u'x - u$", '$\\frac{u}{x}$'],
    correctIndex: 1,
    explanation: "Ko'paytma hosilasi qoidasiga ko'ra $(ux)' = u'x + u$.",
  },
  {
    question: "$\\frac{dy}{y} = \\frac{dx}{x}$ tenglamaning umumiy yechimi qanday?",
    options: ['$y = x + C$', '$y = Cx$', '$y = \\frac{C}{x}$', '$y = e^x + C$'],
    correctIndex: 1,
    explanation: '$\\ln|y| = \\ln|x| + \\ln|C| \\implies y = Cx$.',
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
      title: '1-qadam: O‘zgaruvchilarni ajratamiz ($y$ ni chapga, $x$ ni o‘ngga)',
      tex: `\\frac{dy}{y} = ${fmtNum(k)}\\,\\frac{dx}{x}`,
    },
    {
      title: '2-qadam: Ikkala tomonni integrallaymiz',
      texLines: [
        `\\int \\frac{dy}{y} = ${fmtNum(k)} \\int \\frac{dx}{x}`,
        `\\ln|y| = ${fmtNum(k)}\\ln|x| + \\ln|C| \\implies y = C\\,x^{${fmtNum(k)}}`,
      ],
    },
    {
      title: `3-qadam: Koshi shartidan $y(${fmtNum(safeX0)}) = ${fmtNum(y0)}$ o'zgarmas $C$ ni topamiz`,
      texLines: [
        `${fmtNum(y0)} = C \\cdot (${fmtNum(safeX0)})^{${fmtNum(k)}} = C \\cdot ${fmtNum(x0PowK)} \\implies C = \\frac{${fmtNum(y0)}}{${fmtNum(x0PowK)}} = ${toLatexFrac(cVal)}`,
        `y(x) = \\left(${toLatexFrac(cVal)}\\right) x^{${fmtNum(k)}}`,
      ],
    },
    {
      isCheck: true,
      title: '4-qadam: Tekshiruv ($x_0$ nuqtadagi qiymat va hosila)',
      tex: `y(${fmtNum(safeX0)}) = ${fmtNum(y0)} \\; \\checkmark, \\qquad y'(${fmtNum(safeX0)}) = ${fmtNum(k)}\\cdot\\frac{${fmtNum(y0)}}{${fmtNum(safeX0)}} = ${fmtNum((k * y0) / safeX0)} \\; \\checkmark`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — O&apos;zgaruvchilari Ajraladigan DT ni Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <MathTex math="y' = k \frac{y}{x}" /> tenglama uchun <MathTex math="k" /> va boshlang&apos;ich
          shartni kiriting — integrallash va <MathTex math="C" /> ni topish bosqichlari chiqadi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <MathTex math={`k = ${fmtNum(k)}`} />
          <input type="range" min="-2" max="3" step="0.5" value={k} onChange={(e) => setK(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`x_0 = ${fmtNum(safeX0)}`} />
          <input type="range" min="0.5" max="2.5" step="0.5" value={safeX0} onChange={(e) => setX0(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`y_0 = ${fmtNum(y0)}`} />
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
            q: 'Nima uchun integrallashda $C$ o‘rniga $\\ln|C|$ yozdik?',
            a: "Ikkala tomonda $\\ln$ bo'lgani uchun o'zgarmasni ham $\\ln|C|$ deb yozsak, logarifmlar yig'indisini ko'paytmaga ($\\ln|Cx^k|$) aylantirish juda oson bo'ladi.",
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
