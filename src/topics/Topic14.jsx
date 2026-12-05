import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Hosilaga nisbatan yechilmagan tenglamalar</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Ba'zan tenglama $y' = f(x, y)$ shaklda emas, balki $F(x, y, y') = 0$ (masalan, $(y')^2$ yoki $\sin(y')$) ko'rinishida beriladi. Bunday hollarda $y' = p$ parametrini kiritish usuli qo'llanadi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Klero tenglamasi"
          tex="y = x y' + \psi(y') \implies y = Cx + \psi(C)"
          note="Umumiy yechim — to'g'ri chiziqlar oilasi. Shuningdek, ularni o'rab turuvchi maxsus yechim (o'rama egri chiziq) ham mavjud!"
        />
        <FormulaCard
          title="Lagranj tenglamasi"
          tex="y = x \varphi(y') + \psi(y')"
          note="$y' = p$ deb olib, $x$ bo'yicha differensiallash orqali $x(p)$ ga nisbatan chiziqli tenglamaga keltiriladi."
          accent="emerald"
        />
      </div>

      <TipBox title="Maxsus yechim (o'rama egri chiziq) nima?">
        <RichMath text="Klero tenglamasining barcha umumiy yechim to'g'ri chiziqlariga har bir nuqtada urinma bo'lib o'tuvchi egri chiziq maxsus yechim deyiladi. Uni topish uchun $x + \psi'(p) = 0$ tenglamadan $p$ ni yo'qotish yetarli!" />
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
    title: "1-qadam: $y = x y' - (y')^2$ Klero tenglamasida $y' = p$ qo'yish",
    description:
      "$y = xp - p^2$ ni $x$ bo'yicha differensiallaymiz ($\\frac{dy}{dx} = p$): $p = p + (x - 2p)\\frac{dp}{dx}$:",
    render: () => <FormulaCard tex="(x - 2p)\frac{dp}{dx} = 0" />,
  },
  {
    shortTitle: 'To‘g‘ri chiziqlar oilasi',
    title: '2-qadam: $\\frac{dp}{dx} = 0 \\implies p = C \\implies y = Cx - C^2$',
    description: 'Turli $C = -1.5, -0.5, 0.5, 1.5$ qiymatlar to‘g‘ri chiziqlar oilasini hosil qiladi.',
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
    title: '3-qadam: $x - 2p = 0 \\implies p = \\frac{x}{2} \\implies y = \\frac{x^2}{4}$',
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
    question: "$y = x y' + (y')^3$ tenglama qaysi turga kiradi?",
    options: ['Bernulli tenglamasi', 'Klero tenglamasi', 'Chiziqli bir jinsli', 'To‘la differensialli'],
    correctIndex: 1,
    explanation: "$y = x y' + \\psi(y')$ ko‘rinishidagi tenglama — Klero tenglamasi.",
  },
  {
    question: "$y = x y' + \\cos(y')$ Klero tenglamasining umumiy yechimi qanday yoziladi?",
    options: ['$y = Cx + \\cos C$', '$y = x^2 + C$', '$y = C\\cos x$', '$y = \\sin x + C$'],
    correctIndex: 0,
    explanation: "Klero tenglamasida umumiy yechimni olish uchun shunchaki $y'$ o'rniga $C$ qo'yiladi: $y = Cx + \\psi(C)$.",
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
    question: "$F(x, y, y') = 0$ tenglamani yechishda parametr kiritish usuli nimadan iborat?",
    options: ["$y' = p$ deb belgilashdan", '$y = 0$ qo‘yishdan', '$x = y$ deb olishdan', 'Determinant tuzishdan'],
    correctIndex: 0,
    explanation: "Hosilani $p = y'$ ($dy = p\\,dx$) deb belgilab, tenglama parametrli ko'rinishda yechiladi.",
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
      title: "1-qadam: $y' = p$ deb belgilab $x$ bo'yicha differensiallaymiz",
      texLines: [
        `y = xp + (${fmtNum(safeA)})p^2`,
        `p = p + \\big(x + (${fmtNum(2 * safeA)})p\\big)\\frac{dp}{dx} \\implies \\big(x + (${fmtNum(2 * safeA)})p\\big)\\frac{dp}{dx} = 0`,
      ],
    },
    {
      title: "2-qadam: Birinchi ko'paytuvchi $\\frac{dp}{dx} = 0 \\implies$ Umumiy yechim",
      texLines: [
        `y = Cx + (${fmtNum(safeA)})C^2`,
        `C = ${fmtNum(cParam)} \\implies y = (${fmtNum(cParam)})x + (${fmtNum(safeA * cParam * cParam)})`,
      ],
    },
    {
      title: "3-qadam: Ikkinchi ko'paytuvchi $= 0 \\implies$ Maxsus yechim (o'rama)",
      texLines: [
        `x + (${fmtNum(2 * safeA)})p = 0 \\implies p = \\left(${toLatexFrac(-1 / (2 * safeA))}\\right)x`,
        `y = -\\frac{x^2}{${fmtNum(4 * safeA)}} = \\left(${toLatexFrac(-1 / (4 * safeA))}\\right)x^2`,
      ],
    },
    {
      isCheck: true,
      title: `4-qadam: Urinish nuqtasi tekshiruvi ($C = ${fmtNum(cParam)}$)`,
      tex: `(x, y) = (${fmtNum(tangentX)}, ${fmtNum(tangentY)}) \\; \\checkmark`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Klero Tenglamasini Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <MathTex math="y = x y' + a (y')^2" /> uchun <MathTex math="a" /> va{' '}
          <MathTex math="C" /> parametrlarini suring — umumiy to&apos;g&apos;ri chiziqlar va
          o&apos;rama parabola matematik yozuvda ko&apos;rsatiladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <MathTex math={`a = ${fmtNum(safeA)}`} />
          <input type="range" min="-2" max="2" step="0.5" value={safeA} onChange={(e) => setA(Number(e.target.value) || -1)} className="mt-1 w-full accent-indigo-600" />
        </label>
        <label className="text-sm font-bold">
          <MathTex math={`C = ${fmtNum(cParam)}`} />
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
            q: "Nima uchun maxsus yechim umumiy yechimdan $C$ ni tanlab olinmaydi?",
            a: "Maxsus yechimning har bir nuqtasida egri chiziqqa turlicha $C$ qiymatli to'g'ri chiziqlar urinadi. Shu bois u oilaga kirmaydi, lekin tenglamaning haqiqiy yechimi bo'lib qoladi!",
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
