import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { fmtNum, rrefWithSteps } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Bir jinsli sistema nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        Barcha ozod hadlari nolga teng bo&apos;lgan sistema <strong>bir jinsli chiziqli tenglamalar
        sistemasi</strong> deyiladi va <strong>A · X = 0</strong> ko&apos;rinishda yoziladi. Bunday
        sistema har doim birgalikda bo&apos;ladi, chunki <code>X = (0, 0, ..., 0)</code>{' '}
        (trivial/nol yechim) uni hamisha qanoatlantiradi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Notrivial (noldan farqli) yechim sharti"
          formula="rank(A) < n   (kvadrat holda: det(A) = 0)"
          note="Bu yerda n — noma'lumlar soni. Agar rank(A) = n bo'lsa, faqat nol yechim mavjud."
        />
        <FormulaCard
          title="Fundamental yechimlar sistemasi (FYS)"
          formula="X = C₁·E₁ + C₂·E₂ + ... + Cₖ·Eₖ"
          note="FYS tarkibidagi chiziqli mustaqil yechimlar soni k = n − rank(A) ga teng."
          accent="emerald"
        />
      </div>

      <TipBox title="FYS tuzish algoritmi">
        1) Matritsa <code>A</code> ni Gauss usulida pog&apos;onasimon shaklga keltiring. 2) Asosiy
        va erkin noma&apos;lumlarni ajrating (<code>k = n − r</code> ta erkin). 3) Har bir erkin
        noma&apos;lumga navbatma-navbat <code>1</code>, qolganlariga <code>0</code> berib FYS
        vektorlarini toping.
      </TipBox>
    </div>
  );
}

