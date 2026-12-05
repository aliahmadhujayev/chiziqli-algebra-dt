import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import {
  det2,
  det3,
  fmtNum,
  invertMatrix,
  minorMatrix,
  multiplyMatrices,
  rrefWithSteps,
  toFraction,
} from '../utils/mathHelpers';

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
      <MatrixView label="[ A | E ] holati" matrix={step.matrix} augmentCol={2} fractionMode />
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

function computeAdjugate3x3(M) {
  const cofactors = Array.from({ length: 3 }, () => Array(3).fill(0));
  const items = [];
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const sign = (i + j) % 2 === 0 ? 1 : -1;
      const minor = minorMatrix(M, i, j);
      const mVal = det2(minor);
      const cof = sign * mVal;
      cofactors[i][j] = cof;
      items.push({ i: i + 1, j: j + 1, sign, mVal, cof });
    }
  }
  const adjugate = cofactors[0].map((_, c) => cofactors.map((r) => r[c]));
  return { cofactors, adjugate, items };
}

function AiTutor() {
  const [size, setSize] = useState(2);
  const [method, setMethod] = useState('adjugate'); // 'adjugate' | 'gauss'
  const [fractionMode, setFractionMode] = useState(true);
  const [mat2, setMat2] = useState([
    [-32, 1],
    [6, 3],
  ]);
  const [mat3, setMat3] = useState([
    [1, 2, 0],
    [0, 1, 1],
    [2, 0, 1],
  ]);

  const M = normalizeMatrix(size === 2 ? mat2 : mat3);
  const detVal = size === 2 ? det2(M) : det3(M);
  const rrefRes = rrefWithSteps(M);
  const invRes = invertMatrix(M);

  const detFormulaText =
    size === 2
      ? `det(A) = (${fmtNum(M[0][0])})·(${fmtNum(M[1][1])}) − (${fmtNum(M[0][1])})·(${fmtNum(M[1][0])}) = ${fmtNum(M[0][0] * M[1][1])} − (${fmtNum(M[0][1] * M[1][0])}) = ${fmtNum(detVal)}`
      : `1-satr bo'yicha Laplas yoyilmasi: ${fmtNum(M[0][0])}·(${fmtNum(det2(minorMatrix(M, 0, 0)))}) − ${fmtNum(M[0][1])}·(${fmtNum(det2(minorMatrix(M, 0, 1)))}) + ${fmtNum(M[0][2])}·(${fmtNum(det2(minorMatrix(M, 0, 2)))}) = ${fmtNum(detVal)}`;

  const adj2 =
    size === 2
      ? [
          [M[1][1], -M[0][1]],
          [-M[1][0], M[0][0]],
        ]
      : null;

  const adj3Info = size === 3 ? computeAdjugate3x3(M) : null;

  const teachingSteps = [
    {
      title: '1-qadam: Determinantni (det(A)) hisoblaymiz',
      explanation:
        Math.abs(detVal) > 1e-8
          ? `Teskari matritsa mavjudligini bilish uchun avval det(A) ni topamiz. Natija ${fmtNum(detVal)} ≠ 0 chiqdi — demak A maxsusmas va teskari matritsa A⁻¹ mavjud!`
          : "Teskari matritsa mavjudligini tekshiramiz. det(A) = 0 chiqdi! Nolga bo'lish mumkin bo'lmagani uchun bu matritsaning teskarisi mavjud emas.",
      math: detFormulaText,
    },
    {
      title: `2-qadam: Gauss usuli bilan matritsa rangini topamiz ⇒ rank(A) = ${rrefRes.rank}`,
      explanation: `Elementar satr almashtirishlari yordamida matritsani pog'onasimon shaklga keltiramiz. Oxirgi matritsada ${rrefRes.rank} ta noldan farqli satr qolgani uchun rank(A) = ${rrefRes.rank}.`,
      content: (
        <div className="flex flex-wrap items-center gap-4 overflow-x-auto pt-1">
          {rrefRes.steps.map((s, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <div className="space-y-1 text-center">
                <MatrixView
                  label={`${idx + 1}. ${s.title}`}
                  matrix={s.matrix}
                  fractionMode={fractionMode}
                />
                <p className="max-w-[14rem] text-xs text-slate-600 dark:text-slate-400">
                  {s.description}
                </p>
              </div>
              {idx < rrefRes.steps.length - 1 && (
                <span className="text-xl font-extrabold text-indigo-500">→</span>
              )}
            </div>
          ))}
        </div>
      ),
    },
  ];

  if (invRes.invertible) {
    if (method === 'gauss') {
      teachingSteps.push({
        title: '3-qadam: Gauss-Jordan usuli ([A | E] → [E | A⁻¹])',
        explanation:
          "Matritsa A yoniga birlik matritsa E ni yozamiz va chap tomon E ga aylangunicha satr amallarini bajaramiz. O'ng tomonda avtomatik ravishda A⁻¹ hosil bo'ladi:",
        content: (
          <div className="space-y-4">
            {invRes.steps.map((s, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="min-w-[13rem] flex-1">
                  <p className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                    {idx + 1}-bosqich: {s.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {s.description}
                  </p>
                </div>
                <MatrixView
                  matrix={s.matrix}
                  augmentCol={size}
                  fractionMode={fractionMode}
                />
              </div>
            ))}
          </div>
        ),
      });
    } else if (size === 2) {
      teachingSteps.push({
        title: "3-qadam: Qo'shma matritsa formulasi bilan A⁻¹ ni topamiz",
        explanation:
          "2×2 matritsa uchun: asosiy diagonal elementlari (a₁₁ va a₂₂) o'rnini almashtiring, yordamchi diagonal elementlarining (a₁₂ va a₂₁) ishorasini o'zgartiring va har birini det(A) ga bo'ling:",
        content: (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="font-mono text-sm font-bold">
                A⁻¹ = (1 / {fmtNum(detVal)}) ·
              </span>
              <MatrixView label="Qo'shma A*" matrix={adj2} />
              <span className="font-mono text-lg font-bold">=</span>
              <MatrixView
                label="Aniq A⁻¹"
                matrix={invRes.inverse}
                fractionMode={fractionMode}
              />
            </div>
            <div className="grid gap-2 font-mono text-xs sm:grid-cols-2 sm:text-sm">
              <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                (A⁻¹)₁₁ = {fmtNum(adj2[0][0])} / ({fmtNum(detVal)}) ={' '}
                <strong>{toFraction(invRes.inverse[0][0])}</strong>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                (A⁻¹)₁₂ = {fmtNum(adj2[0][1])} / ({fmtNum(detVal)}) ={' '}
                <strong>{toFraction(invRes.inverse[0][1])}</strong>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                (A⁻¹)₂₁ = {fmtNum(adj2[1][0])} / ({fmtNum(detVal)}) ={' '}
                <strong>{toFraction(invRes.inverse[1][0])}</strong>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                (A⁻¹)₂₂ = {fmtNum(adj2[1][1])} / ({fmtNum(detVal)}) ={' '}
                <strong>{toFraction(invRes.inverse[1][1])}</strong>
              </div>
            </div>
          </div>
        ),
      });
    } else {
      teachingSteps.push({
        title: "3-qadam: Algebraik to'ldiruvchilar (Aᵢⱼ) va Qo'shma matritsa A*",
        explanation:
          "Har bir element uchun Aᵢⱼ = (−1)ⁱ⁺ʲ·Mᵢⱼ ni hisoblaymiz, so'ngra transponirlab A* qo'shma matritsani tuzamiz va det(A) ga bo'lamiz:",
        content: (
          <div className="space-y-4">
            <div className="grid gap-2 font-mono text-xs sm:grid-cols-3">
              {adj3Info.items.map((it) => (
                <div
                  key={`${it.i}-${it.j}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  A<sub>{it.i}{it.j}</sub> = {it.sign > 0 ? '+' : '−'}({fmtNum(it.mVal)}) ={' '}
                  <strong>{fmtNum(it.cof)}</strong>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <MatrixView label="A* = (Aᵢⱼ)ᵀ" matrix={adj3Info.adjugate} />
              <span className="font-mono text-sm font-bold">÷ ({fmtNum(detVal)}) =</span>
              <MatrixView
                label="A⁻¹"
                matrix={invRes.inverse}
                fractionMode={fractionMode}
              />
            </div>
          </div>
        ),
      });
    }

    const checkProduct = multiplyMatrices(M, invRes.inverse);
    teachingSteps.push({
      isCheck: true,
      title: '4-qadam: Javobni tekshirish (A · A⁻¹ = E)',
      explanation:
        "Topilgan A⁻¹ to'g'ri ekaniga ishonch hosil qilish uchun asl matritsa A ni A⁻¹ ga ko'paytiramiz — natija aniq birlik matritsa E chiqishi shart!",
      content: (
        <div className="flex flex-wrap items-center gap-3 overflow-x-auto">
          <MatrixView label="A" matrix={M} />
          <span className="text-xl font-bold">×</span>
          <MatrixView label="A⁻¹" matrix={invRes.inverse} fractionMode={fractionMode} />
          <span className="text-xl font-bold">=</span>
          <MatrixView label="E (Tekshirildi!)" matrix={checkProduct} />
        </div>
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Rang va Teskari Matritsani Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Matritsa elementlarini kiriting — AI Ustoz determinant, rang va teskari matritsa qanday
          topilishini barcha oraliq qadamlar va aniq kasrlar bilan tushuntirib beradi.
        </p>
      </div>

      {/* Sozlamalar paneli */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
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

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMethod('adjugate')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
              method === 'adjugate'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            Usul 1: Qo&apos;shma matritsa (A*)
          </button>
          <button
            type="button"
            onClick={() => setMethod('gauss')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
              method === 'gauss'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            Usul 2: Gauss-Jordan [A | E]
          </button>
          <button
            type="button"
            onClick={() => setFractionMode((v) => !v)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-sm"
          >
            {fractionMode ? 'Ko‘rinish: Aniq kasr (1/34)' : 'Ko‘rinish: O‘nli son'}
          </button>
        </div>
      </div>

      {/* Kiritish va qisqa natija */}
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
              rank(A) = {rrefRes.rank}
            </span>
          </div>
        </div>

        {invRes.invertible ? (
          <MatrixView
            label="Teskari matritsa A⁻¹"
            matrix={invRes.inverse}
            fractionMode={fractionMode}
          />
        ) : (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200">
            det(A) = 0 bo&apos;lgani uchun A⁻¹ teskari matritsa mavjud emas!
          </div>
        )}
      </div>

      {/* Batafsil qadamma-qadam dars */}
      <TeachingSteps steps={teachingSteps} />

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun A⁻¹ ni o'nli son emas, kasr (masalan, -1/34) ko'rinishida yozish muhim?",
            a: "Matematikada -1/34 ni -0.03 deb yaxlitlasangiz, A · A⁻¹ = E tekshiruvida xatolik yuzaga keladi. Aniq kasr ko'rinishi hech qanday aniqlikni yo'qotmaydi.",
          },
          {
            q: 'Nega det(A) = 0 bo‘lganda teskari matritsa mavjud emas?',
            a: "Teskari matritsa formulasida 1 / det(A) ga bo'lish qatnashadi. Nolga bo'lish mumkin emasligi kabi, det(A) = 0 bo'lgan matritsa ham ma'lumotni yo'qotadi (satrlar chiziqli bog'liq) va orqaga qaytarib bo'lmaydi.",
          },
          {
            q: "Imtihonda Gauss-Jordan qulaymi yoki qo'shma matritsa (A*)?",
            a: "2×2 matritsa uchun qo'shma matritsa usuli (diagonal almashtirish + ishora o'zgartirish) 10 soniyada ishlaydi. 3×3 va kattaroq matritsalarda Gauss-Jordan [A | E] usuli odatda tezroq va xato qilish ehtimoli kamroq.",
          },
        ]}
      />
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
