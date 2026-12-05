import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, rrefWithSteps, toFraction } from '../utils/mathHelpers';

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
  const { rref, rank, steps: rrefSteps } = rrefWithSteps(A);
  const { pivotCols, freeCols, basis } = computeNullspace(rref, 3);

  const equationsText = pivotCols.map((pCol, rIdx) => {
    const terms = freeCols
      .map((fCol) => {
        const coeff = -rref[rIdx][fCol];
        if (Math.abs(coeff) < 1e-8) return null;
        return `(${toFraction(coeff)})·x${fCol + 1}`;
      })
      .filter(Boolean);
    return `x${pCol + 1} = ${terms.length > 0 ? terms.join(' + ') : '0'}`;
  });

  const teachingSteps = [
    {
      title: '1-qadam: Matritsani Gauss-Jordan (RREF) shaklga keltiramiz',
      explanation: 'Satrlar ustida elementar amallar bajarib asosiy (yetakchi) ustunlarni ajratamiz:',
      content: (
        <div className="flex flex-wrap items-center gap-3 overflow-x-auto">
          {rrefSteps.map((s, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <MatrixView label={`${idx + 1}. ${s.title}`} matrix={s.matrix} fractionMode />
              {idx < rrefSteps.length - 1 && <span className="font-bold text-indigo-500">→</span>}
            </div>
          ))}
        </div>
      ),
    },
    {
      title: `2-qadam: Rang va erkin noma'lumlar sonini aniqlaymiz`,
      explanation: `Nol bo'lmagan satrlar soni rank(A) = ${rank}. Noma'lumlar n = 3 ta bo'lgani uchun erkin noma'lumlar soni k = 3 − ${rank} = ${3 - rank} ta.`,
      math:
        basis.length === 0
          ? 'Erkin noma’lumlar yo‘q ⇒ Faqat trivial yechim: x₁ = 0, x₂ = 0, x₃ = 0'
          : `Asosiy noma'lumlar: ${pivotCols.map((c) => `x${c + 1}`).join(', ')}  |  Erkin noma'lumlar: ${freeCols.map((c) => `x${c + 1}`).join(', ')}\n${equationsText.join('\n')}`,
    },
  ];

  if (basis.length > 0) {
    teachingSteps.push({
      title: '3-qadam: Erkin noma’lumlarga (1, 0, ...) berib FYS vektorlarini topamiz',
      explanation: "Har bir erkin noma'lumni navbat bilan 1 ga, qolgan erkinlarini 0 ga tenglashtiramiz:",
      content: (
        <div className="flex flex-wrap gap-5">
          {basis.map((vec, i) => (
            <div key={i} className="space-y-1">
              <p className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                x{freeCols[i] + 1} = 1, qolganlari = 0:
              </p>
              <MatrixView label={`E${i + 1}`} matrix={vec.map((v) => [v])} fractionMode />
            </div>
          ))}
        </div>
      ),
    });

    const firstVec = basis[0];
    const checkProd = A.map((row) =>
      row[0] * firstVec[0] + row[1] * firstVec[1] + row[2] * firstVec[2],
    );
    teachingSteps.push({
      isCheck: true,
      title: '4-qadam: Tekshiruv (A · E₁ = 0)',
      math: `A · E₁ = [${checkProd.map((v) => fmtNum(v)).join(', ')}]ᵀ = [0, 0, 0]ᵀ ✓`,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Bir Jinsli Sistema va FYS Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          3 noma&apos;lumli bir jinsli sistema koeffitsiyentlarini kiriting — Gauss qadamlari, erkin
          noma&apos;lumlar va FYS tuzilishi batafsil ko&apos;rsatiladi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Koeffitsiyentlar A (A·X = 0)" matrix={mat} onChange={setMat} />
        <MatrixView label="Keltirilgan shakl (RREF)" matrix={rref} fractionMode />
      </div>

      <TeachingSteps steps={teachingSteps} />

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun erkin noma'lumlarga aynan 1 va 0 qiymatlar beramiz?",
            a: "Bu eng oddiy chiziqli mustaqil tanlovdir (birlik bazis). Aslida ixtiyoriy chiziqli mustaqil sonlar bersa ham bo'ladi, lekin 1 va 0 hisoblashni juda osonlashtiradi.",
          },
        ]}
      />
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
