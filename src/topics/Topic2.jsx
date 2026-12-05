import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { det2, det3, fmtNum, minorMatrix } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Determinant nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <strong>Determinant</strong> (<code>det(A)</code> yoki <code>|A|</code>) — faqat{' '}
        <strong>kvadrat matritsa</strong> uchun aniqlanadigan yagona son. Geometrik jihatdan, 2×2
        determinant vektorlar hosil qilgan parallelogramm yuzasini (ishora bilan), 3×3 determinant esa
        parallelepiped hajmini bildiradi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="2-tartibli determinant"
          formula="|a  b; c  d| = a·d − b·c"
          note="Asosiy diagonal ko'paytmasidan yordamchi diagonal ko'paytmasi ayiriladi."
        />
        <FormulaCard
          title="Algebraik to'ldiruvchi"
          formula="Aᵢⱼ = (−1)ⁱ⁺ʲ · Mᵢⱼ"
          note="Mᵢⱼ — i-satr va j-ustunni o'chirishdan qoladigan kichik determinant (minor)."
          accent="emerald"
        />
      </div>

      <FormulaCard
        title="Laplas teoremasi (satr bo'yicha yoyish)"
        formula="det(A) = aᵢ₁·Aᵢ₁ + aᵢ₂·Aᵢ₂ + ... + aᵢₙ·Aᵢₙ"
        note="Istalgan satr (yoki ustun) elementlarini o'zining algebraik to'ldiruvchilariga ko'paytirib qo'shish determinantni beradi. Nollar ko'p bo'lgan satrni tanlash hisobni osonlashtiradi!"
        accent="amber"
      />

      <TipBox title="Determinant nolga teng bo'ladigan holatlar">
        Agar matritsaning biror satri (ustuni) to&apos;liq nollardan iborat bo&apos;lsa, yoki ikki
        satr bir xil yoxud o&apos;zaro proporsional bo&apos;lsa, <strong>det(A) = 0</strong>{' '}
        bo&apos;ladi.
      </TipBox>
    </div>
  );
}

const demoM = [
  [2, 1, 3],
  [0, 4, -1],
  [5, 2, 1],
];

