import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import OdeGraph from '../components/OdeGraph';
import { eigenvalues2x2, fmtNum } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli operator va uning matritsasi</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <strong>Chiziqli operator</strong> <code>A</code> — vektorlarni boshqa vektorlarga
        akslantiruvchi va chiziqlilikni saqlovchi qoida: <code>A(αx + βy) = αA(x) + βA(y)</code>.
        Masalan, tekislikda burish, cho&apos;zish yoki simmetriya — chiziqli operatorlardir.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Xos vektor va xos qiymat"
          formula="A · v = λ · v   (v ≠ 0)"
          note="Operator ta'sirida yo'nalishini o'zgartirmaydigan (faqat λ marta cho'ziladigan) vektor — xos vektor deyiladi."
        />
        <FormulaCard
          title="Xarakteristik tenglama"
          formula="det(A − λ·E) = 0"
          note="2×2 matritsa uchun: λ² − (a₁₁ + a₂₂)·λ + det(A) = 0."
          accent="emerald"
        />
      </div>

      <TipBox title="Yadro (Ker A) va Obraz (Im A)">
        Operator nolga aylantiradigan barcha vektorlar to&apos;plami <strong>yadro (Ker A)</strong>,
        operator qiymatlari to&apos;plami esa <strong>obraz (Im A)</strong> deyiladi:{' '}
        <strong>dim(Ker A) + dim(Im A) = dim V</strong>.
      </TipBox>
    </div>
  );
}

const demoOp = [
  [2, 1],
  [1, 2],
];

const VISUAL_STEPS = [
  {
    shortTitle: 'Operator matritsasi',
    title: '1-qadam: A = [2, 1; 1, 2] simmetrik operatori',
    description: 'Bu operator tekislikdagi vektorlarni cho‘zadi va buradi, ammo ikkita maxsus yo‘nalish o‘zgarmaydi!',
    render: () => (
      <div className="flex justify-center">
        <MatrixView label="Operator A" matrix={demoOp} />
      </div>
    ),
  },
  {
    shortTitle: 'Xos qiymatlar',
    title: '2-qadam: det(A − λE) = 0 tenglamani yechamiz',
    description: '(2 − λ)² − 1 = 0 ⇒ λ₁ = 3, λ₂ = 1.',
    render: () => (
      <FormulaCard title="Xarakteristik tenglama" formula="λ² − 4λ + 3 = 0  ⇒  λ₁ = 3,  λ₂ = 1" />
    ),
  },
  {
    shortTitle: 'Xos vektorlar',
    title: '3-qadam: Xos vektorlarga operator ta’siri',
    description:
      'v₁ = (1, 1) uchun A·v₁ = (3, 3) = 3·v₁ (3 barobar cho‘zildi!). v₂ = (1, −1) uchun A·v₂ = (1, −1) = 1·v₂ (o‘zgarmadi!).',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={4}
        yMin={-2}
        yMax={4}
        vectors={[
          { x1: 1, y1: 1, label: 'v₁(1,1)', color: '#4f46e5' },
          { x1: 3, y1: 3, label: 'A·v₁ = 3v₁', color: '#818cf8', dashed: true },
          { x1: 1, y1: -1, label: 'v₂ = A·v₂', color: '#10b981' },
        ]}
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: 'Qaysi vektorlar chiziqli operatorning xos vektorlari deyiladi?',
    options: [
      'A·v = 0 bo‘ladigan barcha vektorlar',
      'A·v = λ·v (v ≠ 0) shartni qanoatlantiruvchi vektorlar',
      'Uzunligi 1 ga teng vektorlar',
      'Faqat koordinata o‘qlari',
    ],
    correctIndex: 1,
    explanation: 'Operator ta’siridan keyin o‘ziga kollinear (λ·v) bo‘lib qoladigan noldan farqli vektor — xos vektordir.',
  },
  {
    question: 'Xos qiymatlar qaysi tenglamadan topiladi?',
    options: ['det(A) = 0', 'det(A − λE) = 0', 'A·X = B', 'A + λE = 0'],
    correctIndex: 1,
    explanation: '(A − λE)·v = 0 bir jinsli sistemada notrivial yechim bo‘lishi uchun det(A − λE) = 0 bo‘lishi kerak.',
  },
  {
    question: 'A = [5, 0; 0, −2] diagonal matritsaning xos qiymatlari nechaga teng?',
    options: ['5 va −2', '0 va 0', '3 va −10', '5 va 2'],
    correctIndex: 0,
    explanation: 'Diagonal (va uchburchak) matritsaning xos qiymatlari uning bosh diagonal elementlariga teng.',
  },
  {
    question: 'dim(Ker A) + dim(Im A) yig‘indisi nimaga teng?',
    options: ['0', 'det(A)', 'Fazo o‘lchami dim V', '1'],
    correctIndex: 2,
    explanation: 'Yadro o‘lchami (defekt) va obraz o‘lchami (rang) yig‘indisi fazo o‘lchamiga teng.',
  },
];

