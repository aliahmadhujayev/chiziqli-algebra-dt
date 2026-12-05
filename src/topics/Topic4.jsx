import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { det2, fmtNum, rrefWithSteps } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli algebraik tenglamalar sistemasi (ChATS)</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        Matritsa ko&apos;rinishida <strong>A · X = B</strong> tarzda yoziladigan tenglamalar
        sistemasi 3 ta holatdan biriga ega bo&apos;ladi: <strong>yagona yechim</strong>,{' '}
        <strong>cheksiz ko&apos;p yechim</strong> yoki <strong>yechim yo&apos;q</strong>{' '}
        (birgalikda emas).
      </p>

      <div className="grid gap-4 md:grid-cols-3">
        <FormulaCard
          title="1. Kramer qoidasi"
          formula="xᵢ = Δᵢ / Δ (Δ ≠ 0)"
          note="Faqat tenglamalar va noma'lumlar soni teng hamda Δ ≠ 0 bo'lganda ishlaydi."
        />
        <FormulaCard
          title="2. Matritsa usuli"
          formula="X = A⁻¹ · B"
          note="Teskari matritsa A⁻¹ topilib, ozod hadlar ustuniga ko'paytiriladi."
          accent="emerald"
        />
        <FormulaCard
          title="3. Gauss usuli"
          formula="[ A | B ] → Pog'onasimon"
          note="Har qanday m × n sistema uchun ishlaydigan eng universal usul."
          accent="amber"
        />
      </div>

      <TipBox title="Kroneker-Kapelli teoremasi">
        Sistema birgalikda (yechimga ega) bo&apos;lishi uchun asosiy matritsa rangi{' '}
        <code>rank(A)</code> kengaytirilgan matritsa rangi <code>rank(A|B)</code> ga teng
        bo&apos;lishi zarur va yetarlidir. Agar <code>rank(A) &lt; rank(A|B)</code> bo&apos;lsa —
        yechim yo&apos;q!
      </TipBox>
    </div>
  );
}

const demoSys = [
  [2, 1, 5],
  [1, -1, 1],
];
const demoGauss = rrefWithSteps(demoSys);

const VISUAL_STEPS = [
  {
    shortTitle: 'Geometrik ma’no',
    title: '1-qadam: 2x + y = 5 va x − y = 1 to‘g‘ri chiziqlari',
    description:
      'Har bir chiziqli tenglama tekislikda bitta to‘g‘ri chiziqni beradi. Sistemaning yechimi — bu chiziqlarning kesishish nuqtasi!',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={5}
        yMin={-3}
        yMax={5}
        curves={[
          {
            color: '#4f46e5',
            points: [
              { x: -1, y: 7 },
              { x: 4, y: -3 },
            ],
          },
          {
            color: '#10b981',
            points: [
              { x: -2, y: -3 },
              { x: 5, y: 4 },
            ],
          },
        ]}
        points={[{ x: 2, y: 1, label: 'Kesishish (2, 1)', color: '#ef4444' }]}
        caption="Ko‘k: 2x + y = 5 | Yashil: x − y = 1 | Kesishish nuqtasi: x = 2, y = 1"
      />
    ),
  },
  ...demoGauss.steps.slice(1).map((step, i) => ({
    shortTitle: `Gauss ${i + 1}`,
    title: `Gauss usuli: ${step.title}`,
    description: step.description,
    render: () => (
      <div className="flex justify-center">
        <MatrixView label="[ A | B ]" matrix={step.matrix} augmentCol={2} />
      </div>
    ),
  })),
];

const QUIZ_QUESTIONS = [
  {
    question: 'Kramer qoidasini qo‘llash uchun asosiy shart qaysi?',
    options: ['Δ = 0 bo‘lishi', 'Δ ≠ 0 va kvadrat sistema bo‘lishi', 'B = 0 bo‘lishi', 'Cheksiz yechim bo‘lishi'],
    correctIndex: 1,
    explanation: 'xᵢ = Δᵢ / Δ bo‘lgani uchun asosiy determinant Δ nolga teng bo‘lmasligi shart.',
  },
  {
    question: 'Agar rank(A) = 2 va rank(A|B) = 3 bo‘lsa, sistema haqida nima deyish mumkin?',
    options: ['Yagona yechimga ega', 'Cheksiz ko‘p yechimga ega', 'Yechimga ega emas', 'Faqat nol yechimga ega'],
    correctIndex: 2,
    explanation: "Kroneker-Kapelli teoremasiga ko'ra rank(A) ≠ rank(A|B) bo'lsa, sistema birgalikda emas (yechimsiz).",
  },
  {
    question: 'Ikki noma’lumli 2 ta tenglamadan iborat sistemada to‘g‘ri chiziqlar parallel bo‘lsa:',
    options: ['Yagona yechim bor', 'Cheksiz ko‘p yechim bor', 'Yechim yo‘q', 'Δ > 0'],
    correctIndex: 2,
    explanation: 'Parallel (kesishmaydigan) to‘g‘ri chiziqlar umumiy nuqtaga ega emas, ya’ni yechim yo‘q.',
  },
  {
    question: '3 ta noma’lumli sistemada rank(A) = rank(A|B) = 2 bo‘lsa nechta yechim mavjud?',
    options: ['Yagona', 'Cheksiz ko‘p', 'Yechim yo‘q', '2 ta'],
    correctIndex: 1,
    explanation: 'Rang noma’lumlar sonidan kichik (2 < 3) bo‘lsa, 1 ta erkin noma’lum qoladi va cheksiz ko‘p yechim chiqadi.',
  },
];

