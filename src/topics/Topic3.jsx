import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { det2, det3, fmtNum, invertMatrix, rrefWithSteps } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Matritsa rangi nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <strong>Matritsa rangi</strong> (<code>rank(A)</code> yoki <code>r(A)</code>) — matritsadagi
        chiziqli mustaqil satrlar (yoki ustunlar) soni, shuningdek nolga teng bo&apos;lmagan eng
        katta tartibli minorning tartibidir. Elementar almashtirishlar (satrlar o&apos;rnini
        almashtirish, nol bo&apos;lmagan songa ko&apos;paytirish, bir satrni boshqasiga qo&apos;shish)
        matritsa rangini o&apos;zgartirmaydi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Teskari matritsa ta'rifi"
          formula="A · A⁻¹ = A⁻¹ · A = E"
          note="Faqat kvadrat va det(A) ≠ 0 (maxsusmas) matritsalar teskarilanuvchidir."
        />
        <FormulaCard
          title="Gauss-Jordan usuli"
          formula="[ A | E ]  →  [ E | A⁻¹ ]"
          note="Chap tomonda birlik matritsa E hosil qilinsa, o'ng tomonda avtomatik A⁻¹ chiqadi."
          accent="emerald"
        />
      </div>

      <TipBox title="2×2 matritsa uchun tezkor formula">
        Agar <code>A = [a, b; c, d]</code> va <code>Δ = ad − bc ≠ 0</code> bo&apos;lsa, teskari
        matritsa: <strong>A⁻¹ = (1/Δ) · [d, −b; −c, a]</strong> (asosiy diagonal o&apos;rni
        almashadi, yordamchi diagonal ishorasi o&apos;zgaradi).
      </TipBox>
    </div>
  );
}

const demoInv = invertMatrix([
  [2, 1],
  [5, 3],
]);

const VISUAL_STEPS = demoInv.steps.map((step, idx) => ({
  shortTitle: `${idx + 1}-qadam`,
  title: step.title,
  description: step.description,
  render: () => (
    <div className="flex justify-center overflow-x-auto">
      <MatrixView label="[ A | E ] holati" matrix={step.matrix} augmentCol={2} />
    </div>
  ),
}));

const QUIZ_QUESTIONS = [
  {
    question: "3 × 5 o'lchamli matritsaning rangi ko'pi bilan nechaga teng bo'lishi mumkin?",
    options: ['5', '3', '8', '15'],
    correctIndex: 1,
    explanation: 'Matritsa rangi doimo min(satrlar soni, ustunlar soni) dan oshmaydi: min(3, 5) = 3.',
  },
  {
    question: 'Kvadrat A matritsaning teskarisi A⁻¹ qachon mavjud bo‘ladi?',
    options: ['det(A) = 0 bo‘lganda', 'det(A) ≠ 0 bo‘lganda', 'Faqat birlik matritsa uchun', 'Har doim'],
    correctIndex: 1,
    explanation: "Teskari matritsa mavjud bo'lishi uchun zarur va yetarli shart — det(A) ≠ 0.",
  },
  {
    question: '4 × 4 birlik matritsa E ning rangi nechaga teng?',
    options: ['1', '0', '4', '16'],
    correctIndex: 2,
    explanation: '4 × 4 birlik matritsada 4 ta chiziqli mustaqil satr mavjud, demak rank(E) = 4.',
  },
  {
    question: 'Agar A = [1, 2; 2, 4] bo‘lsa, uning rangi nechaga teng?',
    options: ['2', '1', '0', '4'],
    correctIndex: 1,
    explanation: '2-satr 1-satrning 2 ga ko‘paytmasidan iborat (proporsional), det(A) = 0, demak rang = 1.',
  },
];

function AiTutor() {
  const [size, setSize] = useState(2);
  const [mat2, setMat2] = useState([
    [2, 1],
    [5, 3],
  ]);
  const [mat3, setMat3] = useState([
    [1, 2, 0],
    [0, 1, 1],
    [2, 0, 1],
  ]);

  const M = normalizeMatrix(size === 2 ? mat2 : mat3);
  const detVal = size === 2 ? det2(M) : det3(M);
  const { rank } = rrefWithSteps(M);
  const invRes = invertMatrix(M);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Rang va Teskari Matritsa Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Matritsani kiriting — tizim determinantni, matritsa rangini va Gauss-Jordan orqali
          teskari matritsani hisoblab beradi.
        </p>
      </div>

      <div className="flex gap-2">
        {[2, 3].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setSize(n)}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              size === n
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {n} × {n} Matritsa
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        {size === 2 ? (
          <MatrixInput label="Matritsa A" matrix={mat2} onChange={setMat2} />
        ) : (
          <MatrixInput label="Matritsa A" matrix={mat3} onChange={setMat3} />
        )}

        <div className="space-y-2">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-xs font-bold uppercase text-slate-500">Determinant: </span>
            <span className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
              det(A) = {fmtNum(detVal)}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-xs font-bold uppercase text-slate-500">Matritsa rangi: </span>
            <span className="font-mono text-base font-extrabold text-indigo-600 dark:text-indigo-400">
              rank(A) = {rank}
            </span>
          </div>
        </div>

        {invRes.invertible ? (
          <MatrixView label="Teskari matritsa A⁻¹" matrix={invRes.inverse} />
        ) : (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200">
            det(A) = 0 bo&apos;lgani uchun A⁻¹ teskari matritsa mavjud emas (maxsus matritsa).
          </div>
        )}
      </div>

      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/70 dark:bg-indigo-950/40">
        <p className="mb-2 text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
          AI Ustoz xulosasi:
        </p>
        <p className="text-sm leading-relaxed text-indigo-900 dark:text-indigo-200">
          Matritsa rangi <strong>{rank}</strong> ga teng.{' '}
          {invRes.invertible
            ? `Determinant ${fmtNum(detVal)} ≠ 0 bo'lgani uchun matritsa to'liq rangga ega va yagona teskari matritsa A⁻¹ topildi.`
            : "Determinant nolga teng va pog'onasimon shaklda nol satr paydo bo'lgani uchun teskari matritsa mavjud emas."}
        </p>
      </div>
    </div>
  );
}

export default function Topic3({ onSelectTopic }) {
  const topic = getTopicById(3);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Gauss-Jordan usulida A⁻¹ topish" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
