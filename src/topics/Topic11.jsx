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
      <SectionTitle>Birinchi tartibli chiziqli differensial tenglama</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Noma'lum funksiya $y$ va uning birinchi hosilasi $y'$ faqat $1$-darajada qatnashadigan tenglama chiziqli deyiladi:" />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Chiziqli 1-tartibli DT (Bernulli usuli)"
          tex="y' + P(x)y = Q(x) \implies y = u(x) \cdot v(x)"
          note="$y' = u'v + uv'$ qo'yilib, avval $v' + P(x)v = 0$ dan $v$, keyin $u'v = Q(x)$ dan $u$ topiladi."
        />
        <FormulaCard
          title="Bernulli tenglamasi"
          tex="y' + P(x)y = Q(x)y^n \quad (n \neq 0, 1)"
          note="$z = y^{1-n}$ almashtirish kiritilsa, $z$ ga nisbatan chiziqli tenglama hosil bo'ladi!"
          accent="emerald"
        />
      </div>

      <TipBox title="Variatsiya (Lagranj) usuli">
        <RichMath text="Avval o'ng tomonini nol deb ($y' + P(x)y = 0$) $y = C e^{-\\int P(x)\\,dx}$ topiladi, so'ng o'zgarmas $C$ ni $C(x)$ funksiya deb olib tenglamaga qo'yiladi." />
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: '$y = u\\cdot v$ qo‘yish',
    title: "1-qadam: $y' + y = e^x$ tenglamasida $y = u\\cdot v$ almashtirish",
    description: "$y' = u'v + uv'$ ni qo‘yib, $u$ bo‘yicha guruhlaymiz:",
    render: () => <FormulaCard tex="u'v + u(v' + v) = e^x" />,
  },
  {
    shortTitle: '$v$ ni topish',
    title: "2-qadam: Qavs ichini nolga tenglashtiramiz: $v' + v = 0$",
    description: '$\\frac{dv}{v} = -dx \\implies \\ln|v| = -x \\implies$ xususiy yechim sifatida $v(x) = e^{-x}$ tanlaymiz.',
    render: () => <FormulaCard tex="v(x) = e^{-x}" accent="emerald" />,
  },
  {
    shortTitle: '$u$ ni topish',
    title: "3-qadam: $u' e^{-x} = e^x$ dan $u(x)$ ni topamiz",
    description:
      "$u' = e^{2x} \\implies u = \\frac{1}{2}e^{2x} + C$. Yakuniy yechim: $y = u\\cdot v = \\frac{1}{2}e^x + C e^{-x}$.",
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={2.5}
        yMin={-2}
        yMax={5}
        slopeFn={(x, y) => Math.exp(x) - y}
        curves={[
          { color: '#4f46e5', points: solveODE_RK4((x, y) => Math.exp(x) - y, 0, 1.5, 2.5, 0.04) },
          { color: '#10b981', points: solveODE_RK4((x, y) => Math.exp(x) - y, 0, 0.5, 2.5, 0.04) },
        ]}
        points={[{ x: 0, y: 1.5, label: 'y(0)=1.5 (C=1)' }]}
        caption="y = 0.5·eˣ + C·e⁻ˣ yechimlar oilasi"
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "Bernulli usulida $y' + P(x)y = Q(x)$ ni yechish uchun qanday almashtirish qilinadi?",
    options: ['$y = u + v$', '$y = u \\cdot v$', '$y = \\frac{u}{x}$', '$y = Cx$'],
    correctIndex: 1,
    explanation: 'Bernulli usulida noma’lum funksiya $y = u(x)\\cdot v(x)$ ko‘paytma shaklida izlanadi.',
  },
  {
    question: "$y' + 2xy = xy^3$ Bernulli tenglamasini chiziqliga keltirish uchun qaysi almashtirish qilinadi?",
    options: ['$z = y^2$', '$z = y^{-2} = \\frac{1}{y^2}$', '$z = y^3$', '$z = yx$'],
    correctIndex: 1,
    explanation: '$n = 3$ bo‘lgani uchun $z = y^{1-n} = y^{1-3} = y^{-2}$ almashtirish chiziqli tenglama beradi.',
  },
  {
    question: 'Qaysi tenglama 1-tartibli chiziqli tenglama EMAS?',
    options: ["$y' + xy = \\sin x$", "$y' - \\frac{y}{x} = x^2$", "$y' + y^2 = x$", "$y' = 3y + 1$"],
    correctIndex: 2,
    explanation: "$y^2$ chiziqli emas ($2$-daraja), shuning uchun $y' + y^2 = x$ chiziqli tenglama emas.",
  },
  {
    question: "Chiziqli bir jinsli ($Q(x)=0$) tenglama $y' + P(x)y = 0$ ning umumiy yechimi qanday?",
    options: ['$y = C e^{-\\int P(x)\\,dx}$', '$y = C \\int P(x)\\,dx$', '$y = P(x) + C$', '$y = \\frac{C}{P(x)}$'],
    correctIndex: 0,
    explanation: "$\\frac{dy}{y} = -P(x)\\,dx$ integrallanganda $y = C e^{-\\int P(x)\\,dx}$ hosil bo'ladi.",
  },
];

