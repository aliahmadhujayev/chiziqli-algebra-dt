import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { det2, fmtNum, matrixToLatex, rrefWithSteps, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli algebraik tenglamalar sistemasi (ChATS)</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Matritsa ko'rinishida $A \cdot X = B$ tarzda yoziladigan tenglamalar sistemasi $3$ ta holatdan biriga ega bo'ladi: yagona yechim, cheksiz ko'p yechim yoki yechim yo'q (birgalikda emas)." />
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        <FormulaCard
          title="1. Kramer qoidasi"
          tex="x_i = \frac{\Delta_i}{\Delta} \quad (\Delta \neq 0)"
          note="Kvadrat sistema va $\Delta \neq 0$ bo'lganda ishlaydi."
        />
        <FormulaCard
          title="2. Matritsa usuli"
          tex="X = A^{-1} \cdot B"
          note="Teskari matritsa $A^{-1}$ ozod hadlar ustuniga ko'paytiriladi."
          accent="emerald"
        />
        <FormulaCard
          title="3. Gauss usuli"
          tex="\left[ A \;\middle|\; B \right] \longrightarrow \text{Pog'onasimon}"
          note="Har qanday $m \times n$ sistema uchun universal usul."
          accent="amber"
        />
      </div>

      <TipBox title="Kroneker-Kapelli teoremasi">
        <RichMath text="Sistema birgalikda (yechimga ega) bo'lishi uchun $\operatorname{rank}(A) = \operatorname{rank}(A \mid B)$ bo'lishi zarur va yetarlidir. Agar $\operatorname{rank}(A) < \operatorname{rank}(A \mid B)$ bo'lsa — yechim yo'q!" />
      </TipBox>
    </div>
  );
}

const demoSys = [
  [2, 1, 5],
  [1, -1, 1],
];
const demoGauss = rrefWithSteps(demoSys);

const VISUAL_STEPS = [
  {
    shortTitle: 'Geometrik ma’no',
    title: '1-qadam: $2x + y = 5$ va $x - y = 1$ to‘g‘ri chiziqlari',
    description:
      'Har bir chiziqli tenglama tekislikda bitta to‘g‘ri chiziqni beradi. Sistemaning yechimi — bu chiziqlarning kesishish nuqtasi!',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={5}
        yMin={-3}
        yMax={5}
        curves={[
          {
            color: '#4f46e5',
            points: [
              { x: -1, y: 7 },
              { x: 4, y: -3 },
            ],
          },
          {
            color: '#10b981',
            points: [
              { x: -2, y: -3 },
              { x: 5, y: 4 },
            ],
          },
        ]}
        points={[{ x: 2, y: 1, label: 'Kesishish (2, 1)', color: '#ef4444' }]}
        caption="Ko‘k: 2x + y = 5 | Yashil: x − y = 1 | Kesishish nuqtasi: x = 2, y = 1"
      />
    ),
  },
  ...demoGauss.steps.slice(1).map((step, i) => ({
    shortTitle: `Gauss ${i + 1}`,
    title: `Gauss usuli: ${step.title}`,
    description: step.description,
    render: () => (
      <div className="flex justify-center">
        <MatrixView label="$[A \mid B]$" matrix={step.matrix} augmentCol={2} fractionMode />
      </div>
    ),
  })),
];

