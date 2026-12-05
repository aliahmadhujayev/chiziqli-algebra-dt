import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, solveSystemRK4, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Ikkinchi tartibli chiziqli DT (o‘zgarmas koeffitsiyentli)</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Eng muhim ikkinchi tartibli tenglamalardan biri — $y'' + p y' + q y = 0$ (masalan, prujina tebranishlari va elektr zanjirlar). Uni yechish uchun $y = e^{kx}$ deb olib xarakteristik kvadrat tenglama tuzamiz: $k^2 + pk + q = 0$." />
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        <FormulaCard
          title="1. $D > 0$ (Har xil haqiqiy ildizlar)"
          tex="y = C_1 e^{k_1 x} + C_2 e^{k_2 x}"
          note="Silliq o'sish yoki so'nish (tebranish yo'q)."
        />
        <FormulaCard
          title="2. $D = 0$ (Karrali ildiz $k$)"
          tex="y = (C_1 + C_2 x) e^{kx}"
          note="Kritik so'nish holati."
          accent="emerald"
        />
        <FormulaCard
          title="3. $D < 0$ (Kompleks $\\alpha \\pm i\\beta$)"
          tex="y = e^{\alpha x}(C_1\cos\beta x + C_2\sin\beta x)"
          note="Garmonik yoki so'nuvchi tebranishlar!"
          accent="amber"
        />
      </div>

      <TipBox title="Tartibni pasaytirish usullari">
        <RichMath text="Agar tenglamada $y$ qatnashmasa ($y'' = f(x, y')$), $y' = z(x)$ almashtirish $1$-tartibli tenglama beradi. Agar $x$ qatnashmasa ($y'' = f(y, y')$), $y' = p(y)$ va $y'' = p\frac{dp}{dy}$ qo'llanadi." />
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
    shortTitle: '$D > 0$ holat',
    title: "1-holat ($D > 0$): $y'' - y = 0 \\implies k = \\pm 1$",
    description: 'Ildizlar haqiqiy va har xil ($k_1 = 1, k_2 = -1$). Grafikda eksponensial o‘sish/so‘nish ko‘rinadi.',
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
    shortTitle: '$D = 0$ holat',
    title: "2-holat ($D = 0$): $y'' + 2y' + y = 0 \\implies k = -1$",
    description: 'Ildizlar teng ($k_1 = k_2 = -1$). Yechim: $y = (C_1 + C_2 x)e^{-x}$ tez nolga intiladi.',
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
    shortTitle: '$D < 0$ holat',
    title: "3-holat ($D < 0$): $y'' + 0.5y' + 4y = 0$ (Tebranish!)",
    description: 'Kompleks ildizlar $\\alpha = -0.25, \\beta \\approx 1.98 \\implies$ So‘nuvchi sinusoida hosil bo‘ladi.',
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
    question: "$y'' + 4y = 0$ tenglamaning xarakteristik tenglamasi va ildizlari qanday?",
    options: ['$k^2 + 4 = 0 \\implies \\pm 2i$', '$k^2 + 4k = 0 \\implies 0, -4$', '$k^2 - 4 = 0 \\implies \\pm 2$', '$k + 4 = 0 \\implies -4$'],
    correctIndex: 0,
    explanation: "$y''$ ga $k^2$, $y$ ga $1$ mos keladi: $k^2 + 4 = 0 \\implies k = \\pm 2i$ (kompleks ildizlar).",
  },
  {
    question: 'Agar xarakteristik tenglama bitta karrali $k = 3$ ildizga ega bo‘lsa, umumiy yechim qanday?',
    options: [
      '$y = C_1 e^{3x} + C_2 e^{-3x}$',
      '$y = (C_1 + C_2 x)e^{3x}$',
      '$y = C_1\\cos 3x + C_2\\sin 3x$',
      '$y = C_1 e^{3x}$',
    ],
    correctIndex: 1,
    explanation: '$D = 0$ va karrali $k$ ildizda ikkinchi mustaqil yechim $x e^{kx}$ ko‘rinishida olinadi.',
  },
  {
    question: "$y'' = f(x, y')$ ko'rinishidagi tenglamada tartibni pasaytirish uchun qaysi almashtirish qilinadi?",
    options: ['$y = u x$', "$y' = z(x)$", '$z = y^2$', '$x = e^t$'],
    correctIndex: 1,
    explanation: "$y' = z(x)$ olsak, $y'' = z'(x)$ bo'ladi va tenglama $1$-tartibli $z' = f(x, z)$ ga aylanadi.",
  },
  {
    question: '2-tartibli DT ning umumiy yechimi nechta ixtiyoriy o‘zgarmasni o‘z ichiga oladi?',
    options: ['$1$ ta', '$2$ ta', '$3$ ta', '$0$ ta'],
    correctIndex: 1,
    explanation: 'Tartib $2$ bo‘lgani uchun umumiy yechimda $C_1$ va $C_2$ ($2$ ta) o‘zgarmas bo‘ladi.',
  },
];

