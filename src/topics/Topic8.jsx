import { useState } from 'react';
import { Shuffle, Eraser, Sparkles, Play, RotateCcw, Mic } from 'lucide-react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { eigenvalues2x2, fmtNum, matrixToLatex, toLatexFrac } from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Chiziqli operator nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Chiziqli operator — bu vektorni qabul qilib, uni boshqa vektorga aylantirib beradigan &ldquo;mashina&rdquo;: $y = A \cdot x$. Masalan, vektorni cho'zish, biror burchakka burish yoki oynadek aks ettirish — bularning hammasi chiziqli operatorlardir." />
      </p>

      <SectionTitle>3 ta eng mashhur chiziqli operator</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) Birlik (ayniy) operator"
          tex="E = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}"
          note="Vektorni umuman o'zgartirmaydi ($E \cdot x = x$). Matritsasi — oddiy birlik matritsa $E$."
        />
        <FormulaCard
          title="2) O'xshashlik (cho'zish) operatori"
          tex="k \cdot E = \begin{pmatrix} k & 0 \\ 0 & k \end{pmatrix}"
          note="Har bir vektorni $k$ marta cho'zadi ($k > 1$) yoki qisqartiradi ($0 < k < 1$)."
          accent="emerald"
        />
        <FormulaCard
          title="3) Burish operatori"
          tex="R(\alpha) = \begin{pmatrix} \cos\alpha & -\sin\alpha \\ \sin\alpha & \cos\alpha \end{pmatrix}"
          note="Tekislikdagi har bir vektorni soat strelkasiga qarshi $\alpha$ burchakka buradi."
          accent="amber"
        />
      </div>

      <SectionTitle>Xos son ($\lambda$) va Xos vektor nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Operator ta'sir qilganda tekislikdagi deyarli hamma vektorlar burilib ketadi. Lekin shunday maxsus &ldquo;xos vektorlar&rdquo; borki, ular o'z yo'nalishini saqlab qoladi — ular faqat $\lambda$ marta cho'ziladi yoki qisqaradi:" />
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Xos vektor ta'rifi"
          tex="A \cdot x = \lambda \cdot x \quad (x \neq 0)"
          note="Bu yerda $\lambda$ — xos son (cho'zilish koeffitsiyenti), $x$ — xos vektor."
        />
        <FormulaCard
          title="Xos sonni topish (Xarakteristik tenglama)"
          tex="\det(A - \lambda E) = 0"
          note="Ushbu tenglamani yechib $\lambda_1, \lambda_2$ xos sonlar topiladi, so'ngra $(A - \lambda E)x = 0$ dan xos vektorlar olinadi."
          accent="emerald"
        />
      </div>

      <TipBox title="Yangi bazisga o'tish (qisqa eslatma)">
        <RichMath text="Agar biz boshqa bazisga o'tsak ($T$ — o'tish matritsasi), xuddi shu operatorning yangi bazisdagi matritsasi $A' = T^{-1} \cdot A \cdot T$ formula bilan topiladi." />
      </TipBox>
    </div>
  );
}

/**
 * 1-rejim: Operator mashinasi (Burish + Cho'zish) SVG
 */
