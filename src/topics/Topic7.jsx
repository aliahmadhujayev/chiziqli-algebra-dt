import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { det2, fmtNum, matrixToLatex, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli fazo va bazis</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Chiziqli (vektor) fazo — qo'shish va songa ko'paytirish amallari aniqlangan elementlar to'plami. Fazoning barcha vektorlarini yagona tarzda chiziqli kombinatsiya qilib ifodalash mumkin bo'lgan chiziqli mustaqil vektorlar sistemasi bazis, ularning soni esa fazoning o'lchami ($\dim V$) deyiladi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Yevklid fazosi va norma"
          tex="\|x\| = \sqrt{(x, x)}, \qquad |(x, y)| \le \|x\| \cdot \|y\|"
          note="Skalyar ko'paytma kiritilgan chiziqli fazo Yevklid fazosi deyiladi (Koshi-Bunyakovskiy tengsizligi)."
        />
        <FormulaCard
          title="Gram-Shmidt ortogonallashtirish"
          tex="u_1 = v_1, \qquad u_2 = v_2 - \frac{(v_2, u_1)}{(u_1, u_1)} u_1"
          note="Ixtiyoriy bazisni o'zaro perpendikulyar (ortogonal) bazisga aylantirish algoritmi."
          accent="emerald"
        />
      </div>

      <TipBox title="Ortonormal bazis qulayligi">
        <RichMath text="Agar bazis vektorlari o'zaro perpendikulyar va uzunliklari $1$ ga teng bo'lsa ($e_i = \frac{u_i}{\|u_i\|}$), bu ortonormal bazis deyiladi!" />
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Boshlang‘ich bazis',
    title: '1-qadam: $v_1 = (3, 1)$ va $v_2 = (2, 3)$ bazis vektorlari',
    description: 'Ular chiziqli mustaqil, lekin o‘zaro perpendikulyar emas ($v_1 \\cdot v_2 = 9 \\neq 0$).',
    render: () => (
      <OdeGraph
        xMin={-1}
        xMax={4}
        yMin={-1}
        yMax={4}
        vectors={[
          { x1: 3, y1: 1, label: 'v₁ = u₁', color: '#4f46e5' },
          { x1: 2, y1: 3, label: 'v₂', color: '#10b981' },
        ]}
      />
    ),
  },
  {
    shortTitle: 'Proyeksiyani ayirish',
    title: '2-qadam: $v_2$ ning $v_1$ ga proyeksiyasini ayiramiz',
    description:
      '$\\operatorname{proj} = \\frac{9}{10}(3, 1) = (2.7, 0.9)$. Shunda $u_2 = v_2 - \\operatorname{proj} = (-0.7, 2.1)$ — $u_1$ ga perpendikulyar!',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={4}
        yMin={-1}
        yMax={4}
        vectors={[
          { x1: 3, y1: 1, label: 'u₁(3,1)', color: '#4f46e5' },
          { x1: 2, y1: 3, label: 'v₂', color: '#94a3b8', dashed: true },
          { x1: 2.7, y1: 0.9, label: 'proj', color: '#f59e0b' },
          { x1: -0.7, y1: 2.1, label: 'u₂(-0.7, 2.1)', color: '#ef4444' },
        ]}
        caption="u₁ · u₂ = 3·(−0.7) + 1·2.1 = 0 (Perpendikulyar!)"
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: '$\\mathbb{R}^3$ fazosida bazis nechta vektordan iborat bo‘ladi?',
    options: ['$2$ ta', '$3$ ta', '$4$ ta', 'Cheksiz ko‘p'],
    correctIndex: 1,
    explanation: "Fazodagi har bir bazis elementlari soni fazoning o'lchamiga ($\\dim \\mathbb{R}^3 = 3$) teng.",
  },
  {
    question: 'Yevklid fazosini oddiy chiziqli fazodan nima ajratib turadi?',
    options: [
      'Nol vektorining borligi',
      'Skalyar ko‘paytma kiritilganligi',
      'Faqat 2D bo‘lishi',
      'Matritsa ko‘rinishida yozilishi',
    ],
    correctIndex: 1,
    explanation: 'Skalyar ko‘paytma tufayli Yevklid fazosida uzunlik (norma) va burchak tushunchalari paydo bo‘ladi.',
  },
  {
    question: 'Gram-Shmidt jarayonining vazifasi nima?',
    options: [
      'Determinant hisoblash',
      'Ixtiyoriy bazisdan ortogonal/ortonormal bazis qurish',
      'Teskari matritsa topish',
      'Tenglama tartibini pasaytirish',
    ],
    correctIndex: 1,
    explanation: 'Gram-Shmidt algoritmi chiziqli mustaqil vektorlardan ortogonal bazis yasaydi.',
  },
  {
    question: 'Ortonormal bazis vektorlari $e_1, e_2$ uchun $e_1 \\cdot e_2$ va $\\|e_1\\|$ nimaga teng?',
    options: ['$1$ va $0$', '$0$ va $1$', '$1$ va $1$', '$0$ va $0$'],
    correctIndex: 1,
    explanation: 'Turli bazis vektorlari ortogonal ($e_1 \\cdot e_2 = 0$), har birining uzunligi esa birlik ($\\|e_1\\| = 1$).',
  },
];

