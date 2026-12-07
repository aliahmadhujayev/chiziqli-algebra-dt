import { useMemo, useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, toLatexFrac } from '../utils/mathHelpers';

/* -------------------------------------------------------------------------- */
/*  Yordamchi formatlash funksiyalari                                         */
/* -------------------------------------------------------------------------- */

function planeEqTex(A, B, C, D) {
  const parts = [];
  const pushTerm = (coef, sym) => {
    if (Math.abs(coef) < 1e-9) return;
    const isNeg = coef < 0;
    const absV = Math.abs(coef);
    const body =
      !sym ? toLatexFrac(absV) : Math.abs(absV - 1) < 1e-9 ? sym : `${toLatexFrac(absV)}${sym}`;
    if (parts.length === 0) {
      parts.push(`${isNeg ? '-' : ''}${body}`);
    } else {
      parts.push(`${isNeg ? ' - ' : ' + '}${body}`);
    }
  };
  pushTerm(A, 'x');
  pushTerm(B, 'y');
  pushTerm(C, 'z');
  pushTerm(D, '');
  return `${parts.length ? parts.join('') : '0'} = 0`;
}

function sqrtLatex(radicand) {
  if (Math.abs(radicand) < 1e-9) return '0';
  const r = Math.round(radicand);
  if (Math.abs(radicand - r) < 1e-8 && r > 0) {
    const root = Math.round(Math.sqrt(r));
    if (root * root === r) return String(root);
    return `\\sqrt{${r}}`;
  }
  return `\\sqrt{${fmtNum(radicand)}}`;
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>2D va 3D fazoda to&apos;g&apos;ri chiziq hamda tekislik</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Tekislikda (<MathTex math="2\text{D}" />) bitta chiziqli tenglama{' '}
        <strong>to&apos;g&apos;ri chiziq</strong>ni beradi. Uch o&apos;lchovli fazoda (
        <MathTex math="3\text{D}" />) esa xuddi shunday chiziqli tenglama{' '}
        <strong>tekislik</strong>ni (devor, stol yuzi kabi) belgilaydi!
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="2D da to'g'ri chiziq tenglamasi"
          tex="Ax + By + C = 0 \qquad \vec{n} = (A, B)"
          note="Bu yerda $\vec{n} = (A, B)$ — chiziqqa $90^\circ$ tik (perpendikulyar) normal vektor."
          accent="indigo"
        />
        <FormulaCard
          title="3D da tekislikning umumiy tenglamasi"
          tex="Ax + By + Cz + D = 0 \qquad \vec{n} = (A, B, C)"
          note="X, y, z oldidagi sonlar $(A, B, C)$ tekislikka tik turuvchi normal vektorni beradi."
          accent="emerald"
        />
      </div>

      <SectionTitle>Fazoda to&apos;g&apos;ri chiziq va asosiy formulalar</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) Fazoda to'g'ri chiziq (Kanonik)"
          tex="\frac{x - x_0}{m} = \frac{y - y_0}{n} = \frac{z - z_0}{p}"
          note="Chiziq $M_0(x_0, y_0, z_0)$ nuqtadan o'tadi va $\vec{s} = (m, n, p)$ yo'naltiruvchi vektor bo'ylab ketadi."
          accent="indigo"
        />
        <FormulaCard
          title="2) Nuqtadan tekislikkacha masofa"
          tex="d = \frac{|Ax_0 + By_0 + Cz_0 + D|}{\sqrt{A^2 + B^2 + C^2}}"
          note="$M_0(x_0, y_0, z_0)$ nuqtani tenglamaga qo'yamiz va modulini normal vektor uzunligiga bo'lamiz."
          accent="amber"
        />
        <FormulaCard
          title="3) Ikki tekislik orasidagi burchak"
          tex="\cos\varphi = \frac{|\vec{n}_1 \cdot \vec{n}_2|}{|\vec{n}_1| \cdot |\vec{n}_2|}"
          note="Agar $\vec{n}_1 \cdot \vec{n}_2 = 0$ bo'lsa tekisliklar $90^\circ$ (perpendikulyar); $\vec{n}_1 \parallel \vec{n}_2$ bo'lsa — parallel!"
          accent="emerald"
        />
      </div>

      <TipBox title="Normal vektor nima? (Sodda o'xshatish)">
        <span>
          <strong>Normal vektor</strong> <MathTex math="\vec{n} = (A, B, C)" /> — bu xuddi stol
          yuzasiga <strong>tikka qoqilgan mix</strong>ga o&apos;xshaydi. Mix qaysi tomonga qarab
          qiyshaysa, tekislik ham o&apos;sha tomonga og&apos;adi! Agar ikkita tekislikning mixlari
          perpendikulyar (<MathTex math="90^\circ" />) bo&apos;lsa, tekisliklarning o&apos;zi ham{' '}
          <MathTex math="90^\circ" /> bo&apos;ladi.
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar (2 rejim)                                          */
/* -------------------------------------------------------------------------- */