function AiTutor() {
  const [mat, setMat] = useState(demoOp);
  const [vx, setVx] = useState(1);
  const [vy, setVy] = useState(1);

  const A = normalizeMatrix(mat);
  const eig = eigenvalues2x2(A);
  const avx = A[0][0] * vx + A[0][1] * vy;
  const avy = A[1][0] * vx + A[1][1] * vy;
  const maxC = Math.max(4, Math.abs(vx), Math.abs(vy), Math.abs(avx), Math.abs(avy)) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Chiziqli Operator va Xos Qiymatlar Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Operator matritsasi A va v vektorni kiriting — xarakteristik tenglama, xos qiymatlar va
          A·v akslanish hisoblanadi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Operator A" matrix={mat} onChange={setMat} />
        <div className="space-y-2 font-mono text-sm font-bold">
          <p className="font-sans text-xs uppercase text-slate-500">Sinov vektori v:</p>
          <div className="flex items-center gap-2">
            <span>(</span>
            <input type="number" value={vx} onChange={(e) => setVx(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
            <span>,</span>
            <input type="number" value={vy} onChange={(e) => setVy(Number(e.target.value) || 0)} className="w-16 rounded-lg border px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900" />
            <span>)</span>
          </div>
          <p className="text-indigo-600 dark:text-indigo-400">
            A·v = ({fmtNum(avx)}, {fmtNum(avy)})
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 font-mono text-sm dark:border-indigo-800/70 dark:bg-indigo-950/40">
          <p>
            Xarakteristik tenglama: λ² − ({fmtNum(eig.trace)})λ + ({fmtNum(eig.det)}) = 0
          </p>
          {eig.type === 'real' ? (
            <p className="text-base font-extrabold text-emerald-700 dark:text-emerald-300">
              Haqiqiy xos qiymatlar: λ₁ = {fmtNum(eig.l1)}, λ₂ = {fmtNum(eig.l2)}
            </p>
          ) : (
            <p className="text-base font-extrabold text-amber-700 dark:text-amber-300">
              Kompleks xos qiymatlar: λ₁,₂ = {fmtNum(eig.realPart)} ± {fmtNum(eig.imagPart)}i
            </p>
          )}
          <p className="font-sans text-slate-700 dark:text-slate-300">
            Iz (Trace) = {fmtNum(eig.trace)}, Determinant = {fmtNum(eig.det)}.
          </p>
        </div>

        <OdeGraph
          xMin={-maxC}
          xMax={maxC}
          yMin={-maxC}
          yMax={maxC}
          vectors={[
            { x1: vx, y1: vy, label: 'v', color: '#4f46e5' },
            { x1: avx, y1: avy, label: 'A·v', color: '#ef4444' },
          ]}
          caption="v vektorining A operator ta'siridagi o'zgarishi"
        />
      </div>
    </div>
  );
}

export default function Topic8({ onSelectTopic }) {
  const topic = getTopicById(8);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Xos qiymatlar va vektorlar" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
