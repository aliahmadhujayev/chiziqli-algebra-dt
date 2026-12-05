import { useState } from 'react';
import {
  Shuffle,
  Eraser,
  Sparkles,
  ChevronRight,
  RotateCcw,
  Mic,
  CheckCircle2,
  XCircle,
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
      <SectionTitle>Chiziqli fazo nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <strong>Chiziqli fazo</strong> — bu ichidagi elementlarni qo&apos;shish va songa
        ko&apos;paytirish mumkin bo&apos;lgan &ldquo;o&apos;yin maydoni&rdquo;. Masalan, oddiy
        vektorlar, bir xil o&apos;lchamdagi matritsalar yoki ko&apos;phadlar to&apos;plami chiziqli
        fazo tashkil qiladi.
      </p>

      <SectionTitle>Chiziqli erkli (mustaqil) va chiziqli bog&apos;langan vektorlar</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/70 dark:bg-emerald-950/40">
          <p className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
            Chiziqli ERKLI (mustaqil)
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
            Hech bir vektorni qolganlari orqali yasab bo&apos;lmaydi — har biri o&apos;ziga xos yangi
            yo&apos;nalish beradi.
          </p>
          <MathTex math="\det \neq 0 \implies \text{Chiziqli ERKLI!}" block />
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-800/70 dark:bg-rose-950/40">
          <p className="text-sm font-extrabold text-rose-900 dark:text-rose-200">
            Chiziqli BOG&apos;LANGAN
          </p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
            Kamida bitta vektor qolganlarining yig&apos;indisi yoki ko&apos;paytmasidan yasaladi —
            ortiqcha vektor bor!
          </p>
          <MathTex math="\det = 0 \implies \text{Chiziqli BOG'LANGAN!}" block />
        </div>
      </div>

      <SectionTitle>Bazis, o&apos;lchov ($\dim$), Yevklid fazosi va Ortonormal bazis</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Bazis va o'lchov (dim)"
          tex="\vec{v} = c_1 \vec{e}_1 + c_2 \vec{e}_2 + c_3 \vec{e}_3, \quad \dim(\mathbb{R}^3) = 3"
          note="Bazis — fazodagi istalgan vektorni yasash uchun yetarli bo'lgan eng minimal mustaqil vektorlar to'plami (3D da $\vec{i}, \vec{j}, \vec{k}$). O'lchov — bazisdagi vektorlar soni."
        />
        <FormulaCard
          title="Yevklid fazosi va Ortonormal bazis"
          tex="\|\vec{x}\| = \sqrt{(\vec{x}, \vec{x})}, \quad \vec{e}_i \cdot \vec{e}_j = 0 \;(i\neq j), \quad \|\vec{e}_i\| = 1"
          note="Yevklid fazosi = Chiziqli fazo + Skalyar ko'paytma. Ortonormal bazisda hamma vektorlar o'zaro $90^\circ$ (ortogonal) va uzunligi $1$ ga teng (normal)."
          accent="emerald"
        />
      </div>

      {/* Shmidt ortogonallashtirish sodda sxemasi */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-800/70 dark:bg-amber-950/30">
        <h4 className="text-base font-extrabold text-amber-950 dark:text-amber-100 sm:text-lg">
          Shmidtning ortogonallashtirish jarayoni (Gram–Shmidt)
        </h4>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          Qiyshiq turgan mustaqil vektorlarni &ldquo;to&apos;g&apos;rilab&rdquo;, bir-biriga{' '}
          <strong>90°</strong> qilib qo&apos;yish algoritmi:
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          {[
            '1) b₁ = a₁ ni o‘zgarishsiz olamiz',
            '2) a₂ dan b₁ ustidagi soyani (proyeksiyani) topamiz',
            '3) b₂ = a₂ − soya (b₁ ⊥ b₂ tayyor!)',
            '4) Har birini uzunligiga bo‘lib e₁, e₂ olamiz',
          ].map((txt) => (
            <div
              key={txt}
              className="rounded-xl border border-amber-300 bg-white px-3 py-2.5 text-xs font-bold text-amber-950 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 sm:text-sm"
            >
              {txt}
            </div>
          ))}
        </div>
      </div>

      <TipBox title="Tekshirishning eng oson yo'li">
        <RichMath text="Vektorlar koordinatalaridan kvadrat determinant tuzing: agar $\det \neq 0$ bo'lsa — chiziqli erkli (bazis bo'ladi); agar $\det = 0$ bo'lsa — chiziqli bog'langan!" />
      </TipBox>
    </div>
  );
}

