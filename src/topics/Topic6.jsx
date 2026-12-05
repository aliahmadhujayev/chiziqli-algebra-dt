import { useRef, useState } from 'react';
import {
  Shuffle,
  Eraser,
  Sparkles,
  ChevronRight,
  RotateCcw,
  Mic,
  CheckCircle2,
} from 'lucide-react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { det2, det3, fmtNum, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Vektor va uning uzunligi</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Vektor — ham uzunligi, ham yo'nalishi bor kesma: $\vec{a} = (x, y, z)$. Vektorning uzunligi (moduli) oddiy Pifagor teoremasi bilan topiladi:" />
      </p>

      <FormulaCard
        title="Vektor uzunligi (moduli)"
        tex="|\vec{a}| = \sqrt{x^2 + y^2 + z^2}"
        note="Masalan, $\vec{a} = (3, 4, 0)$ uchun $|\vec{a}| = \sqrt{3^2 + 4^2 + 0^2} = \sqrt{25} = 5$."
      />

      <SectionTitle>3 ta asosiy ko&apos;paytma</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        {/* 1. Skalyar */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/70 dark:bg-indigo-950/40">
          <p className="text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">
            1) Skalyar ko&apos;paytma (Natija — ODDIY SON)
          </p>
          <MathTex math="\vec{a} \cdot \vec{b} = x_1 x_2 + y_1 y_2 + z_1 z_2" block />
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <li>
              <strong>Oltin qoida (Perpendikulyarlik):</strong>{' '}
              <RichMath text="Agar $\vec{a} \cdot \vec{b} = 0$ bo'lsa, vektorlar $90^\circ$ (perpendikulyar)!" />
            </li>
            <li>
              <strong>Burchak kosinusi:</strong>{' '}
              <MathTex math="\cos\varphi = \frac{\vec{a} \cdot \vec{b}}{|\vec{a}| \cdot |\vec{b}|}" />
            </li>
          </ul>
        </div>

        {/* 2. Vektor */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
          <p className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
            2) Vektor ko&apos;paytma (Natija — YANGI VEKTOR)
          </p>
          <MathTex
            math="\vec{a} \times \vec{b} = \begin{vmatrix} \vec{i} & \vec{j} & \vec{k} \\ x_1 & y_1 & z_1 \\ x_2 & y_2 & z_2 \end{vmatrix}"
            block
          />
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <li>
              <strong>Geometrik ma&apos;nosi:</strong>{' '}
              <RichMath text="$|\vec{a} \times \vec{b}|$ — parallelogramm yuziga teng!" />
            </li>
            <li>
              <strong>Kollinearlik (parallellik):</strong>{' '}
              <RichMath text="Agar $\vec{a} \times \vec{b} = (0, 0, 0)$ bo'lsa, vektorlar parallel." />
            </li>
          </ul>
        </div>

        {/* 3. Aralash */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/40">
          <p className="text-xs font-extrabold uppercase text-amber-700 dark:text-amber-300">
            3) Aralash ko&apos;paytma (Natija — ODDIY SON)
          </p>
          <MathTex
            math="(\vec{a}, \vec{b}, \vec{c}) = \begin{vmatrix} x_1 & y_1 & z_1 \\ x_2 & y_2 & z_2 \\ x_3 & y_3 & z_3 \end{vmatrix}"
            block
          />
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            <li>
              <strong>Geometrik ma&apos;nosi:</strong>{' '}
              <RichMath text="$|(\vec{a}, \vec{b}, \vec{c})|$ — parallelepiped hajmiga teng!" />
            </li>
            <li>
              <strong>Komplanarlik (bir tekislik):</strong>{' '}
              <RichMath text="Agar $= 0$ bo'lsa, $3$ ta vektor bir tekislikda yotadi." />
            </li>
          </ul>
        </div>
      </div>

      <TipBox title="Qisqa eslatma">
        <RichMath text="Skalyar ko'paytmada natija bitta SON ($\vec{a}\cdot\vec{b}$), vektor ko'paytmada esa ikkalasiga ham perpendikulyar yangi VEKTOR ($\vec{a}\times\vec{b}$) hosil bo'ladi!" />
      </TipBox>
    </div>
  );
}

