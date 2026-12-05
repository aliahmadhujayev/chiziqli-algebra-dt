import { useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import StepPlayer from '../components/StepPlayer';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, solveODE_RK4 } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Differensial tenglama (DT) nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Differensial tenglama — bu erkli o'zgaruvchi $x$, noma'lum funksiya $y(x)$ va uning hosilalari ($y', y'', \dots, y^{(n)}$) o'zaro bog'langan tenglamadir. Tenglamada qatnashgan eng yuqori hosilaning tartibi tenglama tartibi deyiladi." />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1-tartibli DT va umumiy yechim"
          tex="y' = f(x, y) \implies y = \varphi(x, C)"
          note="Umumiy yechim tarkibida ixtiyoriy o'zgarmas $C$ qatnashadi va cheksiz ko'p egri chiziqlar oilasini beradi."
        />
        <FormulaCard
          title="Koshi masalasi (xususiy yechim)"
          tex="y' = f(x, y), \qquad y(x_0) = y_0"
          note="Boshlang'ich shart $y(x_0) = y_0$ yordamida $C$ qiymati topiladi va yagona integral egri chiziq ajratib olinadi."
          accent="emerald"
        />
      </div>

      <TipBox title="Yo'nalish maydoni va izoklinlar">
        <RichMath text="$y' = f(x, y)$ tenglama tekislikdagi har bir $(x, y)$ nuqtada integral egri chiziqning og'ish burchagini ($k = \operatorname{tg}\alpha = f(x, y)$) belgilaydi. Og'ish burchagi bir xil bo'lgan nuqtalar to'plami ($f(x, y) = C$) izoklin deyiladi." />
      </TipBox>
    </div>
  );
}

const fExp = (_, y) => y;

const VISUAL_STEPS = [
  {
    shortTitle: "Yo'nalish maydoni",
    title: "1-qadam: $y' = y$ tenglamaning yo'nalish maydoni",
    description:
      'Har bir $(x, y)$ nuqtada kichik chiziqcha chizamiz: $y$ katta bo‘lgan sari qiyalik tiklashadi, $y = 0$ da esa gorizontal.',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={2}
        yMin={-3}
        yMax={4}
        slopeFn={fExp}
        caption="y' = y yo'nalish maydoni"
      />
    ),
  },
  {
    shortTitle: 'Umumiy yechim',
    title: '2-qadam: Umumiy yechimlar oilasi $y = C e^x$',
    description:
      'Turli $C$ qiymatlari ($C = 0.5, 1, -1$) uchun yo‘nalish maydoniga urinma bo‘lib o‘tuvchi egri chiziqlar oilasi hosil bo‘ladi.',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={2}
        yMin={-3}
        yMax={4}
        slopeFn={fExp}
        curves={[
          { color: '#64748b', dashed: true, points: solveODE_RK4(fExp, -2, 0.5 * Math.exp(-2), 2) },
          { color: '#4f46e5', points: solveODE_RK4(fExp, -2, Math.exp(-2), 2) },
          { color: '#10b981', dashed: true, points: solveODE_RK4(fExp, -2, -Math.exp(-2), 2) },
        ]}
        caption="C = 0.5 (kulrang), C = 1 (ko‘k), C = −1 (yashil)"
      />
    ),
  },
  {
    shortTitle: 'Koshi masalasi',
    title: '3-qadam: Koshi sharti $y(0) = 1 \\implies y = e^x$',
    description:
      'Boshlang‘ich nuqta $(0, 1)$ dan faqat bitta egri chiziq o‘tadi: $1 = C e^0 \\implies C = 1$.',
    render: () => (
      <OdeGraph
        xMin={-2}
        xMax={2}
        yMin={-3}
        yMax={4}
        slopeFn={fExp}
        curves={[{ color: '#ef4444', strokeWidth: 3.4, points: solveODE_RK4(fExp, -2, Math.exp(-2), 2) }]}
        points={[{ x: 0, y: 1, label: 'Koshi (0, 1)', color: '#ef4444' }]}
        caption="Xususiy yechim: y = eˣ"
      />
    ),
  },
];

const QUIZ_QUESTIONS = [
  {
    question: "$x y'' + (y')^3 - 4y = \\sin x$ differensial tenglamaning tartibi nechaga teng?",
    options: ['$3$-tartibli', '$2$-tartibli', '$1$-tartibli', '$4$-tartibli'],
    correctIndex: 1,
    explanation: "Tenglama tartibi hosilaning darajasi bilan emas, eng yuqori hosila tartibi ($y''$) bilan aniqlanadi — $2$-tartib.",
  },
  {
    question: '1-tartibli differensial tenglamaning umumiy yechimida nechta ixtiyoriy o‘zgarmas $C$ qatnashadi?',
    options: ['$0$ ta', '$1$ ta', '$2$ ta', 'Cheksiz ko‘p'],
    correctIndex: 1,
    explanation: '$n$-tartibli DT ning umumiy yechimida $n$ ta ixtiyoriy o‘zgarmas bo‘ladi ($1$-tartibda $1$ ta).',
  },
  {
    question: 'Koshi masalasi nimadan iborat?',
    options: [
      'Tenglama tartibini oshirishdan',
      'Umumiy yechimdan boshlang‘ich shart $y(x_0) = y_0$ orqali xususiy yechim topishdan',
      'Determinant hisoblashdan',
      'Faqat $C = 0$ qo‘yishdan',
    ],
    correctIndex: 1,
    explanation: "Koshi sharti $y(x_0) = y_0$ oiladan yagona xususiy egri chiziqni ajratish imkonini beradi.",
  },
  {
    question: "$y' = f(x, y)$ tenglamada $f(x, y) = \\text{const}$ chiziqlar nima deyiladi?",
    options: ['Asimptota', 'Izoklin', 'Normal', 'Determinant'],
    correctIndex: 1,
    explanation: 'Urinmalarning og‘ish burchagi o‘zgarmas bo‘lgan nuqtalar to‘plami izoklin deyiladi.',
  },
];

