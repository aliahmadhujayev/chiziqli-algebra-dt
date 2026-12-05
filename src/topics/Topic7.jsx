import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { det2, fmtNum, toFraction } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli fazo va bazis</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <strong>Chiziqli (vektor) fazo</strong> — qo&apos;shish va songa ko&apos;paytirish amallari
        aniqlangan (8 ta aksiomani qanoatlantiruvchi) elementlar to&apos;plami. Fazoning barcha
        vektorlarini yagona tarzda chiziqli kombinatsiya qilib ifodalash mumkin bo&apos;lgan
        chiziqli mustaqil vektorlar sistemasi <strong>bazis</strong>, ularning soni esa fazoning{' '}
        <strong>o&apos;lchami (dim V)</strong> deyiladi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Yevklid fazosi va norma"
          formula="‖x‖ = √(x, x),   |(x, y)| ≤ ‖x‖·‖y‖"
          note="Skalyar ko'paytma kiritilgan chiziqli fazo Yevklid fazosi deyiladi (Koshi-Bunyakovskiy tengsizligi)."
        />
        <FormulaCard
          title="Gram-Shmidt ortogonallashtirish"
          formula="u₁ = v₁,   u₂ = v₂ − [(v₂, u₁)/(u₁, u₁)] · u₁"
          note="Ixtiyoriy bazisni o'zaro perpendikulyar (ortogonal) bazisga aylantirish algoritmi."
          accent="emerald"
        />
      </div>

      <TipBox title="Ortonormal bazis qulayligi">
        Agar bazis vektorlari o&apos;zaro perpendikulyar va uzunliklari 1 ga teng bo&apos;lsa (
        <code>eᵢ = uᵢ / ‖uᵢ‖</code>), bu <strong>ortonormal bazis</strong> deyiladi — bunda
        vektor koordinatalari oddiy skalyar ko&apos;paytma orqali topiladi!
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Boshlang‘ich bazis',
    title: '1-qadam: v₁ = (3, 1) va v₂ = (2, 3) bazis vektorlari',
    description: 'Ular chiziqli mustaqil, lekin o‘zaro perpendikulyar emas (v₁ · v₂ = 9 ≠ 0).',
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
    title: '2-qadam: v₂ ning v₁ ga proyeksiyasini ayiramiz',
    description:
      'proj = (v₂·u₁ / u₁·u₁)·u₁ = (9 / 10)·(3, 1) = (2.7, 0.9). Shunda u₂ = v₂ − proj = (−0.7, 2.1) — u₁ ga perpendikulyar!',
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
    question: 'ℝ³ fazosida bazis nechta vektordan iborat bo‘ladi?',
    options: ['2 ta', '3 ta', '4 ta', 'Cheksiz ko‘p'],
    correctIndex: 1,
    explanation: "Fazodagi har bir bazis elementlari soni fazoning o'lchamiga (dim ℝ³ = 3) teng.",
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
    question: 'Ortonormal bazis vektorlari e₁, e₂ uchun e₁ · e₂ va ‖e₁‖ nimaga teng?',
    options: ['1 va 0', '0 va 1', '1 va 1', '0 va 0'],
    correctIndex: 1,
    explanation: 'Turli bazis vektorlari ortogonal (e₁·e₂ = 0), har birining uzunligi esa birlik (‖e₁‖ = 1).',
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
      explanation:
        independent
          ? `Vektorlardan tuzilgan determinant det = ${fmtNum(d)} ≠ 0. Demak, v₁ va v₂ chiziqli mustaqil va ℝ² da bazis hosil qiladi!`
          : 'det = 0 chiqdi! Vektorlar bitta to‘g‘ri chiziq ustida yotadi (chiziqli bog‘liq), bazis bo‘la olmaydi.',
      math: `det = (${fmtNum(v1x)})·(${fmtNum(v2y)}) − (${fmtNum(v1y)})·(${fmtNum(v2x)}) = ${fmtNum(d)}`,
    },
  ];

  if (independent) {
    teachingSteps.push({
      title: '2-qadam: Birinchi ortogonal vektor u₁ = v₁ va proyeksiya koeffitsiyenti',
      explanation: "u₁ ni o'zgarishsiz olamiz, so'ngra v₂ ning u₁ yo'nalishidagi proyeksiyasini topamiz:",
      math: `u₁ = (${fmtNum(v1x)}, ${fmtNum(v1y)})\nv₂ · u₁ = (${fmtNum(v2x)})(${fmtNum(v1x)}) + (${fmtNum(v2y)})(${fmtNum(v1y)}) = ${fmtNum(v2u1Dot)}\nu₁ · u₁ = ${fmtNum(v1x)}² + ${fmtNum(v1y)}² = ${fmtNum(u1Dot)}\nProyeksiya koeffitsiyenti k = ${fmtNum(v2u1Dot)} / ${fmtNum(u1Dot)} = ${toFraction(coef)}`,
    });
    teachingSteps.push({
      title: '3-qadam: Proyeksiyani ayirib u₂ (u₁ ga perpendikulyar) ni olamiz',
      explanation: "v₂ dan uning u₁ dagi soyasini (proj) ayirib tashlasak, qolgan qism u₁ ga tik bo'ladi:",
      math: `proj = (${toFraction(coef)}) · (${fmtNum(v1x)}, ${fmtNum(v1y)}) = (${toFraction(projX)}, ${toFraction(projY)})\nu₂ = v₂ − proj = (${toFraction(u2x)}, ${toFraction(u2y)})`,
    });
    teachingSteps.push({
      title: '4-qadam: Uzunlikka bo‘lib ortonormal bazis (e₁, e₂) yasaymiz',
      math: `‖u₁‖ ≈ ${fmtNum(lenU1)},  e₁ = (${fmtNum(v1x / lenU1)}, ${fmtNum(v1y / lenU1)})\n‖u₂‖ ≈ ${fmtNum(lenU2)},  e₂ = (${fmtNum(u2x / lenU2)}, ${fmtNum(u2y / lenU2)})`,
    });
    teachingSteps.push({
      isCheck: true,
      title: '5-qadam: Ortogonallikni tekshiramiz (u₁ · u₂ = 0)',
      math: `u₁ · u₂ = (${fmtNum(v1x)})·(${toFraction(u2x)}) + (${fmtNum(v1y)})·(${toFraction(u2y)}) = ${fmtNum(v1x * u2x + v1y * u2y)} ✓`,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Gram-Shmidt Jarayonini Qadamma-Qadam O&apos;rgatuvchi (ℝ²)
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Ikki vektor kiriting — chiziqli mustaqillik, proyeksiya ayirish va ortonormal bazis
          qurilishi qadamma-qadam ko&apos;rsatiladi.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex items-center gap-2 font-mono text-sm font-bold">
          <span>v₁ = (</span>
          <input type="number" value={v1x} onChange={(e) => setV1x(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
          <span>,</span>
          <input type="number" value={v1y} onChange={(e) => setV1y(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
          <span>)</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-sm font-bold">
          <span>v₂ = (</span>
          <input type="number" value={v2x} onChange={(e) => setV2x(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
          <span>,</span>
          <input type="number" value={v2y} onChange={(e) => setV2y(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
          <span>)</span>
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
            q: "Nima uchun v₂ dan (v₂·u₁)/(u₁·u₁)·u₁ ni ayiramiz?",
            a: "Bu v₂ ning u₁ ustidagi soyasi (proyeksiyasi). Soyani olib tashlasak, faqat u₁ ga tik bo'lgan tashkil etuvchi qoladi!",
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