function AiTutor() {
  const [p, setP] = useState(0.6);
  const [q, setQ] = useState(4);
  const [y0, setY0] = useState(2);
  const [v0, setV0] = useState(0);

  const disc = p * p - 4 * q;
  const curve = getSecondOrderCurve(p, q, y0, v0);

  let rootTexLines = [];
  let generalTex = '';
  let koshiTexLines = [];

  if (disc > 1e-6) {
    const k1 = (-p + Math.sqrt(disc)) / 2;
    const k2 = (-p - Math.sqrt(disc)) / 2;
    const c2 = (v0 - k1 * y0) / (k2 - k1);
    const c1 = y0 - c2;
    rootTexLines = [
      `D = (${fmtNum(p)})^2 - 4(${fmtNum(q)}) = ${fmtNum(disc)} > 0`,
      `k_1 = ${fmtNum(k1)}, \\qquad k_2 = ${fmtNum(k2)}`,
    ];
    generalTex = `y(x) = C_1 e^{${fmtNum(k1)}x} + C_2 e^{${fmtNum(k2)}x}`;
    koshiTexLines = [
      `\\begin{cases} C_1 + C_2 = ${fmtNum(y0)} \\\\ ${fmtNum(k1)}C_1 + ${fmtNum(k2)}C_2 = ${fmtNum(v0)} \\end{cases} \\implies C_1 = ${toLatexFrac(c1)}, \\; C_2 = ${toLatexFrac(c2)}`,
      `y(x) = \\left(${toLatexFrac(c1)}\\right)e^{${fmtNum(k1)}x} + \\left(${toLatexFrac(c2)}\\right)e^{${fmtNum(k2)}x}`,
    ];
  } else if (Math.abs(disc) <= 1e-6) {
    const k = -p / 2;
    const c1 = y0;
    const c2 = v0 - k * y0;
    rootTexLines = [`D = 0 \\implies k_1 = k_2 = -\\frac{${fmtNum(p)}}{2} = ${fmtNum(k)}`];
    generalTex = `y(x) = (C_1 + C_2 x) e^{${fmtNum(k)}x}`;
    koshiTexLines = [
      `C_1 = ${fmtNum(c1)}, \\quad ${fmtNum(k)}C_1 + C_2 = ${fmtNum(v0)} \\implies C_2 = ${fmtNum(c2)}`,
      `y(x) = (${fmtNum(c1)} + ${fmtNum(c2)}x) e^{${fmtNum(k)}x}`,
    ];
  } else {
    const alpha = -p / 2;
    const beta = Math.sqrt(-disc) / 2;
    const c1 = y0;
    const c2 = (v0 - alpha * y0) / beta;
    rootTexLines = [
      `D = (${fmtNum(p)})^2 - 4(${fmtNum(q)}) = ${fmtNum(disc)} < 0`,
      `\\alpha = -\\frac{p}{2} = ${fmtNum(alpha)}, \\qquad \\beta = \\frac{\\sqrt{|D|}}{2} = ${fmtNum(beta)}`,
    ];
    generalTex = `y(x) = e^{${fmtNum(alpha)}x}\\big(C_1\\cos(${fmtNum(beta)}x) + C_2\\sin(${fmtNum(beta)}x)\\big)`;
    koshiTexLines = [
      `C_1 = ${fmtNum(c1)}, \\quad ${fmtNum(alpha)}C_1 + ${fmtNum(beta)}C_2 = ${fmtNum(v0)} \\implies C_2 = ${fmtNum(c2)}`,
      `y(x) = e^{${fmtNum(alpha)}x}\\big(${fmtNum(c1)}\\cos(${fmtNum(beta)}x) + ${fmtNum(c2)}\\sin(${fmtNum(beta)}x)\\big)`,
    ];
  }

  const teachingSteps = [
    {
      title: '1-qadam: Xarakteristik kvadrat tenglamani tuzamiz',
      tex: `k^2 + (${fmtNum(p)})k + (${fmtNum(q)}) = 0`,
    },
    {
      title: '2-qadam: Diskriminant $D$ va ildizlarni topamiz',
      texLines: rootTexLines,
    },
    {
      title: '3-qadam: Umumiy yechimni yozamiz',
      tex: generalTex,
    },
    {
      isCheck: true,
      title: `4-qadam: Koshi shartlaridan ($y(0)=${fmtNum(y0)}, \\; y'(0)=${fmtNum(v0)}$) xususiy yechimni topamiz`,
      texLines: koshiTexLines,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2-Tartibli DT ni Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <RichMath text="Koeffitsiyentlar va boshlang'ich shartlarni o'zgartiring — xarakteristik ildizlar va $C_1, C_2$ ni topish matematik yozuvda ko'rsatiladi." />
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <MathTex math={`p = ${fmtNum(p)}`} />
          <input type="range" min="-2" max="4" step="0.2" value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`q = ${fmtNum(q)}`} />
          <input type="range" min="-2" max="6" step="0.5" value={q} onChange={(e) => setQ(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`y(0) = ${fmtNum(y0)}`} />
          <input type="range" min="-3" max="3" step="0.5" value={y0} onChange={(e) => setY0(Number(e.target.value))} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`y'(0) = ${fmtNum(v0)}`} />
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
            q: "Nima uchun $D < 0$ da javobda $\\sin$ va $\\cos$ paydo bo'ladi?",
            a: "Eyler formulasi $e^{i\\beta x} = \\cos(\\beta x) + i\\sin(\\beta x)$ tufayli kompleks eksponentlar haqiqiy tebranuvchi sinus va kosinus funksiyalarga aylanadi!",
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