const VISUAL_STEPS = [
  {
    shortTitle: '1-satrni tanlash',
    title: '1-qadam: 1-satr bo‘yicha Laplas yoyilmasi',
    description:
      'det(A) = a₁₁·A₁₁ + a₁₂·A₁₂ + a₁₃·A₁₃ formulasini qo‘llaymiz. 1-satr elementlari: 2, 1, 3.',
    render: () => (
      <div className="flex flex-col items-center gap-4">
        <MatrixView label="Matritsa A" matrix={demoM} brackets="bars" highlightRow={0} />
        <p className="font-mono text-base font-bold text-indigo-700 dark:text-indigo-300">
          det(A) = 2·(+M₁₁) + 1·(−M₁₂) + 3·(+M₁₃)
        </p>
      </div>
    ),
  },
  {
    shortTitle: 'A₁₁ ni topish',
    title: '2-qadam: a₁₁ = 2 uchun minor M₁₁ va to‘ldiruvchi A₁₁',
    description:
      '1-satr va 1-ustunni o‘chiramiz. Qolgan 2×2 minor: M₁₁ = 4·1 − (−1)·2 = 6. Ishora (−1)¹⁺¹ = +1 ⇒ A₁₁ = +6.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView matrix={demoM} brackets="bars" highlightRow={0} highlightCol={0} />
        <span className="text-xl font-bold">⇒</span>
        <MatrixView label="M₁₁ = 6" matrix={minorMatrix(demoM, 0, 0)} brackets="bars" />
      </div>
    ),
  },
  {
    shortTitle: 'A₁₂ ni topish',
    title: '3-qadam: a₁₂ = 1 uchun minor M₁₂ va to‘ldiruvchi A₁₂',
    description:
      '1-satr va 2-ustunni o‘chiramiz: M₁₂ = 0·1 − (−1)·5 = 5. Ishora (−1)¹⁺² = −1 ⇒ A₁₂ = −5.',
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MatrixView matrix={demoM} brackets="bars" highlightRow={0} highlightCol={1} />
        <span className="text-xl font-bold">⇒</span>
        <MatrixView label="M₁₂ = 5" matrix={minorMatrix(demoM, 0, 1)} brackets="bars" />
      </div>
    ),
  },
  {
    shortTitle: 'Yakuniy yig‘indi',
    title: '4-qadam: A₁₃ va yakuniy determinant',
    description:
      'M₁₃ = 0·2 − 4·5 = −20, A₁₃ = +M₁₃ = −20. Jami: det(A) = 2·6 + 1·(−5) + 3·(−20) = 12 − 5 − 60 = −53.',
    render: () => (
      <div className="space-y-3 text-center">
        <div className="flex justify-center">
          <MatrixView label="M₁₃ = −20" matrix={minorMatrix(demoM, 0, 2)} brackets="bars" />
        </div>
        <p className="font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
          det(A) = 2·6 − 1·5 + 3·(−20) = −53
        </p>
      </div>
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: '|3  5; 2  4| 2-tartibli determinant qiymatini toping.',
    options: ['2', '22', '-2', '10'],
    correctIndex: 0,
    explanation: '3·4 − 5·2 = 12 − 10 = 2.',
  },
  {
    question: 'a₂₃ elementning algebraik to‘ldiruvchisi A₂₃ qanday ishora bilan olinadi?',
    options: ['Musbat (+)', 'Manfiy (−)', 'Nol (0)', 'Elementning o‘ziga bog‘liq'],
    correctIndex: 1,
    explanation: '(-1)^(2+3) = (-1)^5 = -1, ya’ni manfiy ishora bilan: A₂₃ = -M₂₃.',
  },
  {
    question: 'Agar matritsaning ikki satri o‘zaro almashtirilsa, determinant qanday o‘zgaradi?',
    options: [
      'O‘zgarmaydi',
      '2 marta ortadi',
      'Qarama-qarshi ishoraga o‘zgaradi',
      'Nolga aylanadi',
    ],
    correctIndex: 2,
    explanation: 'Determinantning ikki satri (yoki ustuni) o‘rni almashtirilsa, uning ishorasi qarama-qarshisiga o‘zgaradi.',
  },
  {
    question: 'Laplas teoremasida hisoblashni osonlashtirish uchun qaysi satrni tanlash ma’qul?',
    options: [
      'Faqat 1-satrni',
      'Eng katta sonlar bor satrni',
      'Eng ko‘p nollar qatnashgan satr/ustunni',
      'Oxirgi satrni',
    ],
    correctIndex: 2,
    explanation: "Nol elementlar ko'paytmada yo'qolib ketgani uchun ularning minorini hisoblash shart emas.",
  },
];

