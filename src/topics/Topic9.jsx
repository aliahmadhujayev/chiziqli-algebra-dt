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
/*  Yordamchi matematik formatlash funksiyalari                               */
/* -------------------------------------------------------------------------- */

function buildParabolaPoints(c, xMin = -3, xMax = 3, step = 0.08) {
  const pts = [];
  for (let x = xMin; x <= xMax + 1e-9; x += step) {
    const cx = Math.min(x, xMax);
    pts.push({ x: cx, y: cx * cx + c });
  }
  return pts;
}

function buildPolyPoints(a, b, k, c, xMin, xMax, steps = 120) {
  const pts = [];
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + i * dx;
    const y = (a / 3) * x ** 3 + (b / 2) * x ** 2 + k * x + c;
    pts.push({ x, y });
  }
  return pts;
}

function formatPolyLatex(terms, constantLatex = '') {
  const parts = [];

  for (const { coef, varPart } of terms) {
    if (Math.abs(coef) < 1e-9) continue;
    const isNeg = coef < 0;
    const absCoef = Math.abs(coef);
    const absFrac = toLatexFrac(absCoef);

    let termBody = '';
    if (!varPart) {
      termBody = absFrac;
    } else if (Math.abs(absCoef - 1) < 1e-9) {
      termBody = varPart;
    } else {
      termBody = `${absFrac}${varPart}`;
    }

    if (parts.length === 0) {
      parts.push(`${isNeg ? '-' : ''}${termBody}`);
    } else {
      parts.push(`${isNeg ? ' - ' : ' + '}${termBody}`);
    }
  }

  if (constantLatex) {
    if (parts.length === 0) {
      parts.push(constantLatex);
    } else if (constantLatex.startsWith('-')) {
      parts.push(` - ${constantLatex.slice(1)}`);
    } else {
      parts.push(` + ${constantLatex}`);
    }
  }

  if (parts.length === 0) return '0';
  return parts.join('');
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Differensial tenglama (DT) nima?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Oddiy algebraik tenglamada biz noma&apos;lum <strong>son</strong>ni (<MathTex math="x" />)
        qidiramiz. Differensial tenglamada esa noma&apos;lum narsa — <strong>funksiya</strong>{' '}
        <MathTex math="y(x)" /> bo&apos;lib, tenglama ichida uning hosilalari (
        <MathTex math="y', y''" />) ham qatnashadi.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Oddiy tenglama (Noma'lum = SON)"
          tex="2x + 3 = 7 \implies x = 2"
          note="Javob bitta yoki bir nechta oddiy SON chiqadi."
          accent="indigo"
        />
        <FormulaCard
          title="Differensial tenglama (Noma'lum = FUNKSIYA)"
          tex="y' = 2x \implies y(x) = x^2 + C"
          note="Javob — butun boshli FUNKSIYA (grafik chiziq) chiqadi!"
          accent="emerald"
        />
      </div>

      <SectionTitle>Tenglamaning tartibi nima?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Tenglamaning <strong>tartibi</strong> — uning ichida qatnashgan{' '}
        <strong>eng katta hosilaning tartibi</strong>dir. (Darajaga emas, aynan nechta shtrix —
        nechanchi marta hosila olinganiga qaraladi!)
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/70 dark:bg-indigo-950/40">
          <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            1-tartibli DT
          </p>
          <MathTex math="y' + 3y = 6x" block className="my-2 text-lg" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Eng katta hosila <MathTex math="y'" /> (birinchi hosila) — demak bu{' '}
            <strong>1-tartibli</strong> tenglama.
          </p>
        </div>

        <div className="rounded-xl border-2 border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/40">
          <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            2-tartibli DT
          </p>
          <MathTex math="y'' - 4y' + 3y = 0" block className="my-2 text-lg" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Eng katta hosila <MathTex math="y''" /> (ikkinchi hosila) — demak bu{' '}
            <strong>2-tartibli</strong> tenglama.
          </p>
        </div>
      </div>

      <SectionTitle>3 ta asosiy tushuncha ($y' = 2x$ misolida)</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) Umumiy yechim"
          tex="y = x^2 + C"
          note="Tarkibida ixtiyoriy o'zgarmas $C$ soni bor barcha yechimlar oilasi. $C$ ni o'zgartirsak, cheksiz ko'p parabolalar chiqadi."
          accent="indigo"
        />
        <FormulaCard
          title="2) Boshlang'ich shart (Koshi)"
          tex="y(0) = 3"
          note="Grafik aniq qaysi nuqtadan ($x_0 = 0, y_0 = 3$) o'tishini ko'rsatuvchi manzil."
          accent="amber"
        />
        <FormulaCard
          title="3) Xususiy yechim"
          tex="3 = 0^2 + C \implies y = x^2 + 3"
          note="Boshlang'ich shartni umumiy yechimga qo'yib, aniq $C = 3$ ni topdik — natijada BITTA aniq funksiya olindi."
          accent="emerald"
        />
      </div>

      <TipBox title="Eslab qolish uchun sodda o'xshatish">
        <span>
          <strong>Umumiy yechim</strong> (<MathTex math="y = x^2 + C" />) — bu bir xil shakldagi
          cheksiz ko&apos;p yo&apos;llar to&apos;plami. <strong>Boshlang&apos;ich shart</strong> esa
          «mening uyim <MathTex math="(0, 3)" /> nuqtada» degan manzil. Manzil berilgandan keyin
          faqat <strong>bitta</strong> aniq yo&apos;l — <strong>xususiy yechim</strong> qoladi!
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar                                                    */
/* -------------------------------------------------------------------------- */

const CAUCHY_POINTS = [
  { id: 'p1', x0: 1, y0: 3, label: '(1, 3)' },
  { id: 'p2', x0: 0, y0: -2, label: '(0, -2)' },
  { id: 'p3', x0: 2, y0: 5, label: '(2, 5)' },
  { id: 'p4', x0: -1, y0: 0, label: '(-1, 0)' },
];

const FAMILY_C_VALUES = [-3, -2, -1, 0, 1, 2, 3];

function VisualSteps() {
  const [mode, setMode] = useState('general'); // 'general' | 'particular'
  const [sliderC, setSliderC] = useState(1);
  const [selectedPtId, setSelectedPtId] = useState('p1');

  const selectedPt = CAUCHY_POINTS.find((p) => p.id === selectedPtId) || CAUCHY_POINTS[0];
  const solvedC = selectedPt.y0 - selectedPt.x0 * selectedPt.x0;

  const familyCurves = useMemo(
    () =>
      FAMILY_C_VALUES.map((cVal) => ({
        color: '#94a3b8',
        strokeWidth: 1.5,
        dashed: true,
        points: buildParabolaPoints(cVal, -3, 3, 0.08),
      })),
    [],
  );

  const activeCurve = useMemo(() => {
    if (mode === 'general') {
      return {
        color: '#4f46e5',
        strokeWidth: 4,
        points: buildParabolaPoints(sliderC, -3, 3, 0.06),
      };
    }
    return {
      color: '#10b981',
      strokeWidth: 4,
      points: buildParabolaPoints(solvedC, -3, 3, 0.06),
    };
  }, [mode, sliderC, solvedC]);

  const activePoints =
    mode === 'particular'
      ? [
          {
            x: selectedPt.x0,
            y: selectedPt.y0,
            color: '#ef4444',
            label: `Boshlang'ich nuqta ${selectedPt.label}`,
          },
        ]
      : [{ x: 0, y: sliderC, color: '#4f46e5', label: `(0, ${fmtNum(sliderC)})` }];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Integral chiziqlar oilasi va Koshi masalasi
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <RichMath text="Misol: $y' = 2x \implies$ Umumiy yechim: $y = x^2 + C$" />
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('general')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'general'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="1. Umumiy yechim ($C$ slayderi)" />
          </button>
          <button
            type="button"
            onClick={() => setMode('particular')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'particular'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Xususiy yechim (Boshlang&apos;ich shart)
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {mode === 'general' ? (
            <div className="space-y-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800/60 dark:bg-indigo-950/30">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
                  O&apos;zgarmas <MathTex math="C" /> qiymati:
                </span>
                <span className="rounded-lg bg-indigo-600 px-3 py-1 text-base font-extrabold text-white">
                  C = {fmtNum(sliderC)}
                </span>
              </div>

              <input
                type="range"
                min="-4"
                max="4"
                step="0.5"
                value={sliderC}
                onChange={(e) => setSliderC(Number(e.target.value))}
                className="w-full cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span>-4</span>
                <span>0</span>
                <span>+4</span>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-white p-4 dark:border-indigo-800 dark:bg-slate-900">
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Hozirgi yorqin parabola:
                </p>
                <MathTex
                  math={`y = x^2 ${sliderC >= 0 ? `+ ${fmtNum(sliderC)}` : `- ${fmtNum(Math.abs(sliderC))}`}`}
                  block
                  className="text-lg font-bold text-indigo-700 dark:text-indigo-300"
                />
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold leading-relaxed text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-100">
                <strong>Muhim kuzatuv:</strong> <MathTex math="C" /> o&apos;zgarsa ham, parabola
                faqat tepaga-pastga siljiydi — har bir <MathTex math="x" /> nuqtada qiyalik (
                <MathTex math="y' = 2x" />) <strong>bir xil qoladi</strong>! Shuning uchun xira
                chiziqlarning hammasi bitta tenglamaning yechimidir.
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
              <p className="text-sm font-extrabold text-emerald-950 dark:text-emerald-100">
                Boshlang&apos;ich shart nuqtasini tanlang:
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {CAUCHY_POINTS.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedPtId(pt.id)}
                    className={`rounded-xl border-2 px-3 py-2.5 text-sm font-extrabold transition ${
                      selectedPtId === pt.id
                        ? 'border-red-500 bg-red-50 text-red-700 shadow-sm dark:bg-red-950/50 dark:text-red-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    y({pt.x0}) = {pt.y0} &nbsp; {pt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-white p-4 dark:border-emerald-800 dark:bg-slate-900">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  C ni qadamma-qadam topish:
                </p>
                <div className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
                  <p>
                    <RichMath text={`1) Umumiy yechim: $y = x^2 + C$`} />
                  </p>
                  <p>
                    <RichMath
                      text={`2) Nuqtani qo'yamiz ($x_0 = ${selectedPt.x0}, \\; y_0 = ${selectedPt.y0}$):`}
                    />
                  </p>
                  <MathTex
                    math={`${selectedPt.y0} = (${selectedPt.x0})^2 + C \\implies C = ${selectedPt.y0} - ${selectedPt.x0 * selectedPt.x0} = ${solvedC}`}
                    block
                    className="text-base"
                  />
                  <div className="rounded-lg bg-emerald-100/80 p-3 text-center dark:bg-emerald-900/50">
                    <span className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-200">
                      Yagona xususiy yechim (yashil chiziq):
                    </span>
                    <MathTex
                      math={`y = x^2 ${solvedC === 0 ? '' : solvedC > 0 ? `+ ${solvedC}` : `- ${Math.abs(solvedC)}`}`}
                      block
                      className="mt-1 text-lg font-extrabold text-emerald-900 dark:text-emerald-100"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          <OdeGraph
            xMin={-3}
            xMax={3}
            yMin={-4}
            yMax={7}
            slopeFn={(x) => 2 * x}
            curves={[...familyCurves, activeCurve]}
            points={activePoints}
            caption={
              mode === 'general'
                ? `Kulrang chiziqlar: C = -3..3 oilasi | Ko'k chiziq: y = x² ${sliderC >= 0 ? '+' : '-'} ${fmtNum(Math.abs(sliderC))}`
                : `Qizil nuqta: ${selectedPt.label} | Yashil chiziq: C = ${solvedC} bo'lgan yagona xususiy yechim`
            }
          />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3-TAB: Mini-test (5 ta amaliy savol)                                      */
/* -------------------------------------------------------------------------- */

const QUIZ_QUESTIONS = [
  {
    question: 'Oddiy algebraik tenglama va differensial tenglamaning asosiy farqi nimada?',
    options: [
      'Differensial tenglamada faqat butun sonlar bo‘ladi',
      'Differensial tenglamada noma’lum — funksiya va uning hosilasi qatnashadi',
      'Oddiy tenglamaning javobi doim 0 ga teng',
      'Hech qanday farqi yo‘q',
    ],
    correctIndex: 1,
    explanation:
      "Oddiy tenglamada noma'lum $x$ son topiladi, DT da esa noma'lum $y(x)$ funksiya bo'lib, tenglamada uning hosilalari ($y', y''$) qatnashadi.",
  },
  {
    question: "$y'' + 3y' - 2y = 0$ tenglamaning tartibi nechiga teng?",
    options: ['1-tartibli', '2-tartibli', '3-tartibli', '0-tartibli'],
    correctIndex: 1,
    explanation:
      "Tenglamaning tartibi undagi eng katta hosila bilan belgilanadi: bu yerda eng katta hosila $y''$ — demak 2-tartibli.",
  },
  {
    question: "$y' = 2x$ tenglamaning umumiy yechimi qanday?",
    options: ['$y = 2$', '$y = x^2$', '$y = x^2 + C$', '$y = 2x + C$'],
    correctIndex: 2,
    explanation:
      "Chunki $(x^2 + C)' = 2x + 0 = 2x$. Umumiy yechimda albatta ixtiyoriy o'zgarmas $C$ yoziladi.",
  },
  {
    question: 'Boshlang‘ich shart (masalan, $y(1) = 4$) nima uchun beriladi?',
    options: [
      'Tenglama tartibini 2 ga oshirish uchun',
      '$C$ o‘zgarmasni topib, xususiy yechimni aniqlash uchun',
      'Hosilani yo‘qotish uchun',
      'Grafikni chizmaslik uchun',
    ],
    correctIndex: 1,
    explanation:
      'Boshlang‘ich shart grafik o‘tishi kerak bo‘lgan aniq nuqtani beradi va shu orqali $C$ soni topilib, yagona xususiy yechim olinadi.',
  },
  {
    question:
      'Agar umumiy yechim $y = x^2 + C$ bo‘lib, $y(0) = 5$ sharti berilsa, xususiy yechim qanday bo‘ladi?',
    options: ['$y = x^2$', '$y = 5x^2$', '$y = x^2 + 5$', '$y = x^2 - 5$'],
    correctIndex: 2,
    explanation:
      '$x = 0$ va $y = 5$ ni qo‘yamiz: $5 = 0^2 + C \\implies C = 5$. Demak xususiy yechim $y = x^2 + 5$.',
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (1-tartibli DT integrallash kalkulyatori)                 */
/* -------------------------------------------------------------------------- */

const RANDOM_EXAMPLES = [
  { a: 3, b: 2, k: -1, useCauchy: true, x0: 1, y0: 5 },
  { a: 0, b: 4, k: -3, useCauchy: true, x0: 2, y0: 4 },
  { a: -3, b: 6, k: 2, useCauchy: true, x0: 0, y0: -2 },
  { a: 6, b: -2, k: 1, useCauchy: true, x0: -1, y0: 2 },
  { a: 0, b: 2, k: 0, useCauchy: true, x0: 1, y0: 3 },
  { a: 3, b: -4, k: 2, useCauchy: false, x0: 0, y0: 1 },
];

function AiTutor() {
  const [aInput, setAInput] = useState('3');
  const [bInput, setBInput] = useState('2');
  const [kInput, setKInput] = useState('-1');
  const [useCauchy, setUseCauchy] = useState(true);
  const [x0Input, setX0Input] = useState('1');
  const [y0Input, setY0Input] = useState('5');

  const [solved, setSolved] = useState({
    a: 3,
    b: 2,
    k: -1,
    useCauchy: true,
    x0: 1,
    y0: 5,
  });

  const handleSolve = (e) => {
    e?.preventDefault();
    const a = Number(aInput) || 0;
    const b = Number(bInput) || 0;
    const k = Number(kInput) || 0;
    const x0 = Number(x0Input) || 0;
    const y0 = Number(y0Input) || 0;
    setSolved({ a, b, k, useCauchy, x0, y0 });
  };

  const handleRandom = () => {
    const pick = RANDOM_EXAMPLES[Math.floor(Math.random() * RANDOM_EXAMPLES.length)];
    setAInput(String(pick.a));
    setBInput(String(pick.b));
    setKInput(String(pick.k));
    setUseCauchy(pick.useCauchy);
    setX0Input(String(pick.x0));
    setY0Input(String(pick.y0));
    setSolved(pick);
  };

  const handleClear = () => {
    setAInput('0');
    setBInput('0');
    setKInput('0');
    setUseCauchy(false);
    setX0Input('0');
    setY0Input('0');
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { a, b, k, useCauchy: cauchy, x0, y0 } = solved;

    const rhsLatex = formatPolyLatex([
      { coef: a, varPart: 'x^2' },
      { coef: b, varPart: 'x' },
      { coef: k, varPart: '' },
    ]);

    const c3 = a / 3;
    const c2 = b / 2;
    const c1 = k;

    const integralBodyLatex = formatPolyLatex(
      [
        { coef: c3, varPart: 'x^3' },
        { coef: c2, varPart: 'x^2' },
        { coef: c1, varPart: 'x' },
      ],
      'C',
    );

    const valAtX0 = c3 * x0 ** 3 + c2 * x0 ** 2 + c1 * x0;
    const cExact = y0 - valAtX0;
    const cLatex = toLatexFrac(cExact);

    const particularLatex = formatPolyLatex([
      { coef: c3, varPart: 'x^3' },
      { coef: c2, varPart: 'x^2' },
      { coef: c1, varPart: 'x' },
      { coef: cExact, varPart: '' },
    ]);

    const graphC = cauchy ? cExact : 0;
    const xSpan = 3;
    const gXMin = cauchy ? Math.floor(x0 - xSpan) : -3;
    const gXMax = cauchy ? Math.ceil(x0 + xSpan) : 3;

    const sampleY = [];
    for (let x = gXMin; x <= gXMax; x += 0.25) {
      sampleY.push(c3 * x ** 3 + c2 * x ** 2 + c1 * x + graphC);
    }
    if (cauchy) sampleY.push(y0);
    const minYRaw = Math.min(...sampleY, -2);
    const maxYRaw = Math.max(...sampleY, 2);
    const padY = Math.max(1.5, (maxYRaw - minYRaw) * 0.18);
    const gYMin = Math.floor(minYRaw - padY);
    const gYMax = Math.ceil(maxYRaw + padY);

    const curves = cauchy
      ? [
          {
            color: '#94a3b8',
            strokeWidth: 1.5,
            dashed: true,
            points: buildPolyPoints(a, b, k, cExact - 2, gXMin, gXMax),
          },
          {
            color: '#94a3b8',
            strokeWidth: 1.5,
            dashed: true,
            points: buildPolyPoints(a, b, k, cExact + 2, gXMin, gXMax),
          },
          {
            color: '#10b981',
            strokeWidth: 3.6,
            points: buildPolyPoints(a, b, k, cExact, gXMin, gXMax),
          },
        ]
      : [-2, 0, 2].map((cVal) => ({
          color: cVal === 0 ? '#4f46e5' : '#94a3b8',
          strokeWidth: cVal === 0 ? 3.4 : 1.7,
          dashed: cVal !== 0,
          points: buildPolyPoints(a, b, k, cVal, gXMin, gXMax),
        }));

    const points = cauchy
      ? [{ x: x0, y: y0, color: '#ef4444', label: `(${fmtNum(x0)}, ${fmtNum(y0)})` }]
      : [];

    const steps = [
      {
        title: '1-qadam: Tenglamaning tartibi va turini aniqlaymiz',
        tex: `y' = ${rhsLatex} \\implies \\frac{dy}{dx} = ${rhsLatex}`,
        explanation:
          "Eng katta hosila $y'$ bo'lgani uchun bu 1-tartibli differensial tenglama. O'ng tomon faqat $x$ ga bog'liq — demak, ikkala tomonni to'g'ridan-to'g'ri integrallash mumkin!",
      },
      {
        title: '2-qadam: Har ikki tomonni integrallab, umumiy yechimni topamiz',
        tex: `y = \\int (${rhsLatex})\\,dx = ${integralBodyLatex}`,
        explanation:
          "Boshlang'ich funksiyani topganda albatta ixtiyoriy o'zgarmas $C$ qo'shiladi — bu barcha integral egri chiziqlar oilasi.",
      },
      ...(cauchy
        ? [
            {
              title: `3-qadam: Boshlang'ich shart $y(${fmtNum(x0)}) = ${fmtNum(y0)}$ orqali $C$ ni topamiz`,
              tex: `${toLatexFrac(y0)} = ${toLatexFrac(valAtX0)} + C \\implies C = ${cLatex} \\\\[6pt] \\text{Xususiy yechim: } y = ${particularLatex}`,
              explanation:
                "Koordinatalarni umumiy yechimga qo'yib, aniq $C$ qiymatini topdik va oiladan yagona parabolani/egri chiziqni ajratib oldik.",
            },
          ]
        : [
            {
              title: "3-qadam: Boshlang'ich shart kiritilmagan",
              explanation:
                "Yuqoridagi «Boshlang'ich shart qo'shish (Koshi masalasi)» katakchasini belgilasangiz, $C$ ning aniq son qiymati va yagona xususiy yechim topiladi.",
            },
          ]),
      {
        isCheck: true,
        title: '4-qadam: Tekshiruv (Hosila olib ko‘ramiz)',
        tex: `\\left(${cauchy ? particularLatex : integralBodyLatex}\\right)' = ${rhsLatex}`,
        explanation:
          "O'zgarmas sonning hosilasi $0$ ga teng ($C' = 0$). Hosila olganimizda dastlabki $y'$ tenglama aynan o'zi chiqdi — demak yechim 100% to'g'ri!",
      },
    ];

    return {
      rhsLatex,
      integralBodyLatex,
      particularLatex,
      cLatex,
      steps,
      gXMin,
      gXMax,
      gYMin,
      gYMax,
      curves,
      points,
      cauchy,
      x0,
      y0,
    };
  }, [solved]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — 1-tartibli DT Integrallash Kalkulyatori
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <RichMath text="$y' = a x^2 + b x + k$ ko'rinishidagi tenglama koeffitsiyentlarini kiriting — tizim umumiy va xususiy yechimni qadamma-qadam tushuntiradi." />
        </p>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
          <MathTex math="y' =" />
          <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-xs font-bold text-slate-500">a =</span>
            <input
              type="number"
              step="1"
              value={aInput}
              onChange={(e) => setAInput(e.target.value)}
              className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
            />
            <MathTex math="x^2 +" />
          </label>

          <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-xs font-bold text-slate-500">b =</span>
            <input
              type="number"
              step="1"
              value={bInput}
              onChange={(e) => setBInput(e.target.value)}
              className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
            />
            <MathTex math="x +" />
          </label>

          <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <span className="text-xs font-bold text-slate-500">k =</span>
            <input
              type="number"
              step="1"
              value={kInput}
              onChange={(e) => setKInput(e.target.value)}
              className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-3 dark:border-slate-700">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={useCauchy}
              onChange={(e) => setUseCauchy(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            Boshlang&apos;ich shart qo&apos;shish (Koshi masalasi)
          </label>

          {useCauchy && (
            <div className="flex flex-wrap items-center gap-2">
              <MathTex math="y(" />
              <input
                type="number"
                step="0.5"
                value={x0Input}
                onChange={(e) => setX0Input(e.target.value)}
                aria-label="x0"
                className="w-16 rounded-lg border border-emerald-400 bg-white px-2 py-1.5 text-center text-sm font-extrabold text-slate-900 outline-none dark:border-emerald-700 dark:bg-slate-900 dark:text-white"
              />
              <MathTex math=") =" />
              <input
                type="number"
                step="0.5"
                value={y0Input}
                onChange={(e) => setY0Input(e.target.value)}
                aria-label="y0"
                className="w-16 rounded-lg border border-emerald-400 bg-white px-2 py-1.5 text-center text-sm font-extrabold text-slate-900 outline-none dark:border-emerald-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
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
            ✨ Yech va tushuntir!
          </button>
        </div>
      </form>

      {analysis ? (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <TeachingSteps steps={analysis.steps} />
            </div>
            <div className="space-y-3 lg:col-span-2">
              <OdeGraph
                xMin={analysis.gXMin}
                xMax={analysis.gXMax}
                yMin={analysis.gYMin}
                yMax={analysis.gYMax}
                slopeFn={(x) => solved.a * x * x + solved.b * x + solved.k}
                curves={analysis.curves}
                points={analysis.points}
                caption={
                  analysis.cauchy
                    ? `Yashil: y(${fmtNum(analysis.x0)})=${fmtNum(analysis.y0)} dan o'tuvchi xususiy yechim`
                    : 'Umumiy yechim oilasi (C = -2, 0, 2)'
                }
              />
            </div>
          </div>

          <TipBox title="Proyektorda nima deyish kerak?">
            <RichMath
              text={
                analysis.cauchy
                  ? `«Bolalar, qarang: birinchi bo'lib $y' = ${analysis.rhsLatex}$ ni integrallab, cheksiz ko'p egri chiziqlarni beradigan umumiy yechim ($C$ bilan) oldik. Keyin $(${fmtNum(analysis.x0)}, ${fmtNum(analysis.y0)})$ manzilni qo'yib, $C = ${analysis.cLatex}$ ni topdik va yashil rangdagi bitta aniq grafikni ajratib oldik!»`
                  : `«Bolalar, tenglamani integrallaganimizda har doim $+ C$ paydo bo'ladi — ya'ni bitta emas, bir-biridan faqat tepa-past siljishi bilan farq qiladigan cheksiz ko'p yechim chiqadi!»`
              }
            />
          </TipBox>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Koeffitsiyentlarni kiriting va <strong>«✨ Yech va tushuntir!»</strong> tugmasini bosing.
        </div>
      )}

      <AiAskPills
        faqs={[
          {
            q: 'Nima uchun integrallashda har doim + C yoziladi?',
            a: "Chunki istalgan o'zgarmas sonning hosilasi $0$ ga teng ($C' = 0$). Masalan, $x^2 + 1$, $x^2 - 5$ va $x^2 + 100$ larning barchasidan hosila olsak, bir xil $2x$ chiqadi!",
          },
          {
            q: 'Boshlang‘ich shart bo‘lmasa nima bo‘ladi?',
            a: "Boshlang'ich shart bo'lmasa, javobda $C$ saqlanib qoladi va siz faqat umumiy yechim (cheksiz ko'p grafiklar oilasi) olasiz.",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic9({ onSelectTopic }) {
  const topic = getTopicById(9);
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