const QUIZ_QUESTIONS = [
  {
    question: 'Kramer qoidasini qo‘llash uchun asosiy shart qaysi?',
    options: ['$\\Delta = 0$ bo‘lishi', '$\\Delta \\neq 0$ va kvadrat sistema bo‘lishi', '$B = 0$ bo‘lishi', 'Cheksiz yechim bo‘lishi'],
    correctIndex: 1,
    explanation: '$x_i = \\frac{\\Delta_i}{\\Delta}$ bo‘lgani uchun asosiy determinant $\\Delta$ nolga teng bo‘lmasligi shart.',
  },
  {
    question: 'Agar $\\operatorname{rank}(A) = 2$ va $\\operatorname{rank}(A \\mid B) = 3$ bo‘lsa, sistema haqida nima deyish mumkin?',
    options: ['Yagona yechimga ega', 'Cheksiz ko‘p yechimga ega', 'Yechimga ega emas', 'Faqat nol yechimga ega'],
    correctIndex: 2,
    explanation: "Kroneker-Kapelli teoremasiga ko'ra $\\operatorname{rank}(A) \\neq \\operatorname{rank}(A \\mid B)$ bo'lsa, sistema yechimsiz.",
  },
  {
    question: 'Ikki noma’lumli 2 ta tenglamadan iborat sistemada to‘g‘ri chiziqlar parallel bo‘lsa:',
    options: ['Yagona yechim bor', 'Cheksiz ko‘p yechim bor', 'Yechim yo‘q', '$\\Delta > 0$'],
    correctIndex: 2,
    explanation: 'Parallel (kesishmaydigan) to‘g‘ri chiziqlar umumiy nuqtaga ega emas, ya’ni yechim yo‘q.',
  },
  {
    question: '3 ta noma’lumli sistemada $\\operatorname{rank}(A) = \\operatorname{rank}(A \\mid B) = 2$ bo‘lsa nechta yechim mavjud?',
    options: ['Yagona', 'Cheksiz ko‘p', 'Yechim yo‘q', '$2$ ta'],
    correctIndex: 1,
    explanation: 'Rang noma’lumlar sonidan kichik ($2 < 3$) bo‘lsa, $1$ ta erkin noma’lum qoladi va cheksiz ko‘p yechim chiqadi.',
  },
];

