import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { eigenvalues2x2, fmtNum, toFraction } from '../utils/mathHelpers';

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

function findEigenvector2x2(A, lambda) {
  const r1a = A[0][0] - lambda;
  const r1b = A[0][1];
  const r2a = A[1][0];
  const r2b = A[1][1] - lambda;
  if (Math.abs(r1a) + Math.abs(r1b) >= Math.abs(r2a) + Math.abs(r2b)) {
    if (Math.abs(r1b) > 1e-7) return [1, -r1a / r1b];
    if (Math.abs(r1a) > 1e-7) return [0, 1];
  } else {
    if (Math.abs(r2b) > 1e-7) return [1, -r2a / r2b];
    if (Math.abs(r2a) > 1e-7) return [0, 1];
  }
  return [1, 0];
}

function AiTutor() {
  const [mat, setMat] = useState(demoOp);
  const [vx, setVx] = useState(1);
  const [vy, setVy] = useState(1);

  const A = normalizeMatrix(mat);
  const eig = eigenvalues2x2(A);
  const avx = A[0][0] * vx + A[0][1] * vy;
  const avy = A[1][0] * vx + A[1][1] * vy;
  const maxC = Math.max(4, Math.abs(vx), Math.abs(vy), Math.abs(avx), Math.abs(avy)) + 1;

  const teachingSteps = [
    {
      title: '1-qadam: Xarakteristik tenglamani tuzamiz (det(A − λE) = 0)',
      explanation: `Matritsa izi tr(A) = a₁₁ + a₂₂ = ${fmtNum(A[0][0])} + ${fmtNum(A[1][1])} = ${fmtNum(eig.trace)}, determinant det(A) = ${fmtNum(eig.det)}.`,
      math: `λ² − (${fmtNum(eig.trace)})·λ + (${fmtNum(eig.det)}) = 0`,
    },
    {
      title: '2-qadam: Diskriminant D va xos qiymatlar (λ₁, λ₂) ni topamiz',
      explanation: 'Kvadrat tenglama formulasini qo‘llaymiz:',
      math:
        eig.type === 'real'
          ? `D = (${fmtNum(eig.trace)})² − 4·(${fmtNum(eig.det)}) = ${fmtNum(eig.disc)} ≥ 0\nλ₁ = (${fmtNum(eig.trace)} + √${fmtNum(Math.max(0, eig.disc))}) / 2 = ${toFraction(eig.l1)}\nλ₂ = (${fmtNum(eig.trace)} − √${fmtNum(Math.max(0, eig.disc))}) / 2 = ${toFraction(eig.l2)}`
          : `D = ${fmtNum(eig.disc)} < 0 (kompleks ildizlar — operator aylanish xususiyatiga ega!)\nλ₁,₂ = ${fmtNum(eig.realPart)} ± ${fmtNum(eig.imagPart)}i`,
    },
  ];

  if (eig.type === 'real') {
    const evec1 = findEigenvector2x2(A, eig.l1);
    const evec2 = findEigenvector2x2(A, eig.l2);
    teachingSteps.push({
      title: '3-qadam: Xos vektorlarni ((A − λE)·v = 0) topamiz',
      explanation: 'Har bir λ uchun bir jinsli sistemani yechib yo‘nalish vektorini olamiz:',
      math: `λ₁ = ${toFraction(eig.l1)} uchun: v₁ = (${toFraction(evec1[0])}, ${toFraction(evec1[1])})ᵀ\nλ₂ = ${toFraction(eig.l2)} uchun: v₂ = (${toFraction(evec2[0])}, ${toFraction(evec2[1])})ᵀ`,
    });
  }

  teachingSteps.push({
    isCheck: true,
    title: '4-qadam: Sinov vektori v ga operator ta’sirini hisoblaymiz (A · v)',
    math: `A·v = [${fmtNum(A[0][0])}·(${fmtNum(vx)}) + ${fmtNum(A[0][1])}·(${fmtNum(vy)}),  ${fmtNum(A[1][0])}·(${fmtNum(vx)}) + ${fmtNum(A[1][1])}·(${fmtNum(vy)})]ᵀ = (${fmtNum(avx)}, ${fmtNum(avy)})ᵀ`,
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Chiziqli Operator va Xos Qiymatlarni O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Operator matritsasi A va v vektorni kiriting — xarakteristik tenglama, xos qiymatlar, xos
          vektorlar va A·v akslanish qadamma-qadam tushuntiriladi.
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

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-2">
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

      <AiAskPills
        faqs={[
          {
            q: "Xos qiymatlar kompleks chiqsa nimani anglatadi?",
            a: "Bu operator tekislikdagi vektorlarni biror burchakka burayotganini bildiradi — hech qanday haqiqiy yo'nalish o'z joyida qolmaydi!",
          },
        ]}
      />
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