function AiTutor() {
  const [a1, setA1] = useState(2);
  const [b1, setB1] = useState(1);
  const [c1, setC1] = useState(5);
  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(-1);
  const [c2, setC2] = useState(1);

  const delta = det2([
    [a1, b1],
    [a2, b2],
  ]);
  const deltaX = det2([
    [c1, b1],
    [c2, b2],
  ]);
  const deltaY = det2([
    [a1, c1],
    [a2, c2],
  ]);

  const hasUnique = Math.abs(delta) > 1e-9;
  const xSol = hasUnique ? deltaX / delta : null;
  const ySol = hasUnique ? deltaY / delta : null;
  const isInfinite = !hasUnique && Math.abs(deltaX) < 1e-9 && Math.abs(deltaY) < 1e-9;

  const makeLinePoints = (a, b, c) => {
    if (Math.abs(b) > 1e-9) {
      return [
        { x: -5, y: (c - a * -5) / b },
        { x: 5, y: (c - a * 5) / b },
      ];
    }
    if (Math.abs(a) > 1e-9) {
      const xv = c / a;
      return [
        { x: xv, y: -5 },
        { x: xv, y: 5 },
      ];
    }
    return [];
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 2×2 Sistema Yechuvchi (Kramer + Grafik)
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Koeffitsiyentlarni kiriting — AI Ustoz Kramer determinantlarini hisoblab, to&apos;g&apos;ri
          chiziqlar kesishuvini chizib beradi.
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 font-mono dark:border-slate-800 dark:bg-slate-800/40">
        {[
          { a: a1, setA: setA1, b: b1, setB: setB1, c: c1, setC: setC1, label: '1-tenglama' },
          { a: a2, setA: setA2, b: b2, setB: setB2, c: c2, setC: setC2, label: '2-tenglama' },
        ].map((eq, idx) => (
          <div key={idx} className="flex flex-wrap items-center gap-2 text-sm font-bold sm:text-base">
            <span className="w-24 font-sans text-xs uppercase text-slate-500">{eq.label}:</span>
            <input
              type="number"
              value={eq.a}
              onChange={(e) => eq.setA(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900"
            />
            <span>x +</span>
            <input
              type="number"
              value={eq.b}
              onChange={(e) => eq.setB(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900"
            />
            <span>y =</span>
            <input
              type="number"
              value={eq.c}
              onChange={(e) => eq.setC(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800/70 dark:bg-indigo-950/40">
          <p className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
            Kramer hisob-kitobi:
          </p>
          <p className="font-mono text-sm">Δ = {fmtNum(delta)}</p>
          <p className="font-mono text-sm">Δₓ = {fmtNum(deltaX)}</p>
          <p className="font-mono text-sm">Δᵧ = {fmtNum(deltaY)}</p>
          <div className="border-t border-indigo-200 pt-3 dark:border-indigo-800">
            {hasUnique ? (
              <p className="font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
                Yagona yechim: x = {fmtNum(xSol)}, y = {fmtNum(ySol)}
              </p>
            ) : isInfinite ? (
              <p className="font-bold text-amber-800 dark:text-amber-300">
                Δ = Δₓ = Δᵧ = 0 ⇒ To&apos;g&apos;ri chiziqlar ustma-ust tushdi: cheksiz ko&apos;p
                yechim!
              </p>
            ) : (
              <p className="font-bold text-rose-700 dark:text-rose-300">
                Δ = 0, lekin Δₓ yoki Δᵧ ≠ 0 ⇒ Chiziqlar parallel: yechim yo&apos;q!
              </p>
            )}
          </div>
        </div>

        <OdeGraph
          xMin={-5}
          xMax={5}
          yMin={-5}
          yMax={5}
          curves={[
            { color: '#4f46e5', points: makeLinePoints(a1, b1, c1) },
            { color: '#10b981', points: makeLinePoints(a2, b2, c2) },
          ]}
          points={
            hasUnique && Math.abs(xSol) <= 5 && Math.abs(ySol) <= 5
              ? [{ x: xSol, y: ySol, label: `(${fmtNum(xSol)}, ${fmtNum(ySol)})` }]
              : []
          }
          caption="Sistemaning geometrik tasviri"
        />
      </div>
    </div>
  );
}

export default function Topic4({ onSelectTopic }) {
  const topic = getTopicById(4);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Sistema yechish: Grafik va Gauss" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