const VISUAL_STEPS = [
  {
    shortTitle: 'Boshlang‘ich',
    title: '1-qadam: Sistemani matritsa shaklida yozamiz',
    description: 'x₁ + 2x₂ − x₃ = 0 va 2x₁ + 4x₂ − 2x₃ = 0 sistemasi berilgan (n = 3 noma’lum).',
    render: () => (
      <div className="flex justify-center">
        <MatrixView
          label="A matritsa"
          matrix={[
            [1, 2, -1],
            [2, 4, -2],
          ]}
        />
      </div>
    ),
  },
  {
    shortTitle: 'Gauss qadami',
    title: '2-qadam: R₂ → R₂ − 2·R₁ (nollash)',
    description: '2-satr butunlay nolga aylandi. Demak, rank(A) = 1 < 3 (cheksiz ko‘p yechim bor).',
    render: () => (
      <div className="flex justify-center">
        <MatrixView
          label="Pog'onasimon shakl"
          matrix={[
            [1, 2, -1],
            [0, 0, 0],
          ]}
          highlightRow={0}
        />
      </div>
    ),
  },
  {
    shortTitle: 'Erkin noma’lumlar',
    title: '3-qadam: Asosiy va erkin noma’lumlar',
    description:
      'Asosiy noma’lum: x₁ = −2x₂ + x₃. Erkin noma’lumlar soni k = 3 − 1 = 2 ta (x₂ va x₃).',
    render: () => (
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 font-mono text-base font-bold text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100">
        x₁ = −2·x₂ + 1·x₃
      </div>
    ),
  },
  {
    shortTitle: 'FYS vektorlari',
    title: '4-qadam: Fundamental yechimlar sistemasi (E₁, E₂)',
    description:
      '1) x₂=1, x₃=0 ⇒ x₁ = −2 ⇒ E₁ = (−2, 1, 0). 2) x₂=0, x₃=1 ⇒ x₁ = 1 ⇒ E₂ = (1, 0, 1). Umumiy yechim: X = C₁·E₁ + C₂·E₂.',
    render: () => (
      <div className="flex flex-wrap justify-center gap-6">
        <MatrixView label="E₁" matrix={[[-2], [1], [0]]} />
        <MatrixView label="E₂" matrix={[[1], [0], [1]]} />
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: 'Bir jinsli sistema A·X = 0 haqida qaysi fikr DOIMO to‘g‘ri?',
    options: [
      'Hech qachon yechimga ega emas',
      'Har doim kamida nol yechimga ega',
      'Faqat det(A) ≠ 0 bo‘lganda yechimi bor',
      'Yechimi faqat bitta bo‘ladi',
    ],
    correctIndex: 1,
    explanation: 'X = 0 qo‘yilganda A·0 = 0 ayniyat bajariladi, shu bois bir jinsli sistema har doim birgalikda.',
  },
  {
    question: 'n = 5 ta noma’lumli bir jinsli sistemada rank(A) = 3 bo‘lsa, FYS da nechta vektor bo‘ladi?',
    options: ['3', '5', '2', '8'],
    correctIndex: 2,
    explanation: 'Fundamental yechimlar soni k = n − rank(A) = 5 − 3 = 2 ta.',
  },
  {
    question: '3×3 kvadrat bir jinsli sistema faqat trivial (nol) yechimga ega bo‘lishi uchun:',
    options: ['det(A) = 0', 'det(A) ≠ 0', 'rank(A) = 1', 'rank(A) < 3'],
    correctIndex: 1,
    explanation: 'det(A) ≠ 0 bo‘lganda rank(A) = 3 = n va yagona yechim faqat X = 0 bo‘ladi.',
  },
  {
    question: 'FYS vektorlari o‘zaro qanday bog‘lanishda bo‘ladi?',
    options: [
      'Chiziqli bog‘liq',
      'Chiziqli mustaqil',
      'Har doim teng',
      'Nolga teng',
    ],
    correctIndex: 1,
    explanation: 'Fundamental yechimlar sistemasi yechimlar fazosining bazisidir, ya’ni ular chiziqli mustaqil.',
  },
];

function computeNullspace(rref, cols) {
  const pivotCols = [];
  rref.forEach((row) => {
    const p = row.findIndex((v) => Math.abs(v) > 1e-8);
    if (p !== -1) pivotCols.push(p);
  });
  const freeCols = [];
  for (let c = 0; c < cols; c += 1) {
    if (!pivotCols.includes(c)) freeCols.push(c);
  }
  const basis = freeCols.map((freeCol) => {
    const vec = Array(cols).fill(0);
    vec[freeCol] = 1;
    pivotCols.forEach((pCol, rowIdx) => {
      vec[pCol] = -rref[rowIdx][freeCol];
    });
    return vec;
  });
  return { pivotCols, freeCols, basis };
}

function AiTutor() {
  const [mat, setMat] = useState([
    [1, 2, -1],
    [2, 4, -2],
    [1, 2, -1],
  ]);

  const A = normalizeMatrix(mat);
  const { rref, rank } = rrefWithSteps(A);
  const { freeCols, basis } = computeNullspace(rref, 3);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Bir Jinsli Sistema va FYS Topuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          3 noma&apos;lumli bir jinsli sistema koeffitsiyentlarini kiriting — rang, erkin
          noma&apos;lumlar va fundamental yechimlar sistemasi avtomatik topiladi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Koeffitsiyentlar A (A·X = 0)" matrix={mat} onChange={setMat} />
        <MatrixView label="Keltirilgan shakl (RREF)" matrix={rref} />
      </div>

      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800/70 dark:bg-indigo-950/40">
        <p className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
          Natija: rank(A) = {rank}, Erkin noma&apos;lumlar soni = {3 - rank}
        </p>

        {basis.length === 0 ? (
          <p className="mt-2 font-mono text-base font-bold text-emerald-700 dark:text-emerald-300">
            rank(A) = 3 = n ⇒ Faqat trivial (nol) yechim mavjud: X = (0, 0, 0)ᵀ.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            <p className="text-sm text-indigo-900 dark:text-indigo-200">
              Erkin noma&apos;lumlar:{' '}
              <strong>{freeCols.map((c) => `x${c + 1}`).join(', ')}</strong>. Fundamental yechimlar
              sistemasi (FYS):
            </p>
            <div className="flex flex-wrap gap-4 pt-1">
              {basis.map((vec, i) => (
                <MatrixView
                  key={i}
                  label={`E${i + 1}`}
                  matrix={vec.map((v) => [v])}
                />
              ))}
            </div>
            <p className="pt-2 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
              Umumiy yechim: X = {basis.map((_, i) => `C${i + 1}·E${i + 1}`).join(' + ')}
              {basis.length > 0 && `  (bu yerda E₁ = (${basis[0].map((v) => fmtNum(v)).join(', ')})ᵀ)`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Topic5({ onSelectTopic }) {
  const topic = getTopicById(5);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="FYS qurish bosqichlari" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
