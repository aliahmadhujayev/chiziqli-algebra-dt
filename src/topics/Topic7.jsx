import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { det2, fmtNum } from '../utils/mathHelpers';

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
  const coef = u1Dot > 1e-9 ? (v2x * v1x + v2y * v1y) / u1Dot : 0;
  const u2x = v2x - coef * v1x;
  const u2y = v2y - coef * v1y;
  const lenU1 = Math.hypot(v1x, v1y);
  const lenU2 = Math.hypot(u2x, u2y);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Bazis va Gram-Shmidt Kalkulyatori (ℝ²)
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Ikki vektor kiriting — chiziqli mustaqillik tekshiriladi va ortonormal bazis quriladi.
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

      {!independent ? (
        <TipBox title="Vektorlar chiziqli bog'liq!" variant="warning">
          det = {fmtNum(d)} = 0. Bu vektorlar bitta to&apos;g&apos;ri chiziq ustida yotadi va ℝ² da
          bazis tashkil eta olmaydi.
        </TipBox>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 font-mono text-sm dark:border-indigo-800/70 dark:bg-indigo-950/40">
            <p className="font-bold text-emerald-700 dark:text-emerald-300">
              det = {fmtNum(d)} ≠ 0 ⇒ Vektorlar bazis hosil qiladi!
            </p>
            <p>1) u₁ = ({fmtNum(v1x)}, {fmtNum(v1y)})</p>
            <p>2) Proyeksiya koeffitsiyenti = {fmtNum(coef)}</p>
            <p>3) Ortogonal u₂ = ({fmtNum(u2x)}, {fmtNum(u2y)})</p>
            <p className="pt-1 font-bold">
              Ortonormal: e₁ = ({fmtNum(v1x / lenU1)}, {fmtNum(v1y / lenU1)}), e₂ = (
              {fmtNum(u2x / lenU2)}, {fmtNum(u2y / lenU2)})
            </p>
          </div>
          <OdeGraph
            xMin={-4}
            xMax={4}
            yMin={-4}
            yMax={4}
            vectors={[
              { x1: v1x, y1: v1y, label: 'u₁', color: '#4f46e5' },
              { x1: v2x, y1: v2y, label: 'v₂', color: '#94a3b8', dashed: true },
              { x1: u2x, y1: u2y, label: 'u₂ (⊥)', color: '#ef4444' },
            ]}
          />
        </div>
      )}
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
