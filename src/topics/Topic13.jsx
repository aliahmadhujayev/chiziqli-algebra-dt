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
      <SectionTitle>To‘la differensialli tenglama nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="$P(x, y)\,dx + Q(x, y)\,dy = 0$ ko'rinishidagi tenglamaning chap tomoni biror $U(x, y)$ funksiyaning to'la differensiali bo'lsa ($dU = P\,dx + Q\,dy$), bu to'la differensialli tenglama deyiladi. Shunda umumiy yechim darhol $U(x, y) = C$ ko'rinishda yoziladi!" />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="To'la differensial sharti (Eyler sharti)"
          tex="\frac{\partial P}{\partial y} = \frac{\partial Q}{\partial x}"
          note="$P$ ni $y$ bo'yicha, $Q$ ni $x$ bo'yicha xususiy hosila olib tengligini tekshiramiz."
        />
        <FormulaCard
          title="Potensial $U(x, y)$ ni tiklash"
          tex="U(x, y) = \int P(x, y)\,dx + \varphi(y), \qquad \frac{\partial U}{\partial y} = Q"
          note="$x$ bo'yicha integrallab, noma'lum $\varphi(y)$ ni $\frac{\partial U}{\partial y} = Q$ tenglikdan topamiz."
          accent="emerald"
        />
      </div>

      <TipBox title="Integrallovchi ko'paytuvchi">
        <RichMath text="Agar $\frac{\partial P}{\partial y} \neq \frac{\partial Q}{\partial x}$ bo'lsa, tenglamaning ikkala tomonini maxsus $\mu(x, y)$ (integrallovchi ko'paytuvchi) ga ko'paytirib, to'la differensialli tenglamaga aylantirish mumkin." />
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Shartni tekshirish',
    title: '1-qadam: $(2xy + 3)\\,dx + (x^2 + 4y)\\,dy = 0$ uchun $\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$',
    description:
      '$P = 2xy + 3 \\implies \\frac{\\partial P}{\\partial y} = 2x$. $Q = x^2 + 4y \\implies \\frac{\\partial Q}{\\partial x} = 2x$. Ikkalasi teng — demak to‘la differensialli!',
    render: () => <FormulaCard tex="\frac{\partial P}{\partial y} = 2x = \frac{\partial Q}{\partial x} \;\checkmark" accent="emerald" />,
  },
  {
    shortTitle: '$x$ bo‘yicha integral',
    title: '2-qadam: $U(x, y) = \\int (2xy + 3)\\,dx + \\varphi(y)$',
    description: '$y$ ni o‘zgarmas deb olib $x$ bo‘yicha integrallaymiz:',
    render: () => <FormulaCard tex="U(x, y) = x^2 y + 3x + \varphi(y)" />,
  },
  {
    shortTitle: '$\\varphi(y)$ ni topish',
    title: '3-qadam: $\\frac{\\partial U}{\\partial y} = Q(x, y)$ tenglikdan $\\varphi(y)$ ni topish',
    description:
      "$\\frac{\\partial U}{\\partial y} = x^2 + \\varphi'(y) = x^2 + 4y \\implies \\varphi'(y) = 4y \\implies \\varphi(y) = 2y^2$. Umumiy yechim: $x^2 y + 3x + 2y^2 = C$.",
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
    question: '$P(x,y)\\,dx + Q(x,y)\\,dy = 0$ tenglamaning to‘la differensialli bo‘lish sharti qaysi?',
    options: ['$P = Q$', '$\\frac{\\partial P}{\\partial x} = \\frac{\\partial Q}{\\partial y}$', '$\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$', '$P \\cdot Q = 1$'],
    correctIndex: 2,
    explanation: 'Eyler shartiga ko‘ra $\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$ bajarilishi kerak.',
  },
  {
    question: '$(3x^2 + y)\\,dx + (x - 2y)\\,dy = 0$ tenglama to‘la differensiallimi?',
    options: [
      'Ha, chunki $\\frac{\\partial P}{\\partial y} = 1$ va $\\frac{\\partial Q}{\\partial x} = 1$',
      'Yo‘q, chunki $3x^2 \\neq -2y$',
      'Faqat $x = 0$ da',
      'Aniqlab bo‘lmaydi',
    ],
    correctIndex: 0,
    explanation: '$\\frac{\\partial(3x^2 + y)}{\\partial y} = 1$ va $\\frac{\\partial(x - 2y)}{\\partial x} = 1$. Teng bo‘lgani uchun ha, to‘la differensialli!',
  },
  {
    question: 'To‘la differensialli tenglamaning umumiy yechimi qanday ko‘rinishda bo‘ladi?',
    options: ['$U(x, y) = C$', '$y = Cx$', '$P(x, y) = 0$', '$Q(x, y) = C$'],
    correctIndex: 0,
    explanation: '$dU = 0$ bo‘lgani uchun $U(x, y) = C$ uning umumiy integralidir.',
  },
  {
    question: 'Agar $\\frac{\\partial P}{\\partial y} \\neq \\frac{\\partial Q}{\\partial x}$ bo‘lsa, tenglamani qanday qilib to‘la differensialliga keltiramiz?',
    options: [
      'Differensiallab',
      'Integrallovchi ko‘paytuvchi $\\mu$ ga ko‘paytirib',
      'Tartibini oshirib',
      'Kramer qoidasini qo‘llab',
    ],
    correctIndex: 1,
    explanation: '$\\mu(x, y)$ integrallovchi ko‘paytuvchiga ko‘paytirish shartni qanoatlantiradi.',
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
      title: '1-qadam: Eyler shartini ($\\frac{\\partial P}{\\partial y} = \\frac{\\partial Q}{\\partial x}$) tekshiramiz',
      explanation: isExact
        ? 'Ikkala xususiy hosila teng chiqdi — demak bu to‘la differensialli tenglama!'
        : `$\\frac{\\partial P}{\\partial y} = ${fmtNum(b)}$ va $\\frac{\\partial Q}{\\partial x} = ${fmtNum(c)}$ teng emas! To'la differensialli bo'lishi uchun $b = c$ bo'lishi shart.`,
      texLines: [
        `P(x, y) = ${fmtNum(a)}x + (${fmtNum(b)})y \\implies \\frac{\\partial P}{\\partial y} = ${fmtNum(b)}`,
        `Q(x, y) = ${fmtNum(c)}x + (${fmtNum(d)})y \\implies \\frac{\\partial Q}{\\partial x} = ${fmtNum(c)}`,
      ],
    },
  ];

  if (isExact) {
    teachingSteps.push({
      title: '2-qadam: $P(x, y)$ ni $x$ bo‘yicha integrallaymiz ($y$ — o‘zgarmas)',
      tex: `U(x, y) = \\int (${fmtNum(a)}x + (${fmtNum(b)})y)\\,dx + \\varphi(y) = \\left(${toLatexFrac(a / 2)}\\right)x^2 + (${fmtNum(b)})xy + \\varphi(y)`,
    });
    teachingSteps.push({
      title: '3-qadam: $U$ ni $y$ bo‘yicha differensiallab $Q$ ga tenglaymiz',
      tex: `\\frac{\\partial U}{\\partial y} = (${fmtNum(b)})x + \\varphi'(y) = ${fmtNum(c)}x + (${fmtNum(d)})y \\implies \\varphi'(y) = ${fmtNum(d)}y \\implies \\varphi(y) = \\left(${toLatexFrac(d / 2)}\\right)y^2`,
    });
    teachingSteps.push({
      isCheck: true,
      title: '4-qadam: Umumiy integral $U(x, y) = C$ va tekshiruv',
      texLines: [
        `\\left(${toLatexFrac(a / 2)}\\right)x^2 + (${fmtNum(b)})xy + \\left(${toLatexFrac(d / 2)}\\right)y^2 = C`,
        `\\frac{\\partial U}{\\partial x} = P \\; \\checkmark, \\qquad \\frac{\\partial U}{\\partial y} = Q \\; \\checkmark`,
      ],
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — To&apos;la Differensialli Tenglamani Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <MathTex math="(ax + by)\,dx + (cx + dy)\,dy = 0" /> koeffitsiyentlarini kiriting — Eyler
          sharti va potensial <MathTex math="U(x, y)" /> ni tiklash bosqichlari matematik yozuvda
          ko&apos;rsatiladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40">
        {[
          { label: '$a$', val: a, set: setA },
          { label: '$b = \\frac{\\partial P}{\\partial y}$', val: b, set: setB },
          { label: '$c = \\frac{\\partial Q}{\\partial x}$', val: c, set: setC },
          { label: '$d$', val: d, set: setD },
        ].map((item) => (
          <label key={item.label} className="text-sm font-bold">
            <RichMath text={`${item.label} =`} />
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
            q: "$P$ ni integrallaganda nima uchun o'zgarmas $C$ emas, $\\varphi(y)$ funksiya qo'shamiz?",
            a: "Chunki biz faqat $x$ bo'yicha integralladik — $y$ ga bog'liq har qanday funksiya $x$ bo'yicha hosilada nolga aylanib ketadi!",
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