function AiTutor() {
  const [v1x, setV1x] = useState(3);
  const [v1y, setV1y] = useState(1);
  const [v2x, setV2x] = useState(2);
  const [v2y, setV2y] = useState(3);

  const d = det2([
    [v1x, v1y],
    [v2x, v2y],
  ]);
  const independent = Math.abs(d) > 1e-8;
  const u1Dot = v1x * v1x + v1y * v1y;
  const v2u1Dot = v2x * v1x + v2y * v1y;
  const coef = u1Dot > 1e-9 ? v2u1Dot / u1Dot : 0;
  const projX = coef * v1x;
  const projY = coef * v1y;
  const u2x = v2x - projX;
  const u2y = v2y - projY;
  const lenU1 = Math.hypot(v1x, v1y);
  const lenU2 = Math.hypot(u2x, u2y);

  const teachingSteps = [
    {
      title: '1-qadam: Chiziqli mustaqillikni (bazis shartini) tekshiramiz',
      explanation: independent
        ? `Determinant $\\det = ${fmtNum(d)} \\neq 0$. Demak, $v_1$ va $v_2$ chiziqli mustaqil va $\\mathbb{R}^2$ da bazis hosil qiladi!`
        : '$\\det = 0$ chiqdi! Vektorlar bitta to‘g‘ri chiziq ustida yotadi, bazis bo‘la olmaydi.',
      tex: `${matrixToLatex([[v1x, v1y], [v2x, v2y]], { brackets: 'vmatrix' })} = (${fmtNum(v1x)})(${fmtNum(v2y)}) - (${fmtNum(v1y)})(${fmtNum(v2x)}) = ${fmtNum(d)}`,
    },
  ];

  if (independent) {
    teachingSteps.push({
      title: '2-qadam: $u_1 = v_1$ va proyeksiya koeffitsiyentini topamiz',
      texLines: [
        `u_1 = (${fmtNum(v1x)}, ${fmtNum(v1y)}), \\quad (v_2, u_1) = ${fmtNum(v2u1Dot)}, \\quad (u_1, u_1) = ${fmtNum(u1Dot)}`,
        `k = \\frac{(v_2, u_1)}{(u_1, u_1)} = \\frac{${fmtNum(v2u1Dot)}}{${fmtNum(u1Dot)}} = ${toLatexFrac(coef)}`,
      ],
    });
    teachingSteps.push({
      title: '3-qadam: Proyeksiyani ayirib $u_2$ ($u_2 \\perp u_1$) ni olamiz',
      texLines: [
        `\\operatorname{proj}_{u_1} v_2 = ${toLatexFrac(coef)} \\cdot (${fmtNum(v1x)}, ${fmtNum(v1y)}) = \\left(${toLatexFrac(projX)},\\; ${toLatexFrac(projY)}\\right)`,
        `u_2 = v_2 - \\operatorname{proj}_{u_1} v_2 = \\left(${toLatexFrac(u2x)},\\; ${toLatexFrac(u2y)}\\right)`,
      ],
    });
    teachingSteps.push({
      title: '4-qadam: Uzunlikka bo‘lib ortonormal bazis ($e_1, e_2$) yasaymiz',
      texLines: [
        `e_1 = \\frac{u_1}{\\|u_1\\|} = \\frac{1}{\\sqrt{${fmtNum(u1Dot)}}}(${fmtNum(v1x)}, ${fmtNum(v1y)}) \\approx (${fmtNum(v1x / lenU1)}, ${fmtNum(v1y / lenU1)})`,
        `e_2 = \\frac{u_2}{\\|u_2\\|} \\approx (${fmtNum(u2x / lenU2)}, ${fmtNum(u2y / lenU2)})`,
      ],
    });
    teachingSteps.push({
      isCheck: true,
      title: '5-qadam: Ortogonallikni tekshiramiz ($(u_1, u_2) = 0$)',
      tex: `(u_1, u_2) = (${fmtNum(v1x)})\\cdot\\left(${toLatexFrac(u2x)}\\right) + (${fmtNum(v1y)})\\cdot\\left(${toLatexFrac(u2y)}\\right) = ${fmtNum(v1x * u2x + v1y * u2y)} \\; \\checkmark`,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          <RichMath text="AI Ustoz — Gram-Shmidt Jarayonini Qadamma-Qadam O'rgatuvchi ($\\mathbb{R}^2$)" />
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Ikki vektor kiriting — chiziqli mustaqillik, proyeksiya ayirish va ortonormal bazis
          qurilishi matematik yozuvda ko&apos;rsatiladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex items-center gap-2 text-sm font-bold">
          <MathTex math="v_1 = (" />
          <input type="number" value={v1x} onChange={(e) => setV1x(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
          <span>,</span>
          <input type="number" value={v1y} onChange={(e) => setV1y(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
          <MathTex math=")" />
        </div>
        <div className="flex items-center gap-2 text-sm font-bold">
          <MathTex math="v_2 = (" />
          <input type="number" value={v2x} onChange={(e) => setV2x(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
          <span>,</span>
          <input type="number" value={v2y} onChange={(e) => setV2y(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900" />
          <MathTex math=")" />
        </div>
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
            yMax={4}
            vectors={
              independent
                ? [
                    { x1: v1x, y1: v1y, label: 'u₁', color: '#4f46e5' },
                    { x1: v2x, y1: v2y, label: 'v₂', color: '#94a3b8', dashed: true },
                    { x1: projX, y1: projY, label: 'proj', color: '#f59e0b' },
                    { x1: u2x, y1: u2y, label: 'u₂ (⊥)', color: '#ef4444' },
                  ]
                : [
                    { x1: v1x, y1: v1y, label: 'v₁', color: '#4f46e5' },
                    { x1: v2x, y1: v2y, label: 'v₂', color: '#ef4444' },
                  ]
            }
            caption="Gram-Shmidt proyeksiyasi va ortogonal vektorlar"
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun $v_2$ dan $\\frac{(v_2, u_1)}{(u_1, u_1)} u_1$ ni ayiramiz?",
            a: "Bu $v_2$ ning $u_1$ ustidagi soyasi (proyeksiyasi). Soyani olib tashlasak, faqat $u_1$ ga tik bo'lgan tashkil etuvchi qoladi!",
          },
        ]}
      />
    </div>
  );
}

export default function Topic7({ onSelectTopic }) {
  const topic = getTopicById(7);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Gram-Shmidt ortogonallashtirish" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