function AiTutor() {
  const [size, setSize] = useState(3);
  const [expandRow, setExpandRow] = useState(0);
  const [mat2, setMat2] = useState([
    [4, 3],
    [2, 5],
  ]);
  const [mat3, setMat3] = useState(demoM);

  const m2 = normalizeMatrix(mat2);
  const m3 = normalizeMatrix(mat3);
  const detVal = size === 2 ? det2(m2) : det3(m3);

  const terms3 = [0, 1, 2].map((col) => {
    const val = m3[expandRow][col];
    const sign = (expandRow + col) % 2 === 0 ? 1 : -1;
    const minor = minorMatrix(m3, expandRow, col);
    const mVal = det2(minor);
    const cof = sign * mVal;
    return { col, val, sign, minor, mVal, cof, prod: val * cof };
  });

  const teachingSteps =
    size === 2
      ? [
          {
            title: "Asosiy diagonal ko'paytmasini topamiz",
            explanation: "Chap yuqoridan o'ng pastga qarab elementlarni ko'paytiramiz:",
            math: `a₁₁ · a₂₂ = (${fmtNum(m2[0][0])}) · (${fmtNum(m2[1][1])}) = ${fmtNum(m2[0][0] * m2[1][1])}`,
          },
          {
            title: "Yordamchi diagonal ko'paytmasini ayiramiz",
            explanation: "O'ng yuqoridan chap pastga ko'paytmani topib, birinchisidan ayiramiz:",
            math: `a₁₂ · a₂₁ = (${fmtNum(m2[0][1])}) · (${fmtNum(m2[1][0])}) = ${fmtNum(m2[0][1] * m2[1][0])}\ndet(A) = ${fmtNum(m2[0][0] * m2[1][1])} − (${fmtNum(m2[0][1] * m2[1][0])}) = ${fmtNum(detVal)}`,
          },
        ]
      : [
          {
            title: `${expandRow + 1}-satr bo'yicha Laplas yoyilmasini yozamiz`,
            explanation: `${expandRow + 1}-satr elementlari [${m3[expandRow].map((v) => fmtNum(v)).join(', ')}] ni ularning algebraik to'ldiruvchilariga ko'paytiramiz:`,
            math: `det(A) = a${expandRow + 1}₁·A${expandRow + 1}₁ + a${expandRow + 1}₂·A${expandRow + 1}₂ + a${expandRow + 1}₃·A${expandRow + 1}₃`,
          },
          ...terms3.map((t) => ({
            title: `Element a${expandRow + 1}${t.col + 1} = ${fmtNum(t.val)} uchun minor va to'ldiruvchi`,
            explanation: `${expandRow + 1}-satr va ${t.col + 1}-ustunni o'chiramiz. Ishora (−1)^(${expandRow + 1}+${t.col + 1}) = ${t.sign > 0 ? '+1' : '−1'}.`,
            content: (
              <div className="flex flex-wrap items-center gap-4">
                <MatrixView
                  label={`M${expandRow + 1}${t.col + 1}`}
                  matrix={t.minor}
                  brackets="bars"
                />
                <div className="font-mono text-sm">
                  <p>
                    M = ({fmtNum(t.minor[0][0])})·({fmtNum(t.minor[1][1])}) − ({fmtNum(t.minor[0][1])})·({fmtNum(t.minor[1][0])}) ={' '}
                    <strong>{fmtNum(t.mVal)}</strong>
                  </p>
                  <p>
                    A<sub>{expandRow + 1}{t.col + 1}</sub> = {t.sign > 0 ? '+' : '−'}({fmtNum(t.mVal)}) ={' '}
                    <strong>{fmtNum(t.cof)}</strong> ⇒ qo&apos;shiluvchi = {fmtNum(t.val)}·({fmtNum(t.cof)}) ={' '}
                    <strong className="text-indigo-600 dark:text-indigo-400">{fmtNum(t.prod)}</strong>
                  </p>
                </div>
              </div>
            ),
          })),
          {
            isCheck: true,
            title: "Yakuniy yig'indini hisoblaymiz",
            math: `det(A) = ${terms3.map((t) => `(${fmtNum(t.prod)})`).join(' + ')} = ${fmtNum(detVal)}`,
          },
        ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Determinant va Laplasni Qadamma-Qadam O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          O&apos;lchamni va matritsa sonlarini kiriting — har bir minor va algebraik to&apos;ldiruvchi
          qanday topilishi ko&apos;rsatiladi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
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
            {n} × {n} Determinant
          </button>
        ))}

        {size === 3 && (
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300">
            <span>Yoyish satri:</span>
            <select
              value={expandRow}
              onChange={(e) => setExpandRow(Number(e.target.value))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={0}>1-satr</option>
              <option value={1}>2-satr</option>
              <option value={2}>3-satr</option>
            </select>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        {size === 2 ? (
          <MatrixInput label="det(A)" matrix={mat2} onChange={setMat2} brackets="bars" />
        ) : (
          <MatrixInput label="det(A)" matrix={mat3} onChange={setMat3} brackets="bars" />
        )}
        <div className="rounded-xl bg-indigo-600 px-5 py-3 text-white shadow-sm dark:bg-indigo-500">
          <p className="text-xs font-bold uppercase opacity-80">Natija</p>
          <p className="font-mono text-2xl font-extrabold">det(A) = {fmtNum(detVal)}</p>
        </div>
      </div>

      <TeachingSteps steps={teachingSteps} />

      <AiAskPills
        faqs={[
          {
            q: "Laplas teoremasida boshqa satrni tanlasam natija o'zgaradimi?",
            a: "Yo'q! Qaysi satr yoki ustunni tanlasangiz ham determinant qiymati aynan bir xil chiqadi. Shu usul bilan o'zingizni tekshirishingiz ham mumkin.",
          },
          {
            q: "Ishoralarni (+, −) qanday tez eslab qolish mumkin?",
            a: "Shaxmat taxtasi kabi: burchakdagi a₁₁ dan '+' bilan boshlang, keyin har qadamda ishora almashadi (+ − + / − + − / + − +).",
          },
        ]}
      />
    </div>
  );
}

export default function Topic2({ onSelectTopic }) {
  const topic = getTopicById(2);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Laplas teoremasi bo'yicha yoyish" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
