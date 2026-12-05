import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Vektor va uning asosiy ko‘paytmalari</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Vektor — ham son qiymatiga (uzunligiga), ham yo'nalishiga ega bo'lgan geometrik obyekt. Fazoda koordinatalari bilan $\vec{a} = (a_x, a_y, a_z)$ ko'rinishida beriladi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Vektor uzunligi (modul)"
          tex="|\vec{a}| = \sqrt{a_x^2 + a_y^2 + a_z^2}"
          note="Pifagor teoremasining fazodagi umumlashmasi."
        />
        <FormulaCard
          title="Skalyar ko'paytma (natija — SON)"
          tex="\vec{a} \cdot \vec{b} = a_x b_x + a_y b_y + a_z b_z = |\vec{a}||\vec{b}|\cos\varphi"
          note="Agar $\vec{a} \cdot \vec{b} = 0$ bo'lsa, vektorlar o'zaro perpendikulyar ($\vec{a} \perp \vec{b}$)!"
          accent="emerald"
        />
        <FormulaCard
          title="Vektor ko'paytma (natija — VEKTOR)"
          tex="\vec{c} = \vec{a} \times \vec{b} = \begin{vmatrix} \vec{i} & \vec{j} & \vec{k} \\ a_x & a_y & a_z \\ b_x & b_y & b_z \end{vmatrix}, \quad |\vec{a}\times\vec{b}| = |\vec{a}||\vec{b}|\sin\varphi"
          note="$|\vec{a} \times \vec{b}|$ vektorlar qurgan parallelogramm yuziga teng."
        />
        <FormulaCard
          title="Aralash ko'paytma"
          tex="(\vec{a}, \vec{b}, \vec{c}) = (\vec{a} \times \vec{b}) \cdot \vec{c} = \begin{vmatrix} a_x & a_y & a_z \\ b_x & b_y & b_z \\ c_x & c_y & c_z \end{vmatrix}"
          note="Moduli parallelepiped hajmini beradi. Agar $= 0$ bo'lsa, $3$ ta vektor bir tekislikda (komplanar)."
          accent="amber"
        />
      </div>

      <TipBox title="Kollinearlik va komplanarlik">
        <RichMath text="Ikki vektor kollinear (parallel) bo'lsa, $\vec{a} \times \vec{b} = \vec{0}$. Uchta vektor komplanar (bir tekislikda) bo'lsa, $(\vec{a}, \vec{b}, \vec{c}) = 0$ bo'ladi." />
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Ikki vektor',
    title: '1-qadam: Tekislikda $\\vec{a} = (3, 1)$ va $\\vec{b} = (1, 2)$ vektorlari',
    description: 'Har ikki vektor koordinata boshidan $(0, 0)$ chiqadi.',
    render: () => (
      <OdeGraph
        xMin={-1}
        xMax={5}
        yMin={-1}
        yMax={5}
        vectors={[
          { x1: 3, y1: 1, label: 'a(3,1)', color: '#4f46e5' },
          { x1: 1, y1: 2, label: 'b(1,2)', color: '#10b981' },
        ]}
      />
    ),
  },
  {
    shortTitle: 'Qo‘shish',
    title: '2-qadam: Parallelogramm qoidasi ($\\vec{a} + \\vec{b}$)',
    description: '$\\vec{a} + \\vec{b} = (3+1, 1+2) = (4, 3)$. Bu parallelogrammning katta diagonalidir.',
    render: () => (
      <OdeGraph
        xMin={-1}
        xMax={5}
        yMin={-1}
        yMax={5}
        vectors={[
          { x1: 3, y1: 1, label: 'a', color: '#4f46e5' },
          { x1: 1, y1: 2, label: 'b', color: '#10b981' },
          { x0: 3, y0: 1, x1: 4, y1: 3, color: '#10b981', dashed: true },
          { x0: 1, y0: 2, x1: 4, y1: 3, color: '#4f46e5', dashed: true },
          { x1: 4, y1: 3, label: 'a + b = (4,3)', color: '#ef4444' },
        ]}
      />
    ),
  },
  {
    shortTitle: 'Skalyar va yuza',
    title: '3-qadam: Skalyar ko‘paytma va parallelogramm yuzasi',
    description:
      '$\\vec{a} \\cdot \\vec{b} = 3\\cdot 1 + 1\\cdot 2 = 5$. Vektor ko‘paytma moduli (yuza) $= |3\\cdot 2 - 1\\cdot 1| = 5$.',
    render: () => (
      <div className="grid gap-3 sm:grid-cols-2">
        <FormulaCard title="Skalyar ko'paytma" tex="\vec{a} \cdot \vec{b} = 3\cdot 1 + 1\cdot 2 = 5" />
        <FormulaCard title="Parallelogramm yuzasi" tex="|\vec{a} \times \vec{b}| = |3\cdot 2 - 1\cdot 1| = 5" accent="emerald" />
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: '$\\vec{a} = (2, -3, 1)$ va $\\vec{b} = (4, 2, -2)$ vektorlarning skalyar ko‘paytmasini toping.',
    options: ['$0$', '$16$', '$-2$', '$4$'],
    correctIndex: 0,
    explanation: '$2\\cdot 4 + (-3)\\cdot 2 + 1\\cdot(-2) = 8 - 6 - 2 = 0$. Demak bu vektorlar o‘zaro perpendikulyar!',
  },
  {
    question: '$|\\vec{a} \\times \\vec{b}|$ nimani ifodalaydi?',
    options: [
      'Vektorlar orasidagi burchakni',
      '$\\vec{a}$ va $\\vec{b}$ vektorlar qurgan parallelogramm yuzasini',
      'Parallelepiped hajmini',
      'Vektorlar uzunliklari yig‘indisini',
    ],
    correctIndex: 1,
    explanation: '$|\\vec{a} \\times \\vec{b}| = |\\vec{a}||\\vec{b}|\\sin\\varphi$ — aynan parallelogramm yuzasi formulasidir.',
  },
  {
    question: 'Uchta vektorning komplanar (bir tekislikda yotuvchi) bo‘lish sharti qaysi?',
    options: ['$\\vec{a} \\cdot \\vec{b} = 0$', '$(\\vec{a}, \\vec{b}, \\vec{c}) = 0$', '$\\vec{a} \\times \\vec{b} = 0$', '$|\\vec{a}| = |\\vec{b}| = |\\vec{c}|$'],
    correctIndex: 1,
    explanation: 'Parallelepiped hajmi $|(\\vec{a}, \\vec{b}, \\vec{c})| = 0$ bo‘lganda uchala vektor bitta tekislikda yotadi.',
  },
  {
    question: '$\\vec{a} = (3, 4, 0)$ vektorning uzunligi nechaga teng?',
    options: ['$7$', '$5$', '$12$', '$25$'],
    correctIndex: 1,
    explanation: '$\\sqrt{3^2 + 4^2 + 0^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$.',
  },
];