const PRESETS = [
  { id: 'exp', label: "$y' = y$", tex: 'y', fn: (_, y) => y },
  { id: 'linear', label: "$y' = x - y$", tex: 'x - y', fn: (x, y) => x - y },
  { id: 'circle', label: "$y' = -\\frac{x}{y}$", tex: '-\\frac{x}{y}', fn: (x, y) => (Math.abs(y) < 0.12 ? NaN : -x / y) },
  { id: 'logistic', label: "$y' = y(1 - \\frac{y}{3})$", tex: 'y\\left(1 - \\frac{y}{3}\\right)', fn: (_, y) => y * (1 - y / 3) },
];

function AiTutor() {
  const [presetId, setPresetId] = useState('linear');
  const [x0, setX0] = useState(0);
  const [y0, setY0] = useState(1);

  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
  const rightPts = solveODE_RK4(preset.fn, x0, y0, 3.5, 0.05);
  const leftPts = solveODE_RK4(preset.fn, x0, y0, -3.5, 0.05).reverse();
  const fullCurve = [...leftPts.slice(0, -1), ...rightPts];
  const slopeAt0 = preset.fn(x0, y0);
  const angleDeg = Number.isFinite(slopeAt0) ? (Math.atan(slopeAt0) * 180) / Math.PI : 90;

  const teachingSteps = [
    {
      title: `1-qadam: $(${fmtNum(x0)}, ${fmtNum(y0)})$ nuqtada urinma qiyaligini hisoblaymiz`,
      tex: Number.isFinite(slopeAt0)
        ? `y'(${fmtNum(x0)}) = ${preset.tex} \\Big|_{(${fmtNum(x0)}, ${fmtNum(y0)})} = ${fmtNum(slopeAt0)}, \\qquad \\alpha = \\operatorname{arctg}(${fmtNum(slopeAt0)}) \\approx ${fmtNum(angleDeg)}^\\circ`
        : "y_0 = 0 \\implies \\text{maxraj } 0, \\; \\alpha = 90^\\circ \\; (\\text{vertikal urinma})",
    },
    {
      title: '2-qadam: Eyler chiziqli yaqinlashuvi ($\\Delta x = 0.5$)',
      tex: Number.isFinite(slopeAt0)
        ? `y(${fmtNum(x0 + 0.5)}) \\approx y_0 + y'(x_0)\\Delta x = ${fmtNum(y0)} + (${fmtNum(slopeAt0)})\\cdot 0.5 = ${fmtNum(y0 + slopeAt0 * 0.5)}`
        : '\\text{Vertikal nuqta atrofida kichik qadam bilan siljish olinadi.}',
    },
    {
      isCheck: true,
      title: "3-qadam: Yo'nalish maydoni va xususiy yechim uyg'unligi",
      explanation: `Qizil egri chiziq $(${fmtNum(x0)}, ${fmtNum(y0)})$ nuqtadan o'tayotganda har bir ko'k maydon chiziqchasiga urinma bo'lib boradi.`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Yo&apos;nalish Maydoni va Koshi Masalasini O&apos;rgatuvchi
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Tenglama turini tanlang va boshlang&apos;ich nuqtani suring — nuqtadagi hosila qiyaligi va
          integral egri chiziq qanday qurilishi tushuntiriladi.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPresetId(p.id)}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              presetId === p.id
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text={p.label} />
          </button>
        ))}
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="space-y-1 text-sm font-bold">
          <MathTex math={`x_0 = ${fmtNum(x0)}`} />
          <input type="range" min="-2.5" max="2.5" step="0.5" value={x0} onChange={(e) => setX0(Number(e.target.value))} className="w-full accent-indigo-600" />
        </label>
        <label className="space-y-1 text-sm font-bold">
          <MathTex math={`y_0 = ${fmtNum(y0)}`} />
          <input type="range" min="-2.5" max="2.5" step="0.5" value={y0} onChange={(e) => setY0(Number(e.target.value))} className="w-full accent-indigo-600" />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <TeachingSteps steps={teachingSteps} />
        </div>
        <div className="lg:col-span-3">
          <OdeGraph
            xMin={-3.5}
            xMax={3.5}
            yMin={-3.5}
            yMax={3.5}
            slopeFn={preset.fn}
            curves={[{ color: '#ef4444', strokeWidth: 3.2, points: fullCurve }]}
            points={[{ x: x0, y: y0, label: `(${fmtNum(x0)}, ${fmtNum(y0)})` }]}
          />
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun boshlang'ich nuqta o'zgarganda egri chiziq shakli o'zgaradi?",
            a: "Umumiy yechim $y = \\varphi(x, C)$ da har bir $C$ ga bitta chiziq mos keladi. $(x_0, y_0)$ ni o'zgartirganda siz boshqa $C$ qiymatli chiziqni tanlagan bo'lasiz.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic9({ onSelectTopic }) {
  const topic = getTopicById(9);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <StepPlayer steps={VISUAL_STEPS} title="Yo'nalish maydoni va Koshi sharti" />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