function OperatorMachineVisual() {
  const [alpha, setAlpha] = useState(30);
  const [kScale, setKScale] = useState(1.4);

  const rad = (alpha * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  // Operator matritsasi M = k * R(alpha)
  const m00 = kScale * cosA;
  const m01 = -kScale * sinA;
  const m10 = kScale * sinA;
  const m11 = kScale * cosA;

  const applyM = (x, y) => [m00 * x + m01 * y, m10 * x + m11 * y];

  // Boshlang'ich birlik kvadrat uchlari
  const sq = [
    [0, 0],
    [1.4, 0],
    [1.4, 1.4],
    [0, 1.4],
  ];
  const sqTrans = sq.map(([x, y]) => applyM(x, y));

  const vecX = [2, 0.5];
  const vecY = applyM(vecX[0], vecX[1]);

  const width = 480;
  const height = 340;
  const pad = 28;
  const minC = -4;
  const maxC = 4;
  const toSvgX = (x) => pad + ((x - minC) / (maxC - minC)) * (width - 2 * pad);
  const toSvgY = (y) => height - pad - ((y - minC) / (maxC - minC)) * (height - 2 * pad);

  const toPoly = (pts) => pts.map(([x, y]) => `${toSvgX(x)},${toSvgY(y)}`).join(' ');

  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/40">
        <label className="text-sm font-bold">
          <span>Burish burchagi α = {alpha}°</span>
          <input
            type="range"
            min="-180"
            max="180"
            step="5"
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
            className="mt-1.5 w-full accent-indigo-600"
          />
        </label>
        <label className="text-sm font-bold">
          <span>Cho&apos;zish koeffitsiyenti k = {fmtNum(kScale)}</span>
          <input
            type="range"
            min="0.5"
            max="2.2"
            step="0.1"
            value={kScale}
            onChange={(e) => setKScale(Number(e.target.value))}
            className="mt-1.5 w-full accent-emerald-600"
          />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-3 dark:border-slate-700 dark:bg-slate-900">
          <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full select-none">
            {[-3, -2, -1, 0, 1, 2, 3].map((t) => (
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

            {/* Boshlang'ich kvadrat */}
            <polygon
              points={toPoly(sq)}
              fill="rgba(148, 163, 184, 0.18)"
              stroke="#94a3b8"
              strokeDasharray="5 4"
              strokeWidth={1.6}
            />

            {/* Aylantirilgan va cho'zilgan kvadrat */}
            <polygon
              points={toPoly(sqTrans)}
              fill="rgba(16, 185, 129, 0.22)"
              stroke="#10b981"
              strokeWidth={2.5}
            />

            {/* Boshlang'ich vektor */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(0)}
              x2={toSvgX(vecX[0])}
              y2={toSvgY(vecX[1])}
              stroke="#64748b"
              strokeDasharray="5 4"
              strokeWidth={2.2}
            />
            <circle cx={toSvgX(vecX[0])} cy={toSvgY(vecX[1])} r={4.5} fill="#64748b" />
            <text x={toSvgX(vecX[0]) + 6} y={toSvgY(vecX[1]) + 14} fill="#64748b" className="text-xs font-bold">
              x
            </text>

            {/* Yangi vektor */}
            <line
              x1={toSvgX(0)}
              y1={toSvgY(0)}
              x2={toSvgX(vecY[0])}
              y2={toSvgY(vecY[1])}
              stroke="#4f46e5"
              strokeWidth={3.2}
            />
            <circle cx={toSvgX(vecY[0])} cy={toSvgY(vecY[1])} r={5.5} fill="#4f46e5" />
            <text x={toSvgX(vecY[0]) + 8} y={toSvgY(vecY[1]) - 6} fill="#4f46e5" className="text-xs font-extrabold">
              A·x ({fmtNum(vecY[0])}, {fmtNum(vecY[1])})
            </text>
          </svg>
        </div>

        <div className="flex flex-col justify-center gap-4 lg:col-span-2">
          <div className="flex flex-col items-center rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
            <span className="mb-2 text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">
              Joriy operator matritsasi
            </span>
            <MatrixView
              matrix={[
                [m00, m01],
                [m10, m11],
              ]}
            />
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
            Kulrang punktir — boshlang&apos;ich shakl va vektor. Yashil shakl hamda ko&apos;k{' '}
            <strong>A·x</strong> vektori esa operator ta&apos;siridan keyingi natija!
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * 2-rejim: Xos vektor siri (A = [3, 1; 0, 2])
 */
function EigenvectorSecretVisual() {
  const [applied, setApplied] = useState(false);

  // A = [3, 1; 0, 2]
  // v1 = (1, 0) -> A·v1 = (3, 0) = 3*v1 (yos o'qi bo'ylab qoladi!)
  // v2 = (-1, 1) -> A·v2 = (-2, 2) = 2*v2 (y = -x to'g'ri chizig'ida qoladi!)
  // u = (0, 1) -> A·u = (1, 2) (Y o'qidan burilib chiqib ketadi!)
  const v1 = applied ? [3, 0] : [1, 0];
  const v2 = applied ? [-2, 2] : [-1, 1];
  const u = applied ? [1, 2] : [0, 1];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          <RichMath text="Matritsa $A = \begin{pmatrix} 3 & 1 \\ 0 & 2 \end{pmatrix}$ ta'sirida oddiy vektor ($u$) burilib ketadi, lekin $v_1$ va $v_2$ xos vektorlar o'z chizig'ida qoladi!" />
        </p>

        <button
          type="button"
          onClick={() => setApplied((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform active:scale-95 ${
            applied ? 'bg-slate-700 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {applied ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{applied ? "Boshlang'ich holatga qaytarish" : "Operatorni qo'lla! (A·x)"}</span>
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <OdeGraph
            xMin={-3.5}
            xMax={3.8}
            yMin={-1.5}
            yMax={3.5}
            curves={[
              // Xos vektorlarning yo'nalish to'g'ri chiziqlari
              {
                color: '#10b981',
                dashed: true,
                strokeWidth: 1.5,
                points: [
                  { x: -3.5, y: 0 },
                  { x: 3.8, y: 0 },
                ],
              },
              {
                color: '#4f46e5',
                dashed: true,
                strokeWidth: 1.5,
                points: [
                  { x: -3, y: 3 },
                  { x: 1, y: -1 },
                ],
              },
            ]}
            vectors={[
              { x1: v1[0], y1: v1[1], label: applied ? 'A·v₁ = 3v₁' : 'v₁ (xos)', color: '#10b981' },
              { x1: v2[0], y1: v2[1], label: applied ? 'A·v₂ = 2v₂' : 'v₂ (xos)', color: '#4f46e5' },
              { x1: u[0], y1: u[1], label: applied ? 'A·u (burildi!)' : 'u (oddiy)', color: '#ef4444' },
            ]}
            caption={
              applied
                ? 'v₁ va v₂ o‘z punktir chizig‘idan chiqmadi (faqat 3 va 2 marta cho‘zildi), oddiy u esa Y o‘qidan burilib ketdi!'
                : 'Hozir boshlang‘ich vektorlar: v₁(1,0), v₂(-1,1) va oddiy u(0,1)'
            }
          />
        </div>

        <div className="space-y-3 lg:col-span-2">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm dark:border-emerald-800 dark:bg-emerald-950/40">
            <p className="font-extrabold text-emerald-800 dark:text-emerald-200">
              1-xos vektor: <MathTex math="v_1 = (1, 0)" />
            </p>
            <MathTex math="A v_1 = (3, 0) = 3 v_1 \quad (\lambda_1 = 3)" block />
          </div>
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-sm dark:border-indigo-800 dark:bg-indigo-950/40">
            <p className="font-extrabold text-indigo-800 dark:text-indigo-200">
              2-xos vektor: <MathTex math="v_2 = (-1, 1)" />
            </p>
            <MathTex math="A v_2 = (-2, 2) = 2 v_2 \quad (\lambda_2 = 2)" block />
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm dark:border-rose-800 dark:bg-rose-950/40">
            <p className="font-extrabold text-rose-800 dark:text-rose-200">
              Oddiy vektor: <MathTex math="u = (0, 1)" />
            </p>
            <MathTex math="A u = (1, 2) \neq \lambda u \quad (\text{burildi!})" block />
          </div>
        </div>
      </div>
    </div>
  );
}

function VisualSteps() {
  const [mode, setMode] = useState('machine'); // 'machine' | 'eigen'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Chiziqli operatorlarning 2D vizual namoyishi
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Burish/cho&apos;zish mashinasini yoki xos vektor sirini tanlab sinab ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('machine')}
            className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              mode === 'machine'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Operator mashinasi (Burish va Cho&apos;zish)
          </button>
          <button
            type="button"
            onClick={() => setMode('eigen')}
            className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              mode === 'eigen'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Xos vektor siri (Nima uchun ular maxsus?)
          </button>
        </div>
      </div>

      {mode === 'machine' ? <OperatorMachineVisual /> : <EigenvectorSecretVisual />}
    </div>
  );
}

const QUIZ_QUESTIONS = [
  {
    question: 'Birlik (ayniy) operatorning ixtiyoriy bazisdagi matritsasi qanday bo‘ladi?',
    options: ['Nol matritsa $O$', 'Birlik matritsa $E$', 'Istalgan matritsa', 'Teskari matritsa'],
    correctIndex: 1,
    explanation: 'Birlik operator har bir bazis vektorini o‘ziga o‘tkazadi, shuning uchun matritsasi hamisha $E$.',
  },
  {
    question: 'Xos vektorga operator ta’sir qilganda nima sodir bo‘ladi?',
    options: [
      '$90^\\circ$ ga buriladi',
      'Yo‘nalishi o‘zgarmaydi, faqat $\\lambda$ marta cho‘ziladi yoki qisqaradi',
      'Doimo nolga aylanadi',
      'Matritsa o‘lchami o‘zgaradi',
    ],
    correctIndex: 1,
    explanation: 'Xos vektor ta’rifiga ko‘ra $A \\cdot x = \\lambda \\cdot x$, ya’ni vektor o‘z to‘g‘ri chizig‘ida qoladi.',
  },
  {
    question: 'Xos sonlarni ($\\lambda$) topish uchun qaysi tenglama yechiladi?',
    options: [
      '$\\det(A) = 0$',
      'Xarakteristik tenglama: $\\det(A - \\lambda E) = 0$',
      '$A \\cdot X = B$',
      '$A + \\lambda E = 0$',
    ],
    correctIndex: 1,
    explanation: '$(A - \\lambda E)x = 0$ sistemada nolmas yechim chiqishi uchun $\\det(A - \\lambda E) = 0$ bo‘lishi shart.',
  },
  {
    question: 'Tekislikda vektorni $90^\\circ$ ga buruvchi operator matritsasida $\\cos(90^\\circ)$ va $\\sin(90^\\circ)$ nechiga teng?',
    options: ['$1$ va $0$', '$0$ va $1$', '$0$ va $-1$', '$1$ va $1$'],
    correctIndex: 1,
    explanation: '$\\cos 90^\\circ = 0$ va $\\sin 90^\\circ = 1$, shuning uchun $90^\\circ$ burish matritsasi $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$.',
  },
  {
    question: 'Yangi bazisga o‘tganda operator matritsasi qaysi formula bilan o‘zgaradi?',
    options: [
      "$A' = T \\cdot A$",
      "$A' = T^{-1} \\cdot A \\cdot T$",
      "$A' = A + T$",
      "$A' = A^{-1}$",
    ],
    correctIndex: 1,
    explanation: 'Yangi bazisdagi matritsa $A\' = T^{-1} \\cdot A \\cdot T$ formula orqali hisoblanadi.',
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
  const [mode, setMode] = useState('eigen'); // 'eigen' | 'rotate'
  const [mat, setMat] = useState([
    [3, 1],
    [0, 2],
  ]);
  const [angle, setAngle] = useState(90);
  const [rx, setRx] = useState(3);
  const [ry, setRy] = useState(1);
  const [pulse, setPulse] = useState(0);

  const handleRandomIntegerEigen = () => {
    // Butun xos sonli (lambda1, lambda2) qulay 2x2 matritsa yasash
    const l1 = Math.floor(Math.random() * 7) - 2; // -2..4
    let l2 = Math.floor(Math.random() * 7) - 2;
    if (l2 === l1) l2 += 1;
    const b = Math.floor(Math.random() * 5) - 2;
    // Simmetrik yoki uchburchak, yoki P*D*P^-1 (P=[1,1;0,1])
    if (Math.random() < 0.5) {
      setMat([
        [l1, b === 0 ? 1 : b],
        [0, l2],
      ]);
    } else {
      // P = [1, 1; 0, 1], P^-1 = [1, -1; 0, 1] -> A = [l1, l2 - l1; 0, l2] yoki P=[1,0;1,1]
      setMat([
        [l1, 0],
        [l1 - l2, l2],
      ]);
    }
    setAngle([30, 45, 60, 90, 180][Math.floor(Math.random() * 5)]);
    setRx(Math.floor(Math.random() * 5) - 2 || 2);
    setRy(Math.floor(Math.random() * 5) - 2 || 1);
    setPulse((p) => p + 1);
  };

  const handleClear = () => {
    setMat([
      [0, 0],
      [0, 0],
    ]);
    setRx(0);
    setRy(0);
    setPulse((p) => p + 1);
  };

  const A = normalizeMatrix(mat);
  const eig = eigenvalues2x2(A);

  // Burish hisoblari
  const rad = (angle * Math.PI) / 180;
  const cA = Math.cos(rad);
  const sA = Math.sin(rad);
  const rotMat = [
    [cA, -sA],
    [sA, cA],
  ];
  const rxNew = cA * rx - sA * ry;
  const ryNew = sA * rx + cA * ry;

  let teachingSteps = [];
  let projectorSpeech = '';

  if (mode === 'eigen') {
    teachingSteps = [
      {
        title: '1-qadam: $(A - \\lambda E)$ matritsani tuzamiz',
        explanation: 'Asosiy diagonal elementlaridan $\\lambda$ ni ayiramiz:',
        tex: `A - \\lambda E = \\begin{pmatrix} ${fmtNum(A[0][0])} - \\lambda & ${fmtNum(A[0][1])} \\\\ ${fmtNum(A[1][0])} & ${fmtNum(A[1][1])} - \\lambda \\end{pmatrix}`,
      },
      {
        title: '2-qadam: Xarakteristik tenglama ($\\lambda^2 - \\operatorname{tr}(A)\\lambda + \\det(A) = 0$) va diskriminant $D$',
        texLines: [
          `\\operatorname{tr}(A) = ${fmtNum(A[0][0])} + (${fmtNum(A[1][1])}) = ${fmtNum(eig.trace)}, \\qquad \\det(A) = ${fmtNum(eig.det)}`,
          `\\lambda^2 - (${fmtNum(eig.trace)})\\lambda + (${fmtNum(eig.det)}) = 0`,
          `D = (${fmtNum(eig.trace)})^2 - 4\\cdot(${fmtNum(eig.det)}) = ${fmtNum(eig.disc)}`,
        ],
      },
    ];

    if (eig.type === 'real') {
      const evec1 = findEigenvector2x2(A, eig.l1);
      const evec2 = findEigenvector2x2(A, eig.l2);
      teachingSteps.push({
        title: '3-qadam: Haqiqiy xos sonlar $\\lambda_1$ va $\\lambda_2$ ni topamiz',
        tex: `\\lambda_1 = \\frac{${fmtNum(eig.trace)} + \\sqrt{${fmtNum(Math.max(0, eig.disc))}}}{2} = ${toLatexFrac(eig.l1)}, \\qquad \\lambda_2 = \\frac{${fmtNum(eig.trace)} - \\sqrt{${fmtNum(Math.max(0, eig.disc))}}}{2} = ${toLatexFrac(eig.l2)}`,
      });
      teachingSteps.push({
        isCheck: true,
        title: '4-qadam: $(A - \\lambda E)x = 0$ sistemadan xos vektorlarni topamiz',
        texLines: [
          `\\lambda_1 = ${toLatexFrac(eig.l1)} \\implies v_1 = ${matrixToLatex([[evec1[0]], [evec1[1]]], { fractionMode: true })} \\quad (A v_1 = ${toLatexFrac(eig.l1)} v_1 \\; \\checkmark)`,
          `\\lambda_2 = ${toLatexFrac(eig.l2)} \\implies v_2 = ${matrixToLatex([[evec2[0]], [evec2[1]]], { fractionMode: true })} \\quad (A v_2 = ${toLatexFrac(eig.l2)} v_2 \\; \\checkmark)`,
        ],
      });
      projectorSpeech = `"Xarakteristik tenglamadan λ₁ = ${fmtNum(eig.l1)} va λ₂ = ${fmtNum(eig.l2)} xos sonlarini topdik. Demak, shu vektorlar operator ta'sirida burilmasdan faqat ${fmtNum(eig.l1)} va ${fmtNum(eig.l2)} marta cho'ziladi!"`;
    } else {
      teachingSteps.push({
        isCheck: true,
        title: '3-qadam: Diskriminant $D < 0$ — haqiqiy xos sonlar mavjud emas!',
        explanation:
          'Diskriminant manfiy chiqdi! Bu operator barcha vektorlarni ma’lum burchakka burish xususiyatiga ega ekanini bildiradi — tekislikda birorta ham o‘z yo‘nalishini saqlovchi haqiqiy vektor yo‘q.',
        tex: `\\lambda_{1,2} = ${fmtNum(eig.realPart)} \\pm ${fmtNum(eig.imagPart)}i`,
      });
      projectorSpeech = `"Diskriminant manfiy (D = ${fmtNum(eig.disc)} < 0) chiqdi — demak bu operator vektorlarni buradi va tekislikda haqiqiy xos vektorlar yo'q!"`;
    }
  } else {
    teachingSteps = [
      {
        title: `1-qadam: $\\alpha = ${angle}^\\circ$ uchun burish matritsasini tuzamiz`,
        tex: `R(${angle}^\\circ) = \\begin{pmatrix} \\cos ${angle}^\\circ & -\\sin ${angle}^\\circ \\\\ \\sin ${angle}^\\circ & \\cos ${angle}^\\circ \\end{pmatrix} = ${matrixToLatex(rotMat)}`,
      },
      {
        isCheck: true,
        title: '2-qadam: $x = (x, y)^T$ vektorini burish matritsasiga ko‘paytiramiz',
        texLines: [
          `x' = (${fmtNum(cA)})(${fmtNum(rx)}) - (${fmtNum(sA)})(${fmtNum(ry)}) = ${fmtNum(rxNew)}`,
          `y' = (${fmtNum(sA)})(${fmtNum(rx)}) + (${fmtNum(cA)})(${fmtNum(ry)}) = ${fmtNum(ryNew)}`,
          `R(${angle}^\\circ)\\begin{pmatrix} ${fmtNum(rx)} \\\\ ${fmtNum(ry)} \\end{pmatrix} = \\begin{pmatrix} ${fmtNum(rxNew)} \\\\ ${fmtNum(ryNew)} \\end{pmatrix}`,
        ],
      },
    ];
    projectorSpeech = `"Vektor (${fmtNum(rx)}, ${fmtNum(ry)}) ni ${angle}° burchakka burganimizda uzunligi o'zgarmadi, lekin yangi koordinatasi (${fmtNum(rxNew)}, ${fmtNum(ryNew)}) bo'ldi!"`;
  }

  const maxR = Math.max(4, Math.abs(rx), Math.abs(ry), Math.abs(rxNew), Math.abs(ryNew)) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Xos Qiymatlar va Burish Operatori Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Rejimni tanlang — AI Ustoz barcha hisob-kitoblarni bosqichma-bosqich tushuntiradi.
        </p>
      </div>

      {/* Rejim */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('eigen')}
          className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
            mode === 'eigen'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          1. Xos son (λ) va Xos vektor topish (2×2)
        </button>
        <button
          type="button"
          onClick={() => setMode('rotate')}
          className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
            mode === 'rotate'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          2. Burish operatori kalkulyatori (α va x)
        </button>
      </div>

      {/* Tezkor tugmalar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRandomIntegerEigen}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>🎲 Tasodifiy butun ildizli misol</span>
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

      {/* Kiritish paneli */}
      {mode === 'eigen' ? (
        <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
          <MatrixInput label="Operator matritsasi A" matrix={mat} onChange={setMat} />
          <div className="space-y-1.5 text-sm">
            <MathTex math={`\\operatorname{tr}(A) = ${fmtNum(eig.trace)}`} />
            <div>
              <MathTex math={`\\det(A) = ${fmtNum(eig.det)}`} />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-500">Mashhur burchaklar:</span>
            {[30, 45, 60, 90, 180].map((deg) => (
              <button
                key={deg}
                type="button"
                onClick={() => setAngle(deg)}
                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                  angle === deg
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {deg}°
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-sm font-bold">
              <MathTex math="\alpha =" />
              <input
                type="number"
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value) || 0)}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
              />
              <span>°</span>
            </label>

            <div className="flex items-center gap-2 text-sm font-bold">
              <MathTex math="x = (" />
              <input
                type="number"
                value={rx}
                onChange={(e) => setRx(Number(e.target.value) || 0)}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
              />
              <span>,</span>
              <input
                type="number"
                value={ry}
                onChange={(e) => setRy(Number(e.target.value) || 0)}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
              />
              <MathTex math=")^T" />
            </div>
          </div>
        </div>
      )}

      <div key={pulse} className="grid gap-5 lg:grid-cols-5">
        <div className={mode === 'rotate' ? 'lg:col-span-3' : 'lg:col-span-5'}>
          <TeachingSteps steps={teachingSteps} />
        </div>

        {mode === 'rotate' && (
          <div className="lg:col-span-2">
            <OdeGraph
              xMin={-maxR}
              xMax={maxR}
              yMin={-maxR}
              yMax={maxR}
              vectors={[
                { x1: rx, y1: ry, label: 'x', color: '#64748b', dashed: true },
                { x1: rxNew, y1: ryNew, label: `R(${angle}°)x`, color: '#4f46e5' },
              ]}
              caption={`(${fmtNum(rx)}, ${fmtNum(ry)}) → ${angle}° burilish`}
            />
          </div>
        )}
      </div>

      {/* Proyektorda nima deyish kerak? */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100">
        <Mic className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="text-sm sm:text-base">
          <p className="font-extrabold">Proyektorda nima deyish kerak?</p>
          <p className="mt-0.5 leading-relaxed">{projectorSpeech}</p>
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
        visual: <VisualSteps />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