const DISTANCE_STEPS = [
  {
    title: '1-qadam: Tekislikning normal vektorini aniqlaymiz',
    desc: 'Tekislik: 2x - y + 2z - 6 = 0, tashqi nuqta: M₀(3, -1, 2). Normal vektor (x, y, z koeffitsiyentlari):',
  },
  {
    title: '2-qadam: Normal vektor uzunligini (maxrajni) topamiz',
    desc: 'Pifagor formulasi bilan normal vektor uzunligini hisoblaymiz:',
  },
  {
    title: "3-qadam: M₀(3, -1, 2) nuqtani tenglamaga qo'yamiz (suratni topamiz)",
    desc: 'Tekislik tenglamasining chap tomoniga x₀=3, y₀=-1, z₀=2 ni qo‘yib modulini olamiz:',
  },
  {
    title: '4-qadam: Masofa d ni chiqaramiz va tekshiramiz',
    desc: 'Suratni maxrajga bo‘lsak, nuqtadan tekislikkacha eng qisqa perpendikulyar masofa chiqadi:',
  },
];

function VisualSteps() {
  const [mode, setMode] = useState('plane'); // 'plane' | 'steps'
  const [stepIdx, setStepIdx] = useState(0);
  const [nx, setNx] = useState(2);
  const [ny, setNy] = useState(1);
  const [dVal, setDVal] = useState(-4);

  // 2D chiziq: nx*x + ny*y + dVal = 0 -> kesish nuqtalari va normal vektor
  const normLen = Math.hypot(nx, ny) || 1;
  const footX = (-dVal * nx) / (normLen * normLen);
  const footY = (-dVal * ny) / (normLen * normLen);

  const linePts = useMemo(() => {
    if (Math.abs(ny) > 1e-6) {
      return [
        { x: -4, y: (-dVal - nx * -4) / ny },
        { x: 4, y: (-dVal - nx * 4) / ny },
      ];
    }
    if (Math.abs(nx) > 1e-6) {
      const x0 = -dVal / nx;
      return [
        { x: x0, y: -4 },
        { x: x0, y: 4 },
      ];
    }
    return [];
  }, [nx, ny, dVal]);

  const currentStep = DISTANCE_STEPS[stepIdx] || DISTANCE_STEPS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Tekislik, normal vektor va masofani vizual tushunish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang: normal vektorni jonli burib ko&apos;ring yoki 3D masofa misolini
            qadamma-qadam kuzating.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('plane')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'plane'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Normal vektor va tekislik (Jonli SVG)
          </button>
          <button
            type="button"
            onClick={() => setMode('steps')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'steps'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Nuqtadan masofa (4 qadam)
          </button>
        </div>
      </div>

      {mode === 'plane' ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <div className="space-y-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800/60 dark:bg-indigo-950/30">
              <MathTex
                math={planeEqTex(nx, ny, 0, dVal)}
                block
                className="rounded-xl bg-white p-3 text-lg font-extrabold text-indigo-800 dark:bg-slate-900 dark:text-indigo-200"
              />

              <label className="block space-y-1 text-sm font-bold">
                <div className="flex justify-between">
                  <span>
                    <MathTex math="A" /> (normal X):
                  </span>
                  <span className="rounded bg-indigo-600 px-2 py-0.5 text-white">{nx}</span>
                </div>
                <input
                  type="range"
                  min="-3"
                  max="3"
                  step="1"
                  value={nx}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (v === 0 && ny === 0) return;
                    setNx(v);
                  }}
                  className="w-full accent-indigo-600"
                />
              </label>

              <label className="block space-y-1 text-sm font-bold">
                <div className="flex justify-between">
                  <span>
                    <MathTex math="B" /> (normal Y):
                  </span>
                  <span className="rounded bg-emerald-600 px-2 py-0.5 text-white">{ny}</span>
                </div>
                <input
                  type="range"
                  min="-3"
                  max="3"
                  step="1"
                  value={ny}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (nx === 0 && v === 0) return;
                    setNy(v);
                  }}
                  className="w-full accent-emerald-600"
                />
              </label>

              <label className="block space-y-1 text-sm font-bold">
                <div className="flex justify-between">
                  <span>
                    <MathTex math="C" /> (siljish):
                  </span>
                  <span className="rounded bg-amber-600 px-2 py-0.5 text-white">{dVal}</span>
                </div>
                <input
                  type="range"
                  min="-6"
                  max="6"
                  step="1"
                  value={dVal}
                  onChange={(e) => setDVal(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>

              <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold leading-relaxed text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
                Qizil vektor <MathTex math={`\\vec{n} = (${nx}, ${ny})`} /> har doim ko&apos;k
                chiziqqa (tekislik kesimiga) aniq <MathTex math="90^\circ" /> tik turadi!
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <OdeGraph
              xMin={-4}
              xMax={4}
              yMin={-4}
              yMax={4}
              curves={[{ color: '#4f46e5', strokeWidth: 3.4, points: linePts }]}
              vectors={[
                {
                  x0: footX,
                  y0: footY,
                  x1: footX + (nx / normLen) * 1.6,
                  y1: footY + (ny / normLen) * 1.6,
                  color: '#ef4444',
                  label: `n=(${nx}, ${ny})`,
                },
              ]}
              points={[{ x: footX, y: footY, color: '#10b981', label: '90°' }]}
              caption={`Chiziq/tekislik kesimi va unga tik normal vektor n = (${nx}, ${ny})`}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex flex-wrap gap-2">
              {DISTANCE_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                    stepIdx === idx
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
                  }`}
                >
                  {idx + 1}-qadam
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                disabled={stepIdx === 0}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                ← Orqaga
              </button>
              <button
                type="button"
                onClick={() => setStepIdx((s) => (s < DISTANCE_STEPS.length - 1 ? s + 1 : 0))}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 sm:text-sm"
              >
                {stepIdx < DISTANCE_STEPS.length - 1 ? 'Keyingi qadam →' : '↺ Boshidan boshlash'}
              </button>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900 sm:p-6">
            <div>
              <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                {stepIdx + 1} / {DISTANCE_STEPS.length} bosqich
              </span>
              <h4 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                {currentStep.title}
              </h4>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{currentStep.desc}</p>
            </div>

            {stepIdx === 0 && (
              <div className="rounded-xl border-2 border-sky-300 bg-sky-50/70 p-5 text-center dark:border-sky-800 dark:bg-sky-950/40">
                <MathTex
                  math="2x - y + 2z - 6 = 0 \implies \vec{n} = (2, -1, 2)"
                  block
                  className="text-xl font-extrabold"
                />
              </div>
            )}

            {stepIdx === 1 && (
              <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50/70 p-5 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
                <MathTex
                  math="|\vec{n}| = \sqrt{2^2 + (-1)^2 + 2^2} = \sqrt{4 + 1 + 4} = \sqrt{9} = 3"
                  block
                  className="text-xl font-extrabold"
                />
              </div>
            )}

            {stepIdx === 2 && (
              <div className="rounded-xl border-2 border-amber-300 bg-amber-50/70 p-5 text-center dark:border-amber-800 dark:bg-amber-950/40">
                <MathTex
                  math="|2(3) - (-1) + 2(2) - 6| = |6 + 1 + 4 - 6| = |5| = 5"
                  block
                  className="text-xl font-extrabold"
                />
              </div>
            )}

            {stepIdx === 3 && (
              <div className="rounded-2xl border-4 border-emerald-500 bg-emerald-50 p-5 text-center dark:border-emerald-700 dark:bg-emerald-950/40">
                <MathTex
                  math="d = \frac{5}{3} \approx 1.67 \text{ birlik}"
                  block
                  className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-100"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3-TAB: Mini-test (5 ta amaliy savol)                                      */
/* -------------------------------------------------------------------------- */

const QUIZ_QUESTIONS = [
  {
    question: '$2x - 3y + 5z - 7 = 0$ tekislikning normal vektori koordinatalari qaysi?',
    options: ['$(2, 3, 5)$', '$(2, -3, 5)$', '$(-7, 2, -3)$', '$(5, -3, 2)$'],
    correctIndex: 1,
    explanation:
      'Normal vektor koordinatalari $x, y, z$ oldidagi koeffitsiyentlardan ishorasi bilan olinadi: $(2, -3, 5)$.',
  },
  {
    question:
      'Fazoda $\\frac{x - 1}{2} = \\frac{y + 3}{-1} = \\frac{z}{4}$ to‘g‘ri chiziqning yo‘naltiruvchi vektori qanday?',
    options: ['$(1, -3, 0)$', '$(2, -1, 4)$', '$(-1, 3, 0)$', '$(2, 1, 4)$'],
    correctIndex: 1,
    explanation:
      'Kanonik tenglamada maxrajdagi sonlar yo‘naltiruvchi vektorni beradi: $\\vec{s} = (2, -1, 4)$.',
  },
  {
    question:
      'Agar tekislik tenglamasi $Ax + By + Cz + D = 0$ da $D = 0$ bo‘lsa, tekislik qayerdan o‘tadi?',
    options: [
      'Hech qaysi o‘qni kesmaydi',
      'Koordinata boshi $(0, 0, 0)$ dan o‘tadi',
      'Faqat $z$ o‘qiga parallel bo‘ladi',
      'Bunday tekislik mavjud emas',
    ],
    correctIndex: 1,
    explanation:
      '$x = 0, y = 0, z = 0$ qo‘yilganda $0 + D = 0 \\implies D = 0$ qanoatlanadi, demak tekislik $(0, 0, 0)$ dan o‘tadi.',
  },
  {
    question:
      'Ikki tekislikning normal vektorlari skalyar ko‘paytmasi $\\vec{n}_1 \\cdot \\vec{n}_2 = 0$ bo‘lsa, tekisliklar o‘zaro qanday joylashgan?',
    options: [
      'Parallel',
      'O‘zaro perpendikulyar ($90^\\circ$)',
      'Ustma-ust tushadi',
      '$45^\\circ$ burchak ostida',
    ],
    correctIndex: 1,
    explanation:
      'Skalyar ko‘paytma $0$ bo‘lsa $\\cos\\varphi = 0$, ya’ni normal vektorlar hamda tekisliklar o‘zaro $90^\\circ$ perpendikulyar!',
  },
  {
    question:
      '$M_0(x_0, y_0, z_0)$ nuqta tekislikning o‘zida yotsa, nuqtadan tekislikkacha bo‘lgan masofa $d$ nechiga teng?',
    options: ['$1$', '$0$', '$-1$', 'Aniqlab bo‘lmaydi'],
    correctIndex: 1,
    explanation:
      'Nuqta tekislikda yotsa, uning koordinatalari tekislik tenglamasini $0$ ga aylantiradi, shuning uchun $d = 0$.',
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (Masofa va Ikki tekislik burchagi kalkulyatori)           */
/* -------------------------------------------------------------------------- */

function AiTutor() {
  const [mode, setMode] = useState('distance'); // 'distance' | 'angle'
  const [p1, setP1] = useState({ A: '2', B: '-1', C: '2', D: '-6' });
  const [pt, setPt] = useState({ x0: '3', y0: '-1', z0: '2' });
  const [p2, setP2] = useState({ A: '1', B: '2', C: '0', D: '-4' });

  const [solved, setSolved] = useState({
    mode: 'distance',
    A1: 2,
    B1: -1,
    C1: 2,
    D1: -6,
    x0: 3,
    y0: -1,
    z0: 2,
    A2: 1,
    B2: 2,
    C2: 0,
    D2: -4,
  });

  const handleSolve = (e) => {
    e?.preventDefault();
    setSolved({
      mode,
      A1: Number(p1.A) || 0,
      B1: Number(p1.B) || 0,
      C1: Number(p1.C) || 0,
      D1: Number(p1.D) || 0,
      x0: Number(pt.x0) || 0,
      y0: Number(pt.y0) || 0,
      z0: Number(pt.z0) || 0,
      A2: Number(p2.A) || 0,
      B2: Number(p2.B) || 0,
      C2: Number(p2.C) || 0,
      D2: Number(p2.D) || 0,
    });
  };

  const handleRandom = () => {
    if (mode === 'distance') {
      const choices = [
        { p1: { A: 2, B: -1, C: 2, D: -6 }, pt: { x0: 3, y0: -1, z0: 2 } },
        { p1: { A: 3, B: 4, C: 0, D: -10 }, pt: { x0: 0, y0: 0, z0: 1 } },
        { p1: { A: 1, B: 2, C: -2, D: 5 }, pt: { x0: 1, y0: 1, z0: 1 } },
      ];
      const pick = choices[Math.floor(Math.random() * choices.length)];
      setP1({
        A: String(pick.p1.A),
        B: String(pick.p1.B),
        C: String(pick.p1.C),
        D: String(pick.p1.D),
      });
      setPt({ x0: String(pick.pt.x0), y0: String(pick.pt.y0), z0: String(pick.pt.z0) });
      setSolved((prev) => ({
        ...prev,
        mode: 'distance',
        A1: pick.p1.A,
        B1: pick.p1.B,
        C1: pick.p1.C,
        D1: pick.p1.D,
        ...pick.pt,
      }));
    } else {
      const choices = [
        {
          p1: { A: 2, B: -1, C: 2, D: -6 },
          p2: { A: 1, B: 2, C: 0, D: -4 },
        },
        {
          p1: { A: 1, B: 1, C: 0, D: -2 },
          p2: { A: 1, B: -1, C: 2, D: 3 },
        },
        {
          p1: { A: 2, B: -4, C: 6, D: -1 },
          p2: { A: 1, B: -2, C: 3, D: 5 },
        },
      ];
      const pick = choices[Math.floor(Math.random() * choices.length)];
      setP1({
        A: String(pick.p1.A),
        B: String(pick.p1.B),
        C: String(pick.p1.C),
        D: String(pick.p1.D),
      });
      setP2({
        A: String(pick.p2.A),
        B: String(pick.p2.B),
        C: String(pick.p2.C),
        D: String(pick.p2.D),
      });
      setSolved((prev) => ({
        ...prev,
        mode: 'angle',
        A1: pick.p1.A,
        B1: pick.p1.B,
        C1: pick.p1.C,
        D1: pick.p1.D,
        A2: pick.p2.A,
        B2: pick.p2.B,
        C2: pick.p2.C,
        D2: pick.p2.D,
      }));
    }
  };

  const handleClear = () => {
    setP1({ A: '1', B: '0', C: '0', D: '0' });
    setPt({ x0: '0', y0: '0', z0: '0' });
    setP2({ A: '0', B: '1', C: '0', D: '0' });
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { mode: m, A1, B1, C1, D1, x0, y0, z0, A2, B2, C2, D2 } = solved;
    const n1Sq = A1 * A1 + B1 * B1 + C1 * C1;

    if (n1Sq < 1e-9) {
      return { error: "1-tekislikning A, B, C koeffitsiyentlari bir vaqtda 0 bo'lishi mumkin emas!" };
    }

    if (m === 'distance') {
      const raw = A1 * x0 + B1 * y0 + C1 * z0 + D1;
      const num = Math.abs(raw);
      const dist = num / Math.sqrt(n1Sq);

      const steps = [
        {
          title: '1-qadam: Normal vektor va uning uzunligini topamiz',
          tex: `\\vec{n} = (${fmtNum(A1)}, ${fmtNum(B1)}, ${fmtNum(C1)}), \\qquad |\\vec{n}| = \\sqrt{${fmtNum(A1)}^2 + (${fmtNum(B1)})^2 + (${fmtNum(C1)})^2} = ${sqrtLatex(n1Sq)}`,
        },
        {
          title: `2-qadam: M₀(${fmtNum(x0)}, ${fmtNum(y0)}, ${fmtNum(z0)}) nuqtani tenglamaga qo'yamiz`,
          tex: `|A x_0 + B y_0 + C z_0 + D| = |(${fmtNum(A1)})(${fmtNum(x0)}) + (${fmtNum(B1)})(${fmtNum(y0)}) + (${fmtNum(C1)})(${fmtNum(z0)}) + (${fmtNum(D1)})| = ${fmtNum(num)}`,
        },
        {
          isCheck: true,
          title: '3-qadam: Nuqtadan tekislikkacha masofa d',
          tex: `d = \\frac{${fmtNum(num)}}{${sqrtLatex(n1Sq)}} \\approx ${fmtNum(dist, 3)}`,
          explanation:
            num < 1e-8
              ? 'Masofa 0 chiqdi — demak bu nuqta aynan tekislikning o‘zida yotadi!'
              : `Nuqta tekislikdan ${fmtNum(dist, 3)} birlik masofada joylashgan.`,
        },
      ];

      return {
        steps,
        projectorNote:
          '«Bolalar, formulasini yodlash shart emas: nuqtani shunchaki tekislik tenglamasiga qo‘yamiz, modulini olamiz va normal vektor uzunligiga bo‘lamiz!»',
      };
    }

    const n2Sq = A2 * A2 + B2 * B2 + C2 * C2;
    if (n2Sq < 1e-9) {
      return { error: "2-tekislikning A, B, C koeffitsiyentlari bir vaqtda 0 bo'lishi mumkin emas!" };
    }

    const dot = A1 * A2 + B1 * B2 + C1 * C2;
    const cosPhi = Math.min(1, Math.abs(dot) / Math.sqrt(n1Sq * n2Sq));
    const deg = (Math.acos(cosPhi) * 180) / Math.PI;
    const relation =
      Math.abs(dot) < 1e-8
        ? 'Tekisliklar o‘zaro PERPENDIKULYAR (90°)!'
        : Math.abs(cosPhi - 1) < 1e-7
          ? 'Tekisliklar o‘zaro PARALLEL (0°)!'
          : `Tekisliklar orasidagi burchak ≈ ${fmtNum(deg, 1)}°`;

    const steps = [
      {
        title: '1-qadam: Har ikki tekislikning normal vektorlarini yozamiz',
        tex: `\\vec{n}_1 = (${fmtNum(A1)}, ${fmtNum(B1)}, ${fmtNum(C1)}), \\qquad \\vec{n}_2 = (${fmtNum(A2)}, ${fmtNum(B2)}, ${fmtNum(C2)})`,
        explanation: `Tekisliklar: $${planeEqTex(A1, B1, C1, D1)}$ va $${planeEqTex(A2, B2, C2, D2)}$.`,
      },
      {
        title: '2-qadam: Skalyar ko‘paytma va vektor uzunliklarini hisoblaymiz',
        texLines: [
          `\\vec{n}_1 \\cdot \\vec{n}_2 = (${fmtNum(A1)})(${fmtNum(A2)}) + (${fmtNum(B1)})(${fmtNum(B2)}) + (${fmtNum(C1)})(${fmtNum(C2)}) = ${fmtNum(dot)}`,
          `|\\vec{n}_1| = ${sqrtLatex(n1Sq)}, \\qquad |\\vec{n}_2| = ${sqrtLatex(n2Sq)}`,
        ],
      },
      {
        isCheck: true,
        title: '3-qadam: Burchak kosinusi va xulosa',
        tex: `\\cos\\varphi = \\frac{|${fmtNum(dot)}|}{${sqrtLatex(n1Sq)} \\cdot ${sqrtLatex(n2Sq)}} \\approx ${fmtNum(cosPhi, 3)} \\implies \\varphi \\approx ${fmtNum(deg, 1)}^\\circ`,
        explanation: relation,
      },
    ];

    return {
      steps,
      projectorNote:
        '«Ikki tekislik orasidagi burchakni topish — bu shunchaki ularning normal vektorlari orasidagi burchakni topishdir (6-mavzudagi skalyar ko‘paytma)!»',
    };
  }, [solved]);

  const numBox = (val, onChange, label) => (
    <label className="flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold dark:border-slate-700 dark:bg-slate-900">
      <span className="text-xs text-slate-400">{label}=</span>
      <input
        type="number"
        step="1"
        value={val}
        onChange={(e) => onChange(e.target.value)}
        className="w-12 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
      />
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            AI Ustoz — Fazoda Tekisliklar Kalkulyatori
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Nuqtadan tekislikkacha masofani yoki ikki tekislik orasidagi burchakni qadamma-qadam
            hisoblang.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('distance');
              setSolved((prev) => (prev ? { ...prev, mode: 'distance' } : null));
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'distance'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. Nuqtadan tekislikkacha masofa
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('angle');
              setSolved((prev) => (prev ? { ...prev, mode: 'angle' } : null));
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'angle'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Ikki tekislik burchagi
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
              Tekislik 1:
            </span>
            {numBox(p1.A, (v) => setP1({ ...p1, A: v }), 'A')}
            {numBox(p1.B, (v) => setP1({ ...p1, B: v }), 'B')}
            {numBox(p1.C, (v) => setP1({ ...p1, C: v }), 'C')}
            {numBox(p1.D, (v) => setP1({ ...p1, D: v }), 'D')}
          </div>

          {mode === 'distance' ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
                Nuqta M₀:
              </span>
              {numBox(pt.x0, (v) => setPt({ ...pt, x0: v }), 'x₀')}
              {numBox(pt.y0, (v) => setPt({ ...pt, y0: v }), 'y₀')}
              {numBox(pt.z0, (v) => setPt({ ...pt, z0: v }), 'z₀')}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
                Tekislik 2:
              </span>
              {numBox(p2.A, (v) => setP2({ ...p2, A: v }), 'A₂')}
              {numBox(p2.B, (v) => setP2({ ...p2, B: v }), 'B₂')}
              {numBox(p2.C, (v) => setP2({ ...p2, C: v }), 'C₂')}
              {numBox(p2.D, (v) => setP2({ ...p2, D: v }), 'D₂')}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 border-t border-slate-200 pt-3 dark:border-slate-700">
          <button
            type="button"
            onClick={handleRandom}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            🎲 Tasodifiy misol
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            🧹 Tozalash
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700"
          >
            ✨ Hisobla va tushuntir!
          </button>
        </div>
      </form>

      {analysis?.error ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-bold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {analysis.error}
        </div>
      ) : analysis ? (
        <div className="space-y-6">
          <TeachingSteps steps={analysis.steps} />
          <TipBox title="Proyektorda nima deyish kerak?">
            <RichMath text={analysis.projectorNote} />
          </TipBox>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Koeffitsiyentlarni kiriting va <strong>«✨ Hisobla va tushuntir!»</strong> tugmasini
          bosing.
        </div>
      )}

      <AiAskPills
        faqs={[
          {
            q: "Tekislik tenglamasida z yo'q bo'lsa (masalan 2x + 3y - 6 = 0) nima bo'ladi?",
            a: "U holda $z$ koeffitsiyenti $C = 0$ ga teng va bu tekislik $Oz$ o'qiga parallel bo'ladi (xuddi $2x+3y-6=0$ to'g'ri chizig'ini yuqoriga cho'zgandek).",
          },
          {
            q: "Nuqta tekislikka tegishli ekanini qanday bilamiz?",
            a: "Nuqta koordinatalarini tekislik tenglamasiga qo'yganda natija $0$ chiqsa ($d = 0$), nuqta tekislikda yotadi.",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic16({ onSelectTopic }) {
  const topic = getTopicById(16);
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
