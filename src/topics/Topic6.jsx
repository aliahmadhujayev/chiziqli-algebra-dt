import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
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
        <strong>Vektor</strong> — ham son qiymatiga (uzunligiga), ham yo&apos;nalishiga ega
        bo&apos;lgan geometrik obyekt. Fazoda koordinatalari bilan{' '}
        <code>a = (aₓ, aᵧ, a_z)</code> ko&apos;rinishida beriladi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Vektor uzunligi (modul)"
          formula="|a| = √(aₓ² + aᵧ² + a_z²)"
          note="Pifagor teoremasining fazodagi umumlashmasi."
        />
        <FormulaCard
          title="Skalyar ko'paytma (natija — SON)"
          formula="a · b = aₓbₓ + aᵧbᵧ + a_zb_z = |a||b|cosφ"
          note="Agar a · b = 0 bo'lsa, vektorlar o'zaro perpendikulyar (a ⊥ b)!"
          accent="emerald"
        />
        <FormulaCard
          title="Vektor ko'paytma (natija — VEKTOR)"
          formula="c = a × b,   |a × b| = |a||b|sinφ"
          note="c vektori ham a ga, ham b ga perpendikulyar. |a × b| ular qurgan parallelogramm yuziga teng."
        />
        <FormulaCard
          title="Aralash ko'paytma (a, b, c)"
          formula="(a, b, c) = (a × b) · c = det([a; b; c])"
          note="Moduli parallelepiped hajmini beradi. Agar = 0 bo'lsa, 3 ta vektor bir tekislikda (komplanar)."
          accent="amber"
        />
      </div>

      <TipBox title="Kollinearlik va komplanarlik">
        Ikki vektor <strong>kollinear (parallel)</strong> bo&apos;lsa, <code>a × b = 0</code> (yoki
        mos koordinatalari proporsional). Uchta vektor <strong>komplanar</strong> (bir tekislikda)
        bo&apos;lsa, aralash ko&apos;paytmasi nolga teng bo&apos;ladi.
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Ikki vektor',
    title: '1-qadam: Tekislikda a = (3, 1) va b = (1, 2) vektorlari',
    description: 'Har ikki vektor koordinata boshidan (0, 0) chiqadi.',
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
    title: '2-qadam: Parallelogramm qoidasi (a + b)',
    description: 'a + b = (3+1, 1+2) = (4, 3). Bu parallelogrammning katta diagonalidir.',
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
      'a · b = 3·1 + 1·2 = 5. Vektor ko‘paytma moduli (yuza) = |3·2 − 1·1| = 5 kvadrat birlik.',
    render: () => (
      <div className="grid gap-3 sm:grid-cols-2">
        <FormulaCard title="Skalyar ko'paytma" formula="a · b = 3·1 + 1·2 = 5" />
        <FormulaCard title="Parallelogramm yuzasi" formula="|a × b| = |3·2 − 1·1| = 5" accent="emerald" />
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: 'a = (2, −3, 1) va b = (4, 2, −2) vektorlarning skalyar ko‘paytmasini toping.',
    options: ['0', '16', '-2', '4'],
    correctIndex: 0,
    explanation: '2·4 + (−3)·2 + 1·(−2) = 8 − 6 − 2 = 0. Demak bu vektorlar o‘zaro perpendikulyar!',
  },
  {
    question: '|a × b| nimani ifodalaydi?',
    options: [
      'Vektorlar orasidagi burchakni',
      'a va b vektorlar qurgan parallelogramm yuzasini',
      'Parallelepiped hajmini',
      'Vektorlar uzunliklari yig‘indisini',
    ],
    correctIndex: 1,
    explanation: '|a × b| = |a||b|sinφ — aynan parallelogramm yuzasi formulasidir.',
  },
  {
    question: 'Uchta vektorning komplanar (bir tekislikda yotuvchi) bo‘lish sharti qaysi?',
    options: ['a · b = 0', '(a, b, c) = 0', 'a × b = 0', '|a| = |b| = |c|'],
    correctIndex: 1,
    explanation: 'Parallelepiped hajmi |(a, b, c)| = 0 bo‘lganda uchala vektor bitta tekislikda yotadi.',
  },
  {
    question: 'a = (3, 4, 0) vektorning uzunligi nechaga teng?',
    options: ['7', '5', '12', '25'],
    correctIndex: 1,
    explanation: '√(3² + 4² + 0²) = √(9 + 16) = √25 = 5.',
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
      explanation: "Har bir koordinatani kvadratga ko'tarib qo'shamiz va ildiz chiqaramiz:",
      math: `|a| = √((${fmtNum(ax)})² + (${fmtNum(ay)})² + (${fmtNum(az)})²) = √${fmtNum(lenA2)} ≈ ${fmtNum(lenA)}\n|b| = √((${fmtNum(bx)})² + (${fmtNum(by)})² + (${fmtNum(bz)})²) = √${fmtNum(lenB2)} ≈ ${fmtNum(lenB)}`,
    },
    {
      title: "2-qadam: Skalyar ko'paytma (a · b) va burchak φ",
      explanation:
        Math.abs(dot) < 1e-8
          ? 'Mos koordinatalarni ko‘paytirib qo‘shamiz. Natija 0 chiqdi — demak vektorlar perpendikulyar (90°)!'
          : 'Mos koordinatalarni ko‘paytirib qo‘shamiz va cosφ = (a · b) / (|a|·|b|) formuladan burchakni topamiz:',
      math: `a · b = (${fmtNum(ax)})(${fmtNum(bx)}) + (${fmtNum(ay)})(${fmtNum(by)}) + (${fmtNum(az)})(${fmtNum(bz)}) = ${fmtNum(dot)}\ncos φ = ${fmtNum(dot)} / (${fmtNum(lenA)} · ${fmtNum(lenB)}) ≈ ${fmtNum(cosAngle, 3)}  ⇒  φ ≈ ${fmtNum(angleDeg)}°`,
    },
    {
      title: "3-qadam: Vektor ko'paytma (c = a × b) va parallelogramm yuzasi",
      explanation: "Determinant yoyilmasi orqali i, j, k komponentlarini hisoblaymiz:",
      math: `cₓ = (${fmtNum(ay)})(${fmtNum(bz)}) − (${fmtNum(az)})(${fmtNum(by)}) = ${fmtNum(cross[0])}\ncᵧ = (${fmtNum(az)})(${fmtNum(bx)}) − (${fmtNum(ax)})(${fmtNum(bz)}) = ${fmtNum(cross[1])}\nc_z = (${fmtNum(ax)})(${fmtNum(by)}) − (${fmtNum(ay)})(${fmtNum(bx)}) = ${fmtNum(cross[2])}\n⇒ a × b = (${cross.map((v) => fmtNum(v)).join(', ')}),  Yuza |a × b| = ${fmtNum(area)}`,
    },
    {
      isCheck: true,
      title: "4-qadam: Tekshiruv — c = a × b vektori a ga perpendikulyarmi?",
      explanation: "Agar to'g'ri hisoblangan bo'lsa, c · a skalyar ko'paytma albatta 0 chiqishi kerak!",
      math: `c · a = (${fmtNum(cross[0])})(${fmtNum(ax)}) + (${fmtNum(cross[1])})(${fmtNum(ay)}) + (${fmtNum(cross[2])})(${fmtNum(az)}) = ${fmtNum(checkDotPerp)} ✓`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 3D Vektor Amallarini Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Vektor koordinatalarini kiriting — uzunlik, burchak, vektor ko&apos;paytma qanday
          hisoblanishi barcha formulalar bilan tushuntiriladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-2">
        {[
          { label: 'a vektori', vals: [ax, ay, az], setters: [setAx, setAy, setAz] },
          { label: 'b vektori', vals: [bx, by, bz], setters: [setBx, setBy, setBz] },
        ].map((item, idx) => (
          <div key={idx} className="space-y-2">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.label}:</p>
            <div className="flex gap-2 font-mono">
              {['x', 'y', 'z'].map((axis, aIdx) => (
                <label key={axis} className="flex items-center gap-1 text-sm">
                  <span>{axis}:</span>
                  <input
                    type="number"
                    value={item.vals[aIdx]}
                    onChange={(e) => item.setters[aIdx](Number(e.target.value) || 0)}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900"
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
            a: "Skalyar ko'paytma natijasi bitta SON (ish, burchak topishda ishlatiladi), vektor ko'paytma natijasi esa ikkala vektorga perpendikulyar yangi VEKTOR (moment, yuza topishda ishlatiladi).",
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