const SCHMIDT_A1 = [3, 1];
const SCHMIDT_A2 = [2, 3];
const SCHMIDT_COEF = (2 * 3 + 3 * 1) / (3 * 3 + 1 * 1); // 9/10 = 0.9
const SCHMIDT_PROJ = [SCHMIDT_COEF * 3, SCHMIDT_COEF * 1]; // [2.7, 0.9]
const SCHMIDT_B2 = [2 - SCHMIDT_PROJ[0], 3 - SCHMIDT_PROJ[1]]; // [-0.7, 2.1]
const LEN_B1 = Math.hypot(3, 1);
const LEN_B2 = Math.hypot(SCHMIDT_B2[0], SCHMIDT_B2[1]);
const SCHMIDT_E1 = [3 / LEN_B1, 1 / LEN_B1];
const SCHMIDT_E2 = [SCHMIDT_B2[0] / LEN_B2, SCHMIDT_B2[1] / LEN_B2];

function VisualSteps() {
  const [mode, setMode] = useState('basis'); // 'basis' | 'schmidt'
  const [e1x, setE1x] = useState(2);
  const [e1y, setE1y] = useState(1);
  const [e2x, setE2x] = useState(1);
  const [e2y, setE2y] = useState(2);
  const [schmidtStep, setSchmidtStep] = useState(0);

  // Bazis tekshiruvi: v = (2, 3) ni shu bazisda yasash
  const vx = 2;
  const vy = 3;
  const basisDet = det2([
    [e1x, e2x],
    [e1y, e2y],
  ]);
  const isBasis = Math.abs(basisDet) > 1e-8;
  const c1 = isBasis ? det2([[vx, e2x], [vy, e2y]]) / basisDet : 0;
  const c2 = isBasis ? det2([[e1x, vx], [e1y, vy]]) / basisDet : 0;

  const schmidtMeta = [
    {
      title: '1-qadam: Birinchi vektor sifatida $b_1 = a_1 = (3, 1)$ olinadi',
      desc: '$a_1$ va $a_2$ qiyshiq turibdi ($a_1 \\cdot a_2 = 9 \\neq 0$). Boshlanishiga $b_1 = a_1$ deb belgilaymiz.',
      vectors: [
        { x1: SCHMIDT_A1[0], y1: SCHMIDT_A1[1], label: 'b₁ = a₁ (3, 1)', color: '#4f46e5' },
        { x1: SCHMIDT_A2[0], y1: SCHMIDT_A2[1], label: 'a₂ (2, 3)', color: '#10b981' },
      ],
      tex: 'b_1 = a_1 = (3, 1)',
    },
    {
      title: '2-qadam: $a_2$ ning $b_1$ ga proyeksiyasi (soyasi) chiziladi',
      desc: 'Soya uzunligi koeffitsiyenti: $\\frac{a_2 \\cdot b_1}{b_1 \\cdot b_1} = \\frac{9}{10} = 0.9$. Demak, soya $= 0.9\\cdot(3, 1) = (2.7, 0.9)$.',
      vectors: [
        { x1: SCHMIDT_A1[0], y1: SCHMIDT_A1[1], label: 'b₁', color: '#4f46e5' },
        { x1: SCHMIDT_A2[0], y1: SCHMIDT_A2[1], label: 'a₂', color: '#94a3b8', dashed: true },
        { x1: SCHMIDT_PROJ[0], y1: SCHMIDT_PROJ[1], label: 'soya (2.7, 0.9)', color: '#f59e0b' },
      ],
      tex: '\\operatorname{proj}_{b_1} a_2 = \\frac{9}{10}(3, 1) = (2.7, 0.9)',
    },
    {
      title: '3-qadam: $b_2 = a_2 - \\text{soya}$ — aniq $90^\\circ$ perpendikulyar vektor!',
      desc: 'Soyani olib tashlasak, $b_2 = (-0.7, 2.1)$ qoladi. Tekshirsak: $b_1 \\cdot b_2 = 3(-0.7) + 1(2.1) = 0 \\implies 90^\\circ$!',
      is90: true,
      vectors: [
        { x1: SCHMIDT_A1[0], y1: SCHMIDT_A1[1], label: 'b₁', color: '#4f46e5' },
        { x1: SCHMIDT_PROJ[0], y1: SCHMIDT_PROJ[1], label: 'soya', color: '#f59e0b', dashed: true },
        { x1: SCHMIDT_B2[0], y1: SCHMIDT_B2[1], label: 'b₂ (-0.7, 2.1) ⊥', color: '#ef4444' },
      ],
      tex: 'b_2 = (2, 3) - (2.7, 0.9) = (-0.7, 2.1) \\quad (90^\\circ!)',
    },
    {
      title: '4-qadam: Uzunlikka bo‘lib ortonormal $e_1, e_2$ vektorlarini olamiz',
      desc: '$\\|b_1\\| = \\sqrt{10} \\approx 3.16$ va $\\|b_2\\| \\approx 2.21$ ga bo‘lamiz — endi ikkalasining uzunligi $1$ ga teng!',
      is90: true,
      vectors: [
        { x1: SCHMIDT_A1[0], y1: SCHMIDT_A1[1], label: 'b₁', color: '#cbd5e1', dashed: true },
        { x1: SCHMIDT_B2[0], y1: SCHMIDT_B2[1], label: 'b₂', color: '#cbd5e1', dashed: true },
        { x1: SCHMIDT_E1[0], y1: SCHMIDT_E1[1], label: 'e₁ (‖e₁‖=1)', color: '#4f46e5' },
        { x1: SCHMIDT_E2[0], y1: SCHMIDT_E2[1], label: 'e₂ (‖e₂‖=1)', color: '#10b981' },
      ],
      tex: `e_1 = \\frac{b_1}{\\sqrt{10}} \\approx (${fmtNum(SCHMIDT_E1[0])}, ${fmtNum(SCHMIDT_E1[1])}), \\qquad e_2 = \\frac{b_2}{\\|b_2\\|} \\approx (${fmtNum(SCHMIDT_E2[0])}, ${fmtNum(SCHMIDT_E2[1])})`,
    },
  ];

  const curSchmidt = schmidtMeta[schmidtStep];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Chiziqli fazo va Shmidt vizual namoyishi
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang va vektorlarni jonli boshqarib ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('basis')}
            className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              mode === 'basis'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Chiziqli erklilik va Bazis (2D)
          </button>
          <button
            type="button"
            onClick={() => setMode('schmidt')}
            className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              mode === 'schmidt'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Shmidt ortogonallashtirish
          </button>
        </div>
      </div>

      {/* 1-rejim: Chiziqli erklilik va Bazis */}
      {mode === 'basis' && (
        <div className="space-y-5">
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-white shadow-sm transition-colors ${
              isBasis ? 'border-emerald-500 bg-emerald-600' : 'border-rose-500 bg-rose-600'
            }`}
          >
            <div className="flex items-center gap-2 text-base font-extrabold sm:text-lg">
              {isBasis ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
              <span>
                {isBasis
                  ? `Chiziqli ERKLI (det = ${fmtNum(basisDet)} ≠ 0) — bazis bo'ladi!`
                  : 'Chiziqli BOG‘LANGAN (det = 0) — bazis bo‘la olmaydi!'}
              </span>
            </div>
            {isBasis && (
              <MathTex
                math={`\\vec{v}(2, 3) = (${toLatexFrac(c1)})\\vec{e}_1 + (${toLatexFrac(c2)})\\vec{e}_2`}
              />
            )}
          </div>

          <div className="grid gap-5 lg:grid-cols-5">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-2 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                1-vektor e₁ = ({e1x}, {e1y})
              </p>
              <label className="block text-xs font-bold">
                <span>e₁ₓ = {e1x}</span>
                <input type="range" min="-3" max="3" step="1" value={e1x} onChange={(e) => setE1x(Number(e.target.value))} className="w-full accent-indigo-600" />
              </label>
              <label className="block text-xs font-bold">
                <span>e₁ᵧ = {e1y}</span>
                <input type="range" min="-3" max="3" step="1" value={e1y} onChange={(e) => setE1y(Number(e.target.value))} className="w-full accent-indigo-600" />
              </label>

              <p className="pt-2 text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">
                2-vektor e₂ = ({e2x}, {e2y})
              </p>
              <label className="block text-xs font-bold">
                <span>e₂ₓ = {e2x}</span>
                <input type="range" min="-3" max="3" step="1" value={e2x} onChange={(e) => setE2x(Number(e.target.value))} className="w-full accent-emerald-600" />
              </label>
              <label className="block text-xs font-bold">
                <span>e₂ᵧ = {e2y}</span>
                <input type="range" min="-3" max="3" step="1" value={e2y} onChange={(e) => setE2y(Number(e.target.value))} className="w-full accent-emerald-600" />
              </label>

              <button
                type="button"
                onClick={() => {
                  setE1x(2);
                  setE1y(1);
                  setE2x(-2);
                  setE2y(-1);
                }}
                className="w-full rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              >
                Bog&apos;langan holatga qo&apos;yish (det = 0)
              </button>
            </div>

            <div className="lg:col-span-3">
              <OdeGraph
                xMin={-4}
                xMax={4}
                yMin={-4}
                yMax={4}
                vectors={[
                  { x1: e1x, y1: e1y, label: 'e₁', color: '#4f46e5' },
                  { x1: e2x, y1: e2y, label: 'e₂', color: '#10b981' },
                  ...(isBasis ? [{ x1: vx, y1: vy, label: 'v(2,3)', color: '#ef4444', dashed: true }] : []),
                ]}
                caption={
                  isBasis
                    ? 'Qizil v(2,3) vektori e₁ va e₂ orqali yasalmoqda'
                    : 'e₁ va e₂ bir chiziq ustida qoldi — v(2,3) ga chiqib bo‘lmaydi!'
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* 2-rejim: Shmidt qadamma-qadam */}
      {mode === 'schmidt' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
              {schmidtStep + 1}-qadam / {schmidtMeta.length}: <RichMath text={curSchmidt.title} />
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSchmidtStep(0)}
                disabled={schmidtStep === 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Boshidan</span>
              </button>
              <button
                type="button"
                onClick={() => setSchmidtStep((s) => Math.min(schmidtMeta.length - 1, s + 1))}
                disabled={schmidtStep === schmidtMeta.length - 1}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-1.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                <span>Keyingi qadam</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {curSchmidt.is90 && (
            <div className="rounded-xl border border-emerald-500 bg-emerald-600 p-3 text-center text-sm font-extrabold text-white shadow-sm">
              ✅ 90° PERPENDIKULYAR! (Skalyar ko&apos;paytma = 0)
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-5">
            <div className="space-y-3 lg:col-span-2">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                <RichMath text={curSchmidt.desc} />
              </p>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
                <MathTex math={curSchmidt.tex} block />
              </div>
            </div>
            <div className="lg:col-span-3">
              <OdeGraph
                xMin={-2}
                xMax={4}
                yMin={-1}
                yMax={4}
                vectors={curSchmidt.vectors}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const QUIZ_QUESTIONS = [
  {
    question: '$\\mathbb{R}^3$ fazoda $3$ ta vektorning koordinatalaridan tuzilgan determinant $0$ ga teng chiqdi. Ular qanday?',
    options: ['Chiziqli erkli', 'Chiziqli bog‘langan', 'Ortonormal bazis', 'Perpendikulyar'],
    correctIndex: 1,
    explanation: 'Agar vektorlar determinantı $\\det = 0$ bo‘lsa, ular chiziqli bog‘langan (bitta tekislikda yotadi) va bazis bo‘la olmaydi.',
  },
  {
    question: '$\\mathbb{R}^3$ fazoning o‘lchovi ($\\dim \\mathbb{R}^3$) nechiga teng va bazisida nechta vektor bo‘ladi?',
    options: ['$2$ ta', '$3$ ta', '$4$ ta', 'Cheksiz ko‘p'],
    correctIndex: 1,
    explanation: '$\\mathbb{R}^3$ fazo $3$ o‘lchovli bo‘lgani uchun har qanday bazisida aniq $3$ ta chiziqli mustaqil vektor bo‘ladi.',
  },
  {
    question: 'Yevklid fazosi oddiy chiziqli fazodan nimasi bilan farq qiladi?',
    options: [
      'Nol vektori borligi bilan',
      'Unda skalyar ko‘paytma kiritilganligi bilan',
      'Faqat $2$ o‘lchovli ekanligi bilan',
      'Matritsa ko‘rinishida yozilishi bilan',
    ],
    correctIndex: 1,
    explanation: 'Skalyar ko‘paytma tufayli Yevklid fazosida vektor uzunligi va burchakni o‘lchash mumkin bo‘ladi.',
  },
  {
    question: 'Ortonormal bazis vektorlari qanday shartni bajarishi kerak?',
    options: [
      'O‘zaro parallel va uzunligi $0$',
      'O‘zaro perpendikulyar ($90^\\circ$) va uzunligi $1$ ga teng',
      'Faqat uzunligi $1$ ga teng',
      'Faqat perpendikulyar',
    ],
    correctIndex: 1,
    explanation: 'Orto- (perpendikulyar, $e_i \\cdot e_j = 0$) va -normal (uzunligi $1$, $\\|e_i\\| = 1$).',
  },
  {
    question: 'Shmidt ortogonallashtirish jarayoni nima uchun ishlatiladi?',
    options: [
      'Determinantni $0$ ga aylantirish uchun',
      'Chiziqli erkli vektorlardan ortogonal/ortonormal bazis yasash uchun',
      'Teskari matritsa topish uchun',
      'Vektorlarni bog‘langan qilish uchun',
    ],
    correctIndex: 1,
    explanation: 'Gram–Shmidt algoritmi qiyshiq turgan chiziqli erkli vektorlarni o‘zaro $90^\\circ$ li bazisga aylantiradi.',
  },
];

function dot3(u, v) {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
}
function scale3(v, k) {
  return [v[0] * k, v[1] * k, v[2] * k];
}
function sub3(u, v) {
  return [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
}
function norm3(v) {
  return Math.sqrt(dot3(v, v));
}

function AiTutor() {
  const [mode, setMode] = useState('basis'); // 'basis' | 'schmidt'
  const [vecCount, setVecCount] = useState(3); // 2 | 3 (for schmidt)
  const [v1, setV1] = useState([1, 1, 0]);
  const [v2, setV2] = useState([1, 0, 1]);
  const [v3, setV3] = useState([0, 1, 1]);
  const [pulse, setPulse] = useState(0);

  const handleRandomIndependent = () => {
    let m;
    for (let t = 0; t < 20; t += 1) {
      m = Array.from({ length: 3 }, () =>
        Array.from({ length: 3 }, () => Math.floor(Math.random() * 5) - 2),
      );
      if (Math.abs(det3(m)) >= 1) break;
    }
    if (Math.abs(det3(m)) < 1) {
      m = [
        [1, 1, 0],
        [1, 0, 1],
        [0, 1, 1],
      ];
    }
    setV1(m[0]);
    setV2(m[1]);
    setV3(m[2]);
    setPulse((p) => p + 1);
  };

  const handleDependent = () => {
    const a = [1, 2, -1];
    const b = [2, 1, 1];
    setV1(a);
    setV2(b);
    setV3([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
    setPulse((p) => p + 1);
  };

  const handleClear = () => {
    setV1([0, 0, 0]);
    setV2([0, 0, 0]);
    setV3([0, 0, 0]);
    setPulse((p) => p + 1);
  };

  const updateVec = (setter, idx, raw) => {
    const val = raw === '' || raw === '-' ? 0 : Number(raw) || 0;
    setter((prev) => prev.map((x, i) => (i === idx ? val : x)));
  };

  const detVal = det3([v1, v2, v3]);
  const isBasis = Math.abs(detVal) > 1e-8;

  // Gram-Schmidt hisoblash (3D, 2 yoki 3 ta vektor)
  const b1 = [...v1];
  const b1Dot = dot3(b1, b1);
  const k21 = b1Dot > 1e-9 ? dot3(v2, b1) / b1Dot : 0;
  const b2 = sub3(v2, scale3(b1, k21));
  const b2Dot = dot3(b2, b2);

  const k31 = b1Dot > 1e-9 ? dot3(v3, b1) / b1Dot : 0;
  const k32 = b2Dot > 1e-9 ? dot3(v3, b2) / b2Dot : 0;
  const b3 = sub3(sub3(v3, scale3(b1, k31)), scale3(b2, k32));
  const b3Dot = dot3(b3, b3);

  const lenB1 = norm3(b1);
  const lenB2 = norm3(b2);
  const lenB3 = norm3(b3);

  const e1 = lenB1 > 1e-9 ? scale3(b1, 1 / lenB1) : [0, 0, 0];
  const e2 = lenB2 > 1e-9 ? scale3(b2, 1 / lenB2) : [0, 0, 0];
  const e3 = lenB3 > 1e-9 ? scale3(b3, 1 / lenB3) : [0, 0, 0];

  let teachingSteps = [];
  let projectorSpeech = '';

  if (mode === 'basis') {
    teachingSteps = [
      {
        title: '1-qadam: 3 ta vektordan $3 \\times 3$ determinant tuzamiz',
        tex: `\\det = \\begin{vmatrix} ${v1[0]} & ${v1[1]} & ${v1[2]} \\\\ ${v2[0]} & ${v2[1]} & ${v2[2]} \\\\ ${v3[0]} & ${v3[1]} & ${v3[2]} \\end{vmatrix} = ${detVal}`,
      },
      {
        isCheck: true,
        title: isBasis
          ? '2-qadam: Xulosa — Chiziqli ERKLI (bazis bo‘ladi!)'
          : '2-qadam: Xulosa — Chiziqli BOG‘LANGAN (bazis bo‘la olmaydi!)',
        explanation: isBasis
          ? `$\\det = ${detVal} \\neq 0$ chiqdi! Hech bir vektor qolganlaridan yasalmaydi, demak ular $\\mathbb{R}^3$ da bazis tashkil qiladi.`
          : 'Determinant $0$ chiqdi — vektorlardan kamida bittasi qolganlarining chiziqli kombinatsiyasi, shu bois ular bazis bo‘la olmaydi.',
      },
    ];
    projectorSpeech = isBasis
      ? `"3 ta vektordan determinant tuzdik: det = ${detVal} ≠ 0. Demak ular chiziqli erkli va 3 o'lchovli fazoda bazis bo'la oladi!"`
      : `"Determinant 0 chiqdi (det = 0) — demak bu vektorlar bir-biriga bog'langan, ortiqchasi bor va bazis bo'la olmaydi!"`;
  } else {
    teachingSteps = [
      {
        title: '1-qadam: Birinchi ortogonal vektor $b_1 = v_1$',
        tex: `b_1 = (${b1.join(',\\; ')}), \\qquad \\|b_1\\| = \\sqrt{${b1Dot}} \\approx ${fmtNum(lenB1)}`,
      },
      {
        title: '2-qadam: $b_2 = v_2 - \\frac{(v_2, b_1)}{(b_1, b_1)} b_1$',
        texLines: [
          `k_{21} = \\frac{${dot3(v2, b1)}}{${b1Dot}} = ${toLatexFrac(k21)}`,
          `b_2 = \\left(${b2.map((v) => toLatexFrac(v)).join(',\\; ')}\\right)`,
        ],
      },
    ];

    if (vecCount === 3) {
      teachingSteps.push({
        title: '3-qadam: $b_3 = v_3 - \\frac{(v_3, b_1)}{(b_1, b_1)} b_1 - \\frac{(v_3, b_2)}{(b_2, b_2)} b_2$',
        texLines: [
          `k_{31} = ${toLatexFrac(k31)}, \\qquad k_{32} = ${toLatexFrac(k32)}`,
          `b_3 = \\left(${b3.map((v) => toLatexFrac(v)).join(',\\; ')}\\right)`,
        ],
      });
    }

    teachingSteps.push({
      title: `${vecCount === 3 ? '4' : '3'}-qadam: Uzunlikka bo‘lib ortonormal bazis olamiz`,
      texLines: [
        `e_1 \\approx (${e1.map((v) => fmtNum(v)).join(',\\; ')})`,
        `e_2 \\approx (${e2.map((v) => fmtNum(v)).join(',\\; ')})`,
        ...(vecCount === 3 ? [`e_3 \\approx (${e3.map((v) => fmtNum(v)).join(',\\; ')})`] : []),
      ],
    });

    teachingSteps.push({
      isCheck: true,
      title: 'Tekshiruv: Skalyar ko‘paytmalar $= 0$ (o‘zaro $90^\\circ$!)',
      texLines: [
        `b_1 \\cdot b_2 = ${fmtNum(dot3(b1, b2))} \\; \\checkmark`,
        ...(vecCount === 3
          ? [`b_1 \\cdot b_3 = ${fmtNum(dot3(b1, b3))} \\; \\checkmark, \\qquad b_2 \\cdot b_3 = ${fmtNum(dot3(b2, b3))} \\; \\checkmark`]
          : []),
      ],
    });

    projectorSpeech = `"Har bir yangi vektordan oldingilariga tushgan soyasini ayirdik, shunda b₁ · b₂ = 0 (90°) bo'ldi. Oxirida har birini uzunligiga bo'lib ortonormal bazis oldik!"`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Bazis va Shmidt Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Rejimni tanlang va vektor koordinatalarini kiriting — determinant tekshiruvi yoki
          Gram–Shmidt qadamlari to&apos;liq ko&apos;rsatiladi.
        </p>
      </div>

      {/* Rejim tanlash */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('basis')}
            className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              mode === 'basis'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Chiziqli erklilik va Bazis (3×3)
          </button>
          <button
            type="button"
            onClick={() => setMode('schmidt')}
            className={`rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              mode === 'schmidt'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Shmidt ortogonallashtirish
          </button>
        </div>

        {mode === 'schmidt' && (
          <div className="flex gap-2">
            {[2, 3].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setVecCount(cnt)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
                  vecCount === cnt
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {cnt} ta vektor
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tezkor tugmalar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRandomIndependent}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>🎲 Tasodifiy erkli misol</span>
        </button>
        <button
          type="button"
          onClick={handleDependent}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Shuffle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          <span>🎲 Bog&apos;langan misol</span>
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Eraser className="h-4 w-4 text-slate-600 dark:text-slate-400" />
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

      {/* Vektorlar kiritish */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
        {[
          { label: '$v_1$ vektori:', vec: v1, setter: setV1 },
          { label: '$v_2$ vektori:', vec: v2, setter: setV2 },
          ...(mode === 'basis' || vecCount === 3
            ? [{ label: '$v_3$ vektori:', vec: v3, setter: setV3 }]
            : []),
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
                    onChange={(e) => updateVec(item.setter, aIdx, e.target.value)}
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
            q: "Nima uchun $v_2$ dan $\\frac{(v_2, b_1)}{(b_1, b_1)} b_1$ ni ayiramiz?",
            a: "Bu $v_2$ ning $b_1$ ustidagi soyasi (proyeksiyasi). Soyani olib tashlasak, faqat $b_1$ ga tik bo'lgan tashkil etuvchi qoladi!",
          },
        ]}
      />
    </div>
  );
}

export default function Topic7({ onSelectTopic }) {
  const topic = getTopicById(7);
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
