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
      <SectionTitle>Birinchi tartibli chiziqli differensial tenglama</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        Noma&apos;lum funksiya <code>y</code> va uning birinchi hosilasi <code>y&apos;</code> faqat
        1-darajada qatnashadigan tenglama <strong>chiziqli</strong> deyiladi:
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Chiziqli 1-tartibli DT (Bernulli usuli)"
          formula="y' + P(x)·y = Q(x)   ⇒   y = u(x) · v(x)"
          note="y' = u'v + uv' qo'yilib, avval v' + P(x)v = 0 dan v topiladi, keyin u'·v = Q(x) dan u topiladi."
        />
        <FormulaCard
          title="Bernulli tenglamasi"
          formula="y' + P(x)·y = Q(x)·yⁿ   (n ≠ 0, 1)"
          note="z = y¹⁻ⁿ almashtirish kiritilsa, z ga nisbatan oddiy chiziqli tenglama hosil bo'ladi!"
          accent="emerald"
        />
      </div>

      <TipBox title="Variatsiya (Lagranj) usuli">
        Avval o&apos;ng tomonini nol deb (<code>y&apos; + P(x)y = 0</code>) <code>y = C·e^(−∫Pdx)</code>{' '}
        topiladi, so&apos;ng o&apos;zgarmas <code>C</code> ni <code>C(x)</code> funksiya deb olib
        tenglamaga qo&apos;yiladi. Har ikkala usul bir xil natija beradi!
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'y = u·v qo‘yish',
    title: "1-qadam: y' + y = eˣ tenglamasida y = u·v almashtirish",
    description: "y' = u'·v + u·v' ni qo‘yib, u bo‘yicha guruhlaymiz: u'·v + u·(v' + v) = eˣ.",
    render: () => <FormulaCard formula="u'·v + u·(v' + v) = eˣ" />,
  },
  {
    shortTitle: 'v ni topish',
    title: "2-qadam: Qavs ichini nolga tenglashtiramiz: v' + v = 0",
    description: 'dv/v = −dx ⇒ ln|v| = −x ⇒ xususiy yechim sifatida C = 1 olib v = e⁻ˣ tanlaymiz.',
    render: () => <FormulaCard formula="v(x) = e⁻ˣ" accent="emerald" />,
  },
  {
    shortTitle: 'u ni topish',
    title: "3-qadam: u'·e⁻ˣ = eˣ dan u(x) ni topamiz",
    description:
      "u' = e²ˣ ⇒ u = ½·e²ˣ + C. Yakuniy yechim y = u·v = (½·e²ˣ + C)·e⁻ˣ = ½·eˣ + C·e⁻ˣ.",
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
    question: "Bernulli usulida y' + P(x)y = Q(x) ni yechish uchun qanday almashtirish qilinadi?",
    options: ['y = u + v', 'y = u · v', 'y = u / x', 'y = C·x'],
    correctIndex: 1,
    explanation: 'Bernulli usulida noma’lum funksiya ikki funksiya ko‘paytmasi y = u(x)·v(x) shaklida izlanadi.',
  },
  {
    question: "y' + 2xy = x·y³ Bernulli tenglamasini chiziqliga keltirish uchun qaysi almashtirish qilinadi?",
    options: ['z = y²', 'z = y⁻² (ya’ni 1/y²)', 'z = y³', 'z = y·x'],
    correctIndex: 1,
    explanation: 'n = 3 bo‘lgani uchun z = y¹⁻ⁿ = y¹⁻³ = y⁻² almashtirish chiziqli tenglama beradi.',
  },
  {
    question: 'Qaysi tenglama 1-tartibli chiziqli tenglama EMAS?',
    options: ["y' + x·y = sin x", "y' − y/x = x²", "y' + y² = x", "y' = 3y + 1"],
    correctIndex: 2,
    explanation: 'y² chiziqli emas (2-daraja), shuning uchun y\' + y² = x chiziqli tenglama emas.',
  },
  {
    question: 'Chiziqli bir jinsli (Q(x)=0) tenglama y\' + P(x)y = 0 ning umumiy yechimi qanday?',
    options: ['y = C·e^(−∫P(x)dx)', 'y = C·∫P(x)dx', 'y = P(x) + C', 'y = C / P(x)'],
    correctIndex: 0,
    explanation: "dy/y = −P(x)dx integrallanganda y = C·e^(−∫P(x)dx) hosil bo'ladi.",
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
      title: '1-qadam: Bernulli usulida y = u·v almashtirish qilamiz',
      explanation: "y' = u'·v + u·v' ni tenglamaga qo'yib u bo'yicha guruhlaymiz:",
      math: `u'·v + u·(v' + (${fmtNum(p)})v) = ${fmtNum(q)}`,
    },
    {
      title: `2-qadam: Qavs ichini 0 ga tenglab v(x) ni topamiz: v' + (${fmtNum(p)})v = 0`,
      math: `dv / v = −(${fmtNum(p)})dx  ⇒  v(x) = e^(${fmtNum(-p)}x)`,
    },
    hasP
      ? {
          title: '3-qadam: u(x) ni topamiz va C ni y(0) = y₀ dan hisoblaymiz',
          math: `u' · e^(${fmtNum(-p)}x) = ${fmtNum(q)}  ⇒  u' = ${fmtNum(q)}·e^(${fmtNum(p)}x)\nu(x) = (${toFraction(steady)})·e^(${fmtNum(p)}x) + C\ny = u·v = ${toFraction(steady)} + C·e^(${fmtNum(-p)}x)\ny(0) = ${fmtNum(y0)} ⇒ C = ${fmtNum(y0)} − (${toFraction(steady)}) = ${toFraction(cVal)}\n⇒ y(x) = ${toFraction(steady)} + (${toFraction(cVal)})·e^(${fmtNum(-p)}x)`,
        }
      : {
          title: "3-qadam: p = 0 bo'lgani uchun bevosita integrallaymiz",
          math: `y' = ${fmtNum(q)}  ⇒  y(x) = ${fmtNum(q)}x + C\ny(0) = ${fmtNum(y0)} ⇒ C = ${fmtNum(y0)}\n⇒ y(x) = ${fmtNum(q)}x + ${fmtNum(y0)}`,
        },
    {
      isCheck: true,
      title: '4-qadam: Tekshiruv (x = 0 da y(0) va y\'(0) + p·y(0) = q)',
      math: `y'(0) = ${fmtNum(q - p * y0)},  y'(0) + (${fmtNum(p)})·(${fmtNum(y0)}) = ${fmtNum(q)} ✓`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Chiziqli DT ni y = u·v Usulida O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <code>p, q</code> va <code>y(0)</code> ni kiriting — Bernulli usulining barcha qadamlari
          batafsil chiqadi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <span>p = {fmtNum(p)}</span>
          <input type="range" min="-2" max="3" step="0.5" value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>q = {fmtNum(q)}</span>
          <input type="range" min="-3" max="4" step="0.5" value={q} onChange={(e) => setQ(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <span>y(0) = {fmtNum(y0)}</span>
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
            q: "v(x) ni topganda nega + C yozmaymiz?",
            a: "Bizga v' + P(x)v = 0 ni nolga aylantiruvchi ISTALGAN bitta xususiy v(x) kifoya, chunki umumiy C baribir keyingi bosqichda u(x) ichida paydo bo'ladi.",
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