/**
 * Sichqoncha bilan sudraladigan interaktiv 2D parallelogramm SVG maydoni
 */
function DraggableParallelogram() {
  const [ax, setAx] = useState(3);
  const [ay, setAy] = useState(1);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(3);
  const [dragging, setDragging] = useState(null);
  const svgRef = useRef(null);

  const width = 520;
  const height = 340;
  const pad = 32;
  const minC = -5;
  const maxC = 5;

  const toSvgX = (x) => pad + ((x - minC) / (maxC - minC)) * (width - 2 * pad);
  const toSvgY = (y) => height - pad - ((y - minC) / (maxC - minC)) * (height - 2 * pad);

  const updateFromPointer = (clientX, clientY) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const svgX = ((clientX - rect.left) / rect.width) * width;
    const svgY = ((clientY - rect.top) / rect.height) * height;
    const rawX = minC + ((svgX - pad) / (width - 2 * pad)) * (maxC - minC);
    const rawY = minC + ((height - pad - svgY) / (height - 2 * pad)) * (maxC - minC);
    const snappedX = Math.max(-4, Math.min(4, Math.round(rawX * 2) / 2));
    const snappedY = Math.max(-4, Math.min(4, Math.round(rawY * 2) / 2));

    if (dragging === 'a') {
      setAx(snappedX);
      setAy(snappedY);
    } else if (dragging === 'b') {
      setBx(snappedX);
      setBy(snappedY);
    }
  };

  const sumX = ax + bx;
  const sumY = ay + by;
  const ticks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
        <RichMath text="Ko'k ($\vec{a}$) yoki yashil ($\vec{b}$) vektor uchidagi doirachani sichqoncha bilan sudrang (yoki slayderlarni suring):" />
      </p>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full touch-none select-none"
            onPointerMove={(e) => updateFromPointer(e.clientX, e.clientY)}
            onPointerUp={() => setDragging(null)}
            onPointerLeave={() => setDragging(null)}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={toSvgX(t)}
                  y1={pad}
                  x2={toSvgX(t)}
                  y2={height - pad}
                  stroke="currentColor"
                  className={t === 0 ? 'text-slate-400 dark:text-slate-500' : 'text-slate-200 dark:text-slate-800'}
                  strokeWidth={t === 0 ? 1.8 : 1}
                />
                <line
                  x1={pad}
                  y1={toSvgY(t)}
                  x2={width - pad}
                  y2={toSvgY(t)}
                  stroke="currentColor"
                  className={t === 0 ? 'text-slate-400 dark:text-slate-500' : 'text-slate-200 dark:text-slate-800'}
                  strokeWidth={t === 0 ? 1.8 : 1}
                />
              </g>
            ))}

            {/* Parallelogramm yuzasi */}
            <polygon
              points={`${toSvgX(0)},${toSvgY(0)} ${toSvgX(ax)},${toSvgY(ay)} ${toSvgX(sumX)},${toSvgY(sumY)} ${toSvgX(bx)},${toSvgY(by)}`}
              fill="rgba(99, 102, 241, 0.14)"
              stroke="#94a3b8"
              strokeDasharray="5 4"
              strokeWidth={1.5}
            />

            {/* Yig'indi a + b */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(0)}
              x2={toSvgX(sumX)}
              y2={toSvgY(sumY)}
              stroke="#ef4444"
              strokeWidth={3}
            />
            <circle cx={toSvgX(sumX)} cy={toSvgY(sumY)} r={5} fill="#ef4444" />
            <text
              x={toSvgX(sumX) + 8}
              y={toSvgY(sumY) - 6}
              fill="#ef4444"
              className="text-xs font-extrabold"
            >
              a+b ({fmtNum(sumX)}, {fmtNum(sumY)})
            </text>

            {/* Vektor a */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(0)}
              x2={toSvgX(ax)}
              y2={toSvgY(ay)}
              stroke="#4f46e5"
              strokeWidth={3.2}
            />
            <circle
              cx={toSvgX(ax)}
              cy={toSvgY(ay)}
              r={9}
              fill="#4f46e5"
              stroke="#fff"
              strokeWidth={2}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={() => setDragging('a')}
            />
            <text
              x={toSvgX(ax) + 12}
              y={toSvgY(ay) + 4}
              fill="#4f46e5"
              className="text-xs font-extrabold"
            >
              a ({fmtNum(ax)}, {fmtNum(ay)})
            </text>

            {/* Vektor b */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(0)}
              x2={toSvgX(bx)}
              y2={toSvgY(by)}
              stroke="#10b981"
              strokeWidth={3.2}
            />
            <circle
              cx={toSvgX(bx)}
              cy={toSvgY(by)}
              r={9}
              fill="#10b981"
              stroke="#fff"
              strokeWidth={2}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={() => setDragging('b')}
            />
            <text
              x={toSvgX(bx) + 12}
              y={toSvgY(by) + 4}
              fill="#10b981"
              className="text-xs font-extrabold"
            >
              b ({fmtNum(bx)}, {fmtNum(by)})
            </text>
          </svg>
        </div>

        <div className="space-y-3 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="mb-2 text-xs font-bold uppercase text-slate-500">Slayderlar orqali boshqarish</p>
            <div className="space-y-2 text-xs font-bold">
              <label className="block">
                <span>aₓ = {fmtNum(ax)}</span>
                <input type="range" min="-4" max="4" step="0.5" value={ax} onChange={(e) => setAx(Number(e.target.value))} className="w-full accent-indigo-600" />
              </label>
              <label className="block">
                <span>aᵧ = {fmtNum(ay)}</span>
                <input type="range" min="-4" max="4" step="0.5" value={ay} onChange={(e) => setAy(Number(e.target.value))} className="w-full accent-indigo-600" />
              </label>
              <label className="block">
                <span>bₓ = {fmtNum(bx)}</span>
                <input type="range" min="-4" max="4" step="0.5" value={bx} onChange={(e) => setBx(Number(e.target.value))} className="w-full accent-emerald-600" />
              </label>
              <label className="block">
                <span>bᵧ = {fmtNum(by)}</span>
                <input type="range" min="-4" max="4" step="0.5" value={by} onChange={(e) => setBy(Number(e.target.value))} className="w-full accent-emerald-600" />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
            <MathTex
              math={`\\vec{a} + \\vec{b} = (${fmtNum(ax)} + ${fmtNum(bx)},\\; ${fmtNum(ay)} + ${fmtNum(by)}) = (${fmtNum(sumX)},\\; ${fmtNum(sumY)})`}
              block
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const VEC_CROSS_DEMO_A = [2, 1, 3];
const VEC_CROSS_DEMO_B = [1, 4, 2];