function AiTutor() {
  const [a1, setA1] = useState(2);
  const [b1, setB1] = useState(1);
  const [c1, setC1] = useState(5);
  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-1);
  const [c2, setC2] = useState(1);

  const delta = det2([
    [a1, b1],
    [a2, b2],
  ]);
  const deltaX = det2([
    [c1, b1],
    [c2, b2],
  ]);
  const deltaY = det2([
    [a1, c1],
    [a2, c2],
  ]);

  const hasUnique = Math.abs(delta) > 1e-9;
  const xSol = hasUnique ? deltaX / delta : null;
  const ySol = hasUnique ? deltaY / delta : null;
  const isInfinite = !hasUnique && Math.abs(deltaX) < 1e-9 && Math.abs(deltaY) < 1e-9;

  const gaussSteps = rrefWithSteps([
    [a1, b1, c1],
    [a2, b2, c2],
  ]);

  const makeLinePoints = (a, b, c) => {
    if (Math.abs(b) > 1e-9) {
      return [
        { x: -5, y: (c - a * -5) / b },
        { x: 5, y: (c - a * 5) / b },
      ];
    }
    if (Math.abs(a) > 1e-9) {
      const xv = c / a;
      return [
        { x: xv, y: -5 },
        { x: xv, y: 5 },
      ];
    }
    return [];
  };

  const teachingSteps = [
    {
      title: '1-qadam: Asosiy determinant $\\Delta$ ni hisoblaymiz',
      tex: `\\Delta = ${matrixToLatex([[a1, b1], [a2, b2]], { brackets: 'vmatrix' })} = (${fmtNum(a1)})(${fmtNum(b2)}) - (${fmtNum(b1)})(${fmtNum(a2)}) = ${fmtNum(delta)}`,
    },
    {
      title: '2-qadam: Yordamchi determinantlar $\\Delta_x$ va $\\Delta_y$ ni topamiz',
      texLines: [
        `\\Delta_x = ${matrixToLatex([[c1, b1], [c2, b2]], { brackets: 'vmatrix' })} = ${fmtNum(c1 * b2)} - (${fmtNum(b1 * c2)}) = ${fmtNum(deltaX)}`,
        `\\Delta_y = ${matrixToLatex([[a1, c1], [a2, c2]], { brackets: 'vmatrix' })} = ${fmtNum(a1 * c2)} - (${fmtNum(c1 * a2)}) = ${fmtNum(deltaY)}`,
      ],
    },
  ];

  if (hasUnique) {
    teachingSteps.push({
      title: '3-qadam: Kramer formulasi bilan $x$ va $y$ ni topamiz',
      tex: `x = \\frac{\\Delta_x}{\\Delta} = \\frac{${fmtNum(deltaX)}}{${fmtNum(delta)}} = ${toLatexFrac(xSol)}, \\qquad y = \\frac{\\Delta_y}{\\Delta} = \\frac{${fmtNum(deltaY)}}{${fmtNum(delta)}} = ${toLatexFrac(ySol)}`,
    });
    teachingSteps.push({
      title: '4-qadam: Gauss usuli ($[A \\mid B]$) qadamlari',
      tex: gaussSteps.steps.map((s) => matrixToLatex(s.matrix, { augmentCol: 2, fractionMode: true })).join(' \\longrightarrow '),
    });
    teachingSteps.push({
      isCheck: true,
      title: '5-qadam: Javobni tenglamalarga qo‘yib tekshiramiz',
      texLines: [
        `${fmtNum(a1)} \\cdot \\left(${toLatexFrac(xSol)}\\right) + ${fmtNum(b1)} \\cdot \\left(${toLatexFrac(ySol)}\\right) = ${fmtNum(a1 * xSol + b1 * ySol)} \\; \\checkmark`,
        `${fmtNum(a2)} \\cdot \\left(${toLatexFrac(xSol)}\\right) + ${fmtNum(b2)} \\cdot \\left(${toLatexFrac(ySol)}\\right) = ${fmtNum(a2 * xSol + b2 * ySol)} \\; \\checkmark`,
      ],
    });
  } else {
    teachingSteps.push({
      title: isInfinite ? '3-qadam: Cheksiz ko‘p yechim holati' : '3-qadam: Yechim mavjud emas',
      explanation: isInfinite
        ? '$\\Delta = \\Delta_x = \\Delta_y = 0$ bo‘lgani uchun ikkala tenglama bitta to‘g‘ri chiziqni ifodalaydi — cheksiz ko‘p yechim!'
        : '$\\Delta = 0$, lekin yordamchi determinantlardan biri noldan farqli. Chiziqlar parallel va kesishmaydi — yechim yo‘q!',
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Sistemani Kramer va Gauss Usulida O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <RichMath text="Koeffitsiyentlarni kiriting — $\\Delta$, $\\Delta_x$, $\\Delta_y$, Gauss qadamlari va chiziqlar kesishuvi matematik yozuvda chiqariladi." />
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        {[
          { a: a1, setA: setA1, b: b1, setB: setB1, c: c1, setC: setC1, label: '1-tenglama' },
          { a: a2, setA: setA2, b: b2, setB: setB2, c: c2, setC: setC2, label: '2-tenglama' },
        ].map((eq, idx) => (
          <div key={idx} className="flex flex-wrap items-center gap-2 text-sm font-bold sm:text-base">
            <span className="w-24 text-xs uppercase text-slate-500">{eq.label}:</span>
            <input
              type="number"
              value={eq.a}
              onChange={(e) => eq.setA(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
            />
            <MathTex math="x +" />
            <input
              type="number"
              value={eq.b}
              onChange={(e) => eq.setB(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
            />
            <MathTex math="y =" />
            <input
              type="number"
              value={eq.c}
              onChange={(e) => eq.setC(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={-5}
            xMax={5}
            yMin={-5}
            yMax={5}
            curves={[
              { color: '#4f46e5', points: makeLinePoints(a1, b1, c1) },
              { color: '#10b981', points: makeLinePoints(a2, b2, c2) },
            ]}
            points={
              hasUnique && Math.abs(xSol) <= 5 && Math.abs(ySol) <= 5
                ? [{ x: xSol, y: ySol, label: `(${fmtNum(xSol)}, ${fmtNum(ySol)})` }]
                : []
            }
            caption="Sistemaning geometrik tasviri"
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "$\\Delta = 0$ chiqib qolsa Kramer qoidasi bilan yechib bo'ladimi?",
            a: "Yo'q! $\\Delta = 0$ da nolga bo'lish mumkin emas. Bunday paytda Gauss usuli $\\left[ A \\mid B \\right]$ orqali yechim cheksiz ko'pmi yoki yo'qmi aniqlanadi.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic4({ onSelectTopic }) {
  const topic = getTopicById(4);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Sistema yechish: Grafik va Gauss" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