function AiTutor() {
  const [ax, setAx] = useState(3);
  const [ay, setAy] = useState(1);
  const [az, setAz] = useState(0);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(3);
  const [bz, setBz] = useState(0);

  const lenA2 = ax * ax + ay * ay + az * az;
  const lenB2 = bx * bx + by * by + bz * bz;
  const lenA = Math.sqrt(lenA2);
  const lenB = Math.sqrt(lenB2);
  const dot = ax * bx + ay * by + az * bz;
  const cross = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
  const area = Math.hypot(cross[0], cross[1], cross[2]);
  const cosAngle = lenA > 1e-9 && lenB > 1e-9 ? Math.max(-1, Math.min(1, dot / (lenA * lenB))) : 1;
  const angleDeg = (Math.acos(cosAngle) * 180) / Math.PI;

  const maxCoord =
    Math.max(4, Math.abs(ax), Math.abs(ay), Math.abs(bx), Math.abs(by), Math.abs(ax + bx), Math.abs(ay + by)) + 1;

  const checkDotPerp = cross[0] * ax + cross[1] * ay + cross[2] * az;

  const teachingSteps = [
    {
      title: '1-qadam: Vektorlar uzunligini (modulini) topamiz',
      texLines: [
        `|\\vec{a}| = \\sqrt{(${fmtNum(ax)})^2 + (${fmtNum(ay)})^2 + (${fmtNum(az)})^2} = \\sqrt{${fmtNum(lenA2)}} \\approx ${fmtNum(lenA)}`,
        `|\\vec{b}| = \\sqrt{(${fmtNum(bx)})^2 + (${fmtNum(by)})^2 + (${fmtNum(bz)})^2} = \\sqrt{${fmtNum(lenB2)}} \\approx ${fmtNum(lenB)}`,
      ],
    },
    {
      title: "2-qadam: Skalyar ko'paytma ($\\vec{a} \\cdot \\vec{b}$) va burchak $\\varphi$",
      texLines: [
        `\\vec{a} \\cdot \\vec{b} = (${fmtNum(ax)})(${fmtNum(bx)}) + (${fmtNum(ay)})(${fmtNum(by)}) + (${fmtNum(az)})(${fmtNum(bz)}) = ${fmtNum(dot)}`,
        `\\cos\\varphi = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|} = \\frac{${fmtNum(dot)}}{\\sqrt{${fmtNum(lenA2)}}\\cdot\\sqrt{${fmtNum(lenB2)}}} \\approx ${fmtNum(cosAngle, 3)} \\implies \\varphi \\approx ${fmtNum(angleDeg)}^\\circ`,
      ],
    },
    {
      title: "3-qadam: Vektor ko'paytma ($\\vec{c} = \\vec{a} \\times \\vec{b}$) va parallelogramm yuzasi",
      texLines: [
        `\\vec{a} \\times \\vec{b} = \\begin{vmatrix} \\vec{i} & \\vec{j} & \\vec{k} \\\\ ${fmtNum(ax)} & ${fmtNum(ay)} & ${fmtNum(az)} \\\\ ${fmtNum(bx)} & ${fmtNum(by)} & ${fmtNum(bz)} \\end{vmatrix} = (${cross.map((v) => fmtNum(v)).join(', ')})`,
        `S = |\\vec{a} \\times \\vec{b}| = \\sqrt{(${fmtNum(cross[0])})^2 + (${fmtNum(cross[1])})^2 + (${fmtNum(cross[2])})^2} \\approx ${fmtNum(area)}`,
      ],
    },
    {
      isCheck: true,
      title: "4-qadam: Tekshiruv — $\\vec{c} \\perp \\vec{a}$ sharti ($\\vec{c} \\cdot \\vec{a} = 0$)",
      tex: `\\vec{c} \\cdot \\vec{a} = (${fmtNum(cross[0])})(${fmtNum(ax)}) + (${fmtNum(cross[1])})(${fmtNum(ay)}) + (${fmtNum(cross[2])})(${fmtNum(az)}) = ${fmtNum(checkDotPerp)} \\; \\checkmark`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 3D Vektor Amallarini Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Vektor koordinatalarini kiriting — barcha hisob-kitoblar matematik formulalar bilan
          ko&apos;rsatiladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-2">
        {[
          { label: '$\\vec{a}$ vektori:', vals: [ax, ay, az], setters: [setAx, setAy, setAz] },
          { label: '$\\vec{b}$ vektori:', vals: [bx, by, bz], setters: [setBx, setBy, setBz] },
        ].map((item, idx) => (
          <div key={idx} className="space-y-2">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              <RichMath text={item.label} />
            </p>
            <div className="flex gap-2">
              {['x', 'y', 'z'].map((axis, aIdx) => (
                <label key={axis} className="flex items-center gap-1 text-sm">
                  <MathTex math={`${axis}:`} />
                  <input
                    type="number"
                    value={item.vals[aIdx]}
                    onChange={(e) => item.setters[aIdx](Number(e.target.value) || 0)}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
          <OdeGraph
            xMin={-maxCoord}
            xMax={maxCoord}
            yMin={-maxCoord}
            yMax={maxCoord}
            vectors={[
              { x1: ax, y1: ay, label: 'a', color: '#4f46e5' },
              { x1: bx, y1: by, label: 'b', color: '#10b981' },
              { x1: ax + bx, y1: ay + by, label: 'a+b', color: '#ef4444', dashed: true },
            ]}
            caption="XY tekisligidagi vektorlar proyeksiyasi"
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Skalyar ko'paytma va vektor ko'paytmaning asosiy farqi nimada?",
            a: "Skalyar ko'paytma natijasi bitta SON ($\\vec{a}\\cdot\\vec{b}$), vektor ko'paytma natijasi esa ikkala vektorga perpendikulyar yangi VEKTOR ($\\vec{a}\\times\\vec{b}$).",
          },
        ]}
      />
    </div>
  );
}

export default function Topic6({ onSelectTopic }) {
  const topic = getTopicById(6);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Vektorlar ustida amallar" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