function VisualSteps() {
  const [mode, setMode] = useState('para'); // 'para' | 'dot90' | 'cross'
  const [angleDeg, setAngleDeg] = useState(60);
  const [crossStep, setCrossStep] = useState(0);

  // 2-rejim uchun vektorlar: a = (3, 0), b = 3 * (cos, sin)
  const rad = (angleDeg * Math.PI) / 180;
  const ax90 = 3;
  const ay90 = 0;
  const bx90 = 3 * Math.cos(rad);
  const by90 = 3 * Math.sin(rad);
  const dot90 = ax90 * bx90 + ay90 * by90;
  const isPerp = Math.abs(angleDeg - 90) < 0.5 || Math.abs(dot90) < 1e-6;

  // 3-rejim uchun qadamlar (i, j, k determinant yoyilmasi)
  const crossSteps = [
    {
      title: '1-qadam: $3 \\times 3$ determinantni tuzamiz (1-satrda $\\vec{i}, \\vec{j}, \\vec{k}$)',
      col: -1,
      tex: `\\vec{a} \\times \\vec{b} = \\begin{vmatrix} \\vec{i} & \\vec{j} & \\vec{k} \\\\ 2 & 1 & 3 \\\\ 1 & 4 & 2 \\end{vmatrix}`,
    },
    {
      title: '2-qadam: $+\\vec{i}$ bo‘yicha (1-satr va 1-ustunni yopamiz)',
      col: 0,
      tex: `+\\vec{i} \\cdot \\begin{vmatrix} 1 & 3 \\\\ 4 & 2 \\end{vmatrix} = +\\vec{i} \\cdot (1\\cdot 2 - 3\\cdot 4) = -10\\,\\vec{i}`,
    },
    {
      title: '3-qadam: $-\\vec{j}$ bo‘yicha (shaxmat ishorasi MINUS!)',
      col: 1,
      tex: `-\\vec{j} \\cdot \\begin{vmatrix} 2 & 3 \\\\ 1 & 2 \\end{vmatrix} = -\\vec{j} \\cdot (2\\cdot 2 - 3\\cdot 1) = -1\\,\\vec{j}`,
    },
    {
      title: '4-qadam: $+\\vec{k}$ bo‘yicha va yakuniy vektor',
      col: 2,
      tex: `+\\vec{k} \\cdot \\begin{vmatrix} 2 & 1 \\\\ 1 & 4 \\end{vmatrix} = +7\\,\\vec{k} \\implies \\vec{a} \\times \\vec{b} = (-10, -1, 7)`,
    },
  ];
  const curCross = crossSteps[crossStep];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Vektorlar ustida interaktiv vizual qadamlar
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            3 ta rejimdan birini tanlab geometrik ma&apos;nosini ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'para', label: "1. Qo'shish va Parallelogramm" },
            { id: 'dot90', label: '2. Skalyar va Burchak (90°)' },
            { id: 'cross', label: '3. Vektor ko‘paytma (3×3)' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm ${
                mode === m.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1) Parallelogramm */}
      {mode === 'para' && <DraggableParallelogram />}

      {/* 2) 90 gradus tekshiruvi */}
      {mode === 'dot90' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <label className="min-w-[14rem] flex-1 text-sm font-bold">
              <span>Orasidagi burchak φ = {angleDeg}°</span>
              <input
                type="range"
                min="0"
                max="180"
                step="5"
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="mt-1.5 w-full accent-indigo-600"
              />
            </label>
            <button
              type="button"
              onClick={() => setAngleDeg(90)}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
            >
              90° ga qo&apos;yish
            </button>
          </div>

          <div
            className={`rounded-xl border p-4 text-center transition-colors ${
              isPerp
                ? 'border-emerald-500 bg-emerald-600 text-white shadow-md'
                : 'border-indigo-200 bg-indigo-50/70 text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100'
            }`}
          >
            {isPerp ? (
              <p className="text-lg font-extrabold">
                ✅ PERPENDIKULYAR! (<MathTex math="\vec{a} \cdot \vec{b} = 0" />) — Burchak 90°!
              </p>
            ) : (
              <MathTex
                math={`\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}|\\cos(${angleDeg}^\\circ) = ${fmtNum(dot90)} \\neq 0`}
                block
              />
            )}
          </div>

          <OdeGraph
            xMin={-4}
            xMax={4}
            yMin={-1}
            yMax={4}
            vectors={[
              { x1: ax90, y1: ay90, label: 'a(3,0)', color: '#4f46e5' },
              { x1: bx90, y1: by90, label: `b (${angleDeg}°)`, color: isPerp ? '#10b981' : '#ef4444' },
            ]}
            caption="Slayderni 90° ga keltirib skalyar ko'paytma 0 bo'lishini kuzating"
          />
        </div>
      )}

      {/* 3) Vektor ko'paytma 3x3 qadamlari */}
      {mode === 'cross' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
              {crossStep + 1}-qadam / {crossSteps.length}: <RichMath text={curCross.title} />
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCrossStep(0)}
                disabled={crossStep === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Boshidan</span>
              </button>
              <button
                type="button"
                onClick={() => setCrossStep((s) => Math.min(crossSteps.length - 1, s + 1))}
                disabled={crossStep === crossSteps.length - 1}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                <span>Keyingi qadam</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            <MatrixView
              label="Vektor ko'paytma determinanti"
              matrix={[
                ['$\\vec{i}$', '$\\vec{j}$', '$\\vec{k}$'],
                VEC_CROSS_DEMO_A,
                VEC_CROSS_DEMO_B,
              ]}
              brackets="bars"
              highlightRow={curCross.col >= 0 ? 0 : -1}
              highlightCol={curCross.col}
            />

            <div className="w-full rounded-xl border border-indigo-200 bg-white p-4 dark:border-indigo-800 dark:bg-slate-900">
              <MathTex math={curCross.tex} block />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const QUIZ_QUESTIONS = [
  {
    question: '$\\vec{a} = (3, 4, 0)$ vektorning uzunligi ($|\\vec{a}|$) nechiga teng?',
    options: ['$7$', '$5$', '$12$', '$25$'],
    correctIndex: 1,
    explanation: 'Pifagor teoremasi: $|\\vec{a}| = \\sqrt{3^2 + 4^2 + 0^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$.',
  },
  {
    question: 'Ikki vektor o‘zaro perpendikulyar ($90^\\circ$) bo‘lishi uchun ularning skalyar ko‘paytmasi nechiga teng bo‘lishi kerak?',
    options: ['$1$ ga', '$0$ ga', '$-1$ ga', '$90$ ga'],
    correctIndex: 1,
    explanation: '$\\cos 90^\\circ = 0$ bo‘lgani uchun perpendikulyar vektorlarda $\\vec{a} \\cdot \\vec{b} = 0$ bo‘ladi.',
  },
  {
    question: 'Skalyar ko‘paytma natijasi nima bo‘ladi, vektor ko‘paytma natijasi-chi?',
    options: [
      'Ikkalasi ham son',
      'Skalyar — son, vektor — vektor',
      'Skalyar — vektor, vektor — son',
      'Ikkalasi ham matritsa',
    ],
    correctIndex: 1,
    explanation: 'Skalyar ko‘paytma ($\\vec{a}\\cdot\\vec{b}$) bitta son, vektor ko‘paytma ($\\vec{a}\\times\\vec{b}$) esa yangi vektor beradi.',
  },
  {
    question: '$|\\vec{a} \\times \\vec{b}|$ nimaning geometrik qiymatini beradi?',
    options: [
      'Parallelepiped hajmini',
      '$\\vec{a}$ va $\\vec{b}$ vektorlarga qurilgan parallelogramm yuzini',
      'Vektorlar uzunliklari yig‘indisini',
      'Uchburchak perimetrini',
    ],
    correctIndex: 1,
    explanation: '$|\\vec{a} \\times \\vec{b}| = |\\vec{a}||\\vec{b}|\\sin\\varphi$ — aynan parallelogramm yuziga teng!',
  },
  {
    question: 'Uchta vektor bir tekislikda yotishi (komplanar bo‘lishi) uchun ularning aralash ko‘paytmasi nechiga teng bo‘lishi kerak?',
    options: ['$1$ ga', '$0$ ga', '$3$ ga', 'Manfiy songa'],
    correctIndex: 1,
    explanation: 'Uchta vektor bir tekislikda yotsa, ular hosil qilgan parallelepiped hajmi $|(\\vec{a}, \\vec{b}, \\vec{c})| = 0$ bo‘ladi.',
  },
];

function AiTutor() {
  const [mode, setMode] = useState('dot'); // 'dot' | 'cross' | 'mixed'
  const [a, setA] = useState([3, 1, 0]);
  const [b, setB] = useState([1, 3, 0]);
  const [c, setC] = useState([0, 0, 2]);
  const [pulse, setPulse] = useState(0);

  const handleRandom = () => {
    const randVec = () => [
      Math.floor(Math.random() * 7) - 3,
      Math.floor(Math.random() * 7) - 3,
      Math.floor(Math.random() * 5) - 2,
    ];
    setA(randVec());
    setB(randVec());
    setC(randVec());
    setPulse((p) => p + 1);
  };

  const handlePerpExample = () => {
    if (mode === 'mixed') {
      // Bir tekislikda yotuvchi (komplanar): c = a + b
      const va = [2, 1, 0];
      const vb = [1, 3, 1];
      setA(va);
      setB(vb);
      setC([va[0] + vb[0], va[1] + vb[1], va[2] + vb[2]]);
    } else {
      // Perpendikulyar: (2, 1, 0) va (-1, 2, 0) -> dot = 0
      setA([2, 1, 0]);
      setB([-1, 2, 0]);
    }
    setPulse((p) => p + 1);
  };

  const handleClear = () => {
    setA([0, 0, 0]);
    setB([0, 0, 0]);
    setC([0, 0, 0]);
    setPulse((p) => p + 1);
  };

  const updateCoord = (setter, idx, raw) => {
    const val = raw === '' || raw === '-' ? 0 : Number(raw) || 0;
    setter((prev) => prev.map((v, i) => (i === idx ? val : v)));
  };

  const lenA2 = a[0] ** 2 + a[1] ** 2 + a[2] ** 2;
  const lenB2 = b[0] ** 2 + b[1] ** 2 + b[2] ** 2;
  const lenA = Math.sqrt(lenA2);
  const lenB = Math.sqrt(lenB2);
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cosPhi = lenA > 1e-9 && lenB > 1e-9 ? Math.max(-1, Math.min(1, dot / (lenA * lenB))) : 1;
  const angleDeg = (Math.acos(cosPhi) * 180) / Math.PI;
  const isPerp = lenA > 1e-9 && lenB > 1e-9 && Math.abs(dot) < 1e-8;

  const cross = [
    a[1] * b[2] - a[2] * b[1],
    -(a[0] * b[2] - a[2] * b[0]),
    a[0] * b[1] - a[1] * b[0],
  ];
  const crossLen2 = cross[0] ** 2 + cross[1] ** 2 + cross[2] ** 2;
  const areaPara = Math.sqrt(crossLen2);
  const areaTri = areaPara / 2;

  const mixedDet = det3([a, b, c]);
  const volPara = Math.abs(mixedDet);
  const volPyr = volPara / 6;
  const isCoplanar = Math.abs(mixedDet) < 1e-8;

  let teachingSteps = [];
  let projectorSpeech = '';

  if (mode === 'dot') {
    teachingSteps = [
      {
        title: '1-qadam: Har bir vektorning uzunligini ($|\\vec{a}|, |\\vec{b}|$) topamiz',
        texLines: [
          `|\\vec{a}| = \\sqrt{(${a[0]})^2 + (${a[1]})^2 + (${a[2]})^2} = \\sqrt{${lenA2}} \\approx ${fmtNum(lenA)}`,
          `|\\vec{b}| = \\sqrt{(${b[0]})^2 + (${b[1]})^2 + (${b[2]})^2} = \\sqrt{${lenB2}} \\approx ${fmtNum(lenB)}`,
        ],
      },
      {
        title: '2-qadam: Skalyar ko‘paytma ($\\vec{a} \\cdot \\vec{b}$) ni hisoblaymiz',
        tex: `\\vec{a} \\cdot \\vec{b} = (${a[0]})(${b[0]}) + (${a[1]})(${b[1]}) + (${a[2]})(${b[2]}) = ${a[0] * b[0]} + (${a[1] * b[1]}) + (${a[2] * b[2]}) = ${dot}`,
      },
      {
        isCheck: true,
        title: `3-qadam: Burchak va perpendikulyarlik xulosasi — ${isPerp ? 'PERPENDIKULYAR (90°)!' : `${fmtNum(angleDeg)}°`}`,
        tex: `\\cos\\varphi = \\frac{${dot}}{\\sqrt{${lenA2}} \\cdot \\sqrt{${lenB2}}} \\approx ${fmtNum(cosPhi, 3)} \\implies \\varphi \\approx ${fmtNum(angleDeg)}^\\circ`,
      },
    ];
    projectorSpeech = isPerp
      ? `"Skalyar ko'paytma 0 chiqdi (a · b = 0) — demak bu ikki vektor aniq 90° burchak ostida (perpendikulyar)!"`
      : `"Mos koordinatalarni ko'paytirib qo'shdik: a · b = ${dot}. So'ng uzunliklarga bo'lib orasidagi burchak ${fmtNum(angleDeg)}° ekanini topdik."`;
  } else if (mode === 'cross') {
    const mI = det2([
      [a[1], a[2]],
      [b[1], b[2]],
    ]);
    const mJ = det2([
      [a[0], a[2]],
      [b[0], b[2]],
    ]);
    const mK = det2([
      [a[0], a[1]],
      [b[0], b[1]],
    ]);

    teachingSteps = [
      {
        title: '1-qadam: $\\vec{i}, \\vec{j}, \\vec{k}$ li $3 \\times 3$ determinantni yoyamiz',
        texLines: [
          `+\\vec{i}\\begin{vmatrix} ${a[1]} & ${a[2]} \\\\ ${b[1]} & ${b[2]} \\end{vmatrix} = ${mI}\\,\\vec{i}`,
          `-\\vec{j}\\begin{vmatrix} ${a[0]} & ${a[2]} \\\\ ${b[0]} & ${b[2]} \\end{vmatrix} = ${-mJ}\\,\\vec{j}`,
          `+\\vec{k}\\begin{vmatrix} ${a[0]} & ${a[1]} \\\\ ${b[0]} & ${b[1]} \\end{vmatrix} = ${mK}\\,\\vec{k}`,
        ],
      },
      {
        title: '2-qadam: Natijaviy vektor $\\vec{a} \\times \\vec{b}$',
        tex: `\\vec{a} \\times \\vec{b} = (${cross.join(',\\; ')})`,
      },
      {
        isCheck: true,
        title: '3-qadam: Parallelogramm va uchburchak yuzasi',
        texLines: [
          `S_{\\text{par}} = |\\vec{a} \\times \\vec{b}| = \\sqrt{${crossLen2}} \\approx ${fmtNum(areaPara)}`,
          `S_{\\Delta} = \\frac{1}{2}|\\vec{a} \\times \\vec{b}| \\approx ${fmtNum(areaTri)}`,
        ],
      },
    ];
    projectorSpeech = `"3×3 determinantni 1-satr bo'yicha (+i, -j, +k) yoyib yangi perpendikulyar vektor (${cross.join(', ')}) ni oldik; uning uzunligi parallelogramm yuzini (${fmtNum(areaPara)}) beradi."`;
  } else {
    teachingSteps = [
      {
        title: '1-qadam: 3 ta vektordan tuzilgan $3 \\times 3$ determinantni hisoblaymiz',
        tex: `(\\vec{a}, \\vec{b}, \\vec{c}) = \\begin{vmatrix} ${a[0]} & ${a[1]} & ${a[2]} \\\\ ${b[0]} & ${b[1]} & ${b[2]} \\\\ ${c[0]} & ${c[1]} & ${c[2]} \\end{vmatrix} = ${mixedDet}`,
      },
      {
        title: '2-qadam: Parallelepiped va piramida hajmi',
        texLines: [
          `V_{\\text{parallelepiped}} = |(\\vec{a}, \\vec{b}, \\vec{c})| = ${volPara}`,
          `V_{\\text{piramida}} = \\frac{V}{6} = ${toLatexFrac(volPyr)} \\approx ${fmtNum(volPyr)}`,
        ],
      },
      {
        isCheck: true,
        title: `3-qadam: Komplanarlik xulosasi — ${isCoplanar ? 'Bir tekislikda yotadi!' : 'Bir tekislikda EMAS'}`,
        explanation: isCoplanar
          ? 'Aralash ko‘paytma $0$ ga teng chiqdi — demak bu 3 ta vektor bitta tekislikda (komplanar) joylashgan!'
          : `Aralash ko'paytma $${mixedDet} \\neq 0$ — vektorlar fazoda hajm hosil qiladi, ya'ni bir tekislikda yotmaydi.`,
      },
    ];
    projectorSpeech = isCoplanar
      ? `"Determinant 0 chiqdi, ya'ni hajm = 0 — demak bu uchta vektor bitta tekislikda (komplanar) yotadi!"`
      : `"Determinant moduli parallelepiped hajmini (${volPara}) beradi, uni 6 ga bo'lib uchburchakli piramida hajmini (${fmtNum(volPyr)}) topamiz."`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 3D Vektor Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Rejimni tanlang va koordinatalarni kiriting — barcha hisoblar qadamma-qadam tushuntiriladi.
        </p>
      </div>

      {/* 3 ta rejim */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'dot', label: '1. Skalyar ko‘paytma va burchak (a, b)' },
          { id: 'cross', label: '2. Vektor ko‘paytma va yuza (a × b)' },
          { id: 'mixed', label: '3. Aralash ko‘paytma va hajm (a, b, c)' },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              mode === m.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Tezkor tugmalar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRandom}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>🎲 Tasodifiy misol</span>
        </button>
        <button
          type="button"
          onClick={handlePerpExample}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>{mode === 'mixed' ? '🎲 Komplanar misol' : '🎲 Perpendikulyar misol'}</span>
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Eraser className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          <span>🧹 Tozalash</span>
        </button>
        <button
          type="button"
          onClick={() => setPulse((p) => p + 1)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-95"
        >
          <Sparkles className="h-4 w-4" />
          <span>✨ Hisobla va tushuntir!</span>
        </button>
      </div>

      {/* Koordinatalar kiritish */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
        {[
          { label: '$\\vec{a}$ vektori:', vec: a, setter: setA },
          { label: '$\\vec{b}$ vektori:', vec: b, setter: setB },
          ...(mode === 'mixed' ? [{ label: '$\\vec{c}$ vektori:', vec: c, setter: setC }] : []),
        ].map((item, idx) => (
          <div key={idx} className="space-y-2">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              <RichMath text={item.label} />
            </p>
            <div className="flex gap-2">
              {['x', 'y', 'z'].map((axis, aIdx) => (
                <label key={axis} className="flex items-center gap-1 text-sm">
                  <MathTex math={`${axis}:`} />
                  <input
                    type="number"
                    value={item.vec[aIdx]}
                    onChange={(e) => updateCoord(item.setter, aIdx, e.target.value)}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div key={pulse} className="space-y-5">
        <TeachingSteps steps={teachingSteps} />

        {/* Proyektorda nima deyish kerak? */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100">
          <Mic className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="text-sm sm:text-base">
            <p className="font-extrabold">Proyektorda nima deyish kerak?</p>
            <p className="mt-0.5 leading-relaxed">{projectorSpeech}</p>
          </div>
        </div>
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Skalyar ko'paytma va vektor ko'paytmaning asosiy farqi nimada?",
            a: "Skalyar ko'paytma natijasi bitta SON ($\\vec{a}\\cdot\\vec{b}$), vektor ko'paytma natijasi esa ikkala vektorga perpendikulyar yangi VEKTOR ($\\vec{a}\\times\\vec{b}$).",
          },
        ]}
      />
    </div>
  );
}

export default function Topic6({ onSelectTopic }) {
  const topic = getTopicById(6);
  return (
    <TopicLayout
      topic={topic}
      onSelectTopic={onSelectTopic}
      tabsContent={{
        explanation: <Explanation />,
        visual: <VisualSteps />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