function AiTutor() {
  const [p, setP] = useState(1);
  const [q, setQ] = useState(2);
  const [y0, setY0] = useState(0);

  const fn = (_, y) => q - p * y;
  const curveRight = solveODE_RK4(fn, 0, y0, 3.5, 0.04);
  const curveLeft = solveODE_RK4(fn, 0, y0, -2, 0.04).reverse();

  const hasP = Math.abs(p) > 1e-6;
  const steady = hasP ? q / p : null;
  const cVal = hasP ? y0 - steady : y0;

  const teachingSteps = [
    {
      title: '1-qadam: Bernulli usulida $y = u\\cdot v$ almashtirish qilamiz',
      tex: `u'v + u\\big(v' + (${fmtNum(p)})v\\big) = ${fmtNum(q)}`,
    },
    {
      title: `2-qadam: $v' + (${fmtNum(p)})v = 0$ dan $v(x)$ ni topamiz`,
      tex: `\\frac{dv}{v} = -(${fmtNum(p)})\\,dx \\implies v(x) = e^{${fmtNum(-p)}x}`,
    },
    hasP
      ? {
          title: '3-qadam: $u(x)$ ni topamiz va $C$ ni $y(0) = y_0$ dan hisoblaymiz',
          texLines: [
            `u' e^{${fmtNum(-p)}x} = ${fmtNum(q)} \\implies u' = ${fmtNum(q)} e^{${fmtNum(p)}x} \\implies u(x) = \\left(${toLatexFrac(steady)}\\right)e^{${fmtNum(p)}x} + C`,
            `y = u\\cdot v = ${toLatexFrac(steady)} + C e^{${fmtNum(-p)}x}`,
            `y(0) = ${fmtNum(y0)} \\implies C = ${toLatexFrac(cVal)} \\implies y(x) = ${toLatexFrac(steady)} + \\left(${toLatexFrac(cVal)}\\right)e^{${fmtNum(-p)}x}`,
          ],
        }
      : {
          title: "3-qadam: $p = 0$ bo'lgani uchun bevosita integrallaymiz",
          tex: `y' = ${fmtNum(q)} \\implies y(x) = ${fmtNum(q)}x + ${fmtNum(y0)}`,
        },
    {
      isCheck: true,
      title: "4-qadam: Tekshiruv ($x = 0$ da $y'(0) + p y(0) = q$)",
      tex: `y'(0) = ${fmtNum(q - p * y0)}, \\qquad y'(0) + (${fmtNum(p)})(${fmtNum(y0)}) = ${fmtNum(q)} \\; \\checkmark`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          <RichMath text="AI Ustoz — Chiziqli DT ni $y = u\\cdot v$ Usulida O'rgatuvchi" />
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <MathTex math="y' + py = q" /> uchun parametrlarni kiriting — Bernulli usulining barcha
          qadamlari matematik yozuvda chiqadi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <MathTex math={`p = ${fmtNum(p)}`} />
          <input type="range" min="-2" max="3" step="0.5" value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`q = ${fmtNum(q)}`} />
          <input type="range" min="-3" max="4" step="0.5" value={q} onChange={(e) => setQ(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`y(0) = ${fmtNum(y0)}`} />
          <input type="range" min="-3" max="4" step="0.5" value={y0} onChange={(e) => setY0(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={-2}
            xMax={3.5}
            yMin={-4}
            yMax={5}
            slopeFn={fn}
            curves={[{ color: '#4f46e5', points: [...curveLeft.slice(0, -1), ...curveRight] }]}
            points={[{ x: 0, y: y0, label: `y(0)=${fmtNum(y0)}` }]}
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "$v(x)$ ni topganda nega $+ C$ yozmaymiz?",
            a: "Bizga $v' + P(x)v = 0$ ni nolga aylantiruvchi ISTALGAN bitta xususiy $v(x)$ kifoya, chunki umumiy $C$ baribir keyingi bosqichda $u(x)$ ichida paydo bo'ladi.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic11({ onSelectTopic }) {
  const topic = getTopicById(11);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Bernulli usuli (y = u·v)" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
