import { useMemo, useState } from 'react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import OdeGraph from '../components/OdeGraph';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import { fmtNum, solveODE_RK4, toLatexFrac } from '../utils/mathHelpers';

/* -------------------------------------------------------------------------- */
/*  Yordamchi matematik va grafik funksiyalari                                */
/* -------------------------------------------------------------------------- */

function buildCircleCurves(r, color = '#4f46e5', strokeWidth = 3.2, dashed = false) {
  if (r <= 0) return [];
  const top = [];
  const bottom = [];
  const steps = 80;
  for (let i = 0; i <= steps; i += 1) {
    const theta = (Math.PI * i) / steps;
    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta);
    top.push({ x, y });
    bottom.push({ x, y: -y });
  }
  return [
    { color, strokeWidth, dashed, points: top },
    { color, strokeWidth, dashed, points: bottom },
  ];
}

function buildConicCurves(a, b, cVal, xMax = 4.5, yMax = 4.5) {
  // a*x^2 + b*y^2 = cVal
  if (Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return [];

  // Doira yoki ellips: a*b > 0 va a*cVal > 0
  if (a * b > 0) {
    if (cVal / a <= 0) return [];
    const rx = Math.sqrt(cVal / a);
    const ry = Math.sqrt(cVal / b);
    const top = [];
    const bottom = [];
    const steps = 90;
    for (let i = 0; i <= steps; i += 1) {
      const theta = (Math.PI * i) / steps;
      top.push({ x: rx * Math.cos(theta), y: ry * Math.sin(theta) });
      bottom.push({ x: rx * Math.cos(theta), y: -ry * Math.sin(theta) });
    }
    return [
      { color: '#10b981', strokeWidth: 3.4, points: top },
      { color: '#10b981', strokeWidth: 3.4, points: bottom },
    ];
  }

  // Gorizontal yoki vertikal chiziq: a = 0 -> b*y^2 = cVal
  if (Math.abs(a) < 1e-9) {
    if (cVal / b < 0) return [];
    const y0 = Math.sqrt(cVal / b);
    return [
      {
        color: '#10b981',
        strokeWidth: 3.2,
        points: [
          { x: -xMax, y: y0 },
          { x: xMax, y: y0 },
        ],
      },
      ...(y0 > 1e-6
        ? [
            {
              color: '#10b981',
              strokeWidth: 3.2,
              points: [
                { x: -xMax, y: -y0 },
                { x: xMax, y: -y0 },
              ],
            },
          ]
        : []),
    ];
  }

  // Giperbola: a*x^2 + b*y^2 = cVal (a va b qarama-qarshi ishorali)
  const curves = [];
  const makeBranch = (xStart, xEnd, signY) => {
    const pts = [];
    const n = 70;
    for (let i = 0; i <= n; i += 1) {
      const x = xStart + ((xEnd - xStart) * i) / n;
      const ySq = (cVal - a * x * x) / b;
      if (ySq >= 0) {
        const y = signY * Math.sqrt(ySq);
        if (Math.abs(y) <= yMax * 1.4) pts.push({ x, y });
      }
    }
    return pts;
  };

  if (Math.abs(cVal) < 1e-9) {
    const slope = Math.sqrt(Math.abs(a / b));
    return [
      {
        color: '#10b981',
        strokeWidth: 3.2,
        points: [
          { x: -xMax, y: -slope * xMax },
          { x: xMax, y: slope * xMax },
        ],
      },
      {
        color: '#10b981',
        strokeWidth: 3.2,
        points: [
          { x: -xMax, y: slope * xMax },
          { x: xMax, y: -slope * xMax },
        ],
      },
    ];
  }

  const testX = (cVal - 0) / a;
  if (testX > 0) {
    const xCrit = Math.sqrt(testX);
    if (xCrit <= xMax) {
      curves.push(
        { color: '#10b981', strokeWidth: 3.2, points: makeBranch(xCrit, xMax, 1) },
        { color: '#10b981', strokeWidth: 3.2, points: makeBranch(xCrit, xMax, -1) },
        { color: '#10b981', strokeWidth: 3.2, points: makeBranch(-xMax, -xCrit, 1) },
        { color: '#10b981', strokeWidth: 3.2, points: makeBranch(-xMax, -xCrit, -1) },
      );
    }
  } else {
    curves.push(
      { color: '#10b981', strokeWidth: 3.2, points: makeBranch(-xMax, xMax, 1) },
      { color: '#10b981', strokeWidth: 3.2, points: makeBranch(-xMax, xMax, -1) },
    );
  }
  return curves.filter((c) => c.points.length >= 2);
}

function fmtSignedTerm(coef, symbol, isFirst = false) {
  if (Math.abs(coef) < 1e-9) return '';
  const absVal = Math.abs(coef);
  const coefStr = Math.abs(absVal - 1) < 1e-9 && symbol ? '' : toLatexFrac(absVal);
  if (isFirst) {
    return `${coef < 0 ? '-' : ''}${coefStr}${symbol}`;
  }
  return `${coef < 0 ? ' - ' : ' + '}${coefStr}${symbol}`;
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>1-tur: O&apos;zgaruvchilari ajraladigan tenglamalar</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Agar 1-tartibli tenglamada hamma <MathTex math="y" /> va <MathTex math="dy" /> larni bir
        tomonga, hamma <MathTex math="x" /> va <MathTex math="dx" /> larni boshqa tomonga o&apos;tkaza
        olsak, bu — <strong>o&apos;zgaruvchilari ajraladigan tenglama</strong> deyiladi.
      </p>

      {/* Ikki xonaga ajratish kartochkasi */}
      <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800/70 dark:bg-indigo-950/30">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          Sodda qoida: &laquo;Ikki xonaga ajratish&raquo;
        </p>
        <div className="grid items-center gap-3 md:grid-cols-3">
          <div className="rounded-xl border-2 border-sky-400 bg-sky-50 p-4 text-center dark:border-sky-700 dark:bg-sky-950/50">
            <p className="text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
              Chap xona (faqat y)
            </p>
            <MathTex math="\int N(y)\,dy" block className="mt-1 text-lg" />
          </div>
          <div className="text-center text-2xl font-black text-slate-700 dark:text-slate-200">
            =
          </div>
          <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center dark:border-emerald-700 dark:bg-emerald-950/50">
            <p className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
              O&apos;ng xona (faqat x)
            </p>
            <MathTex math="\int M(x)\,dx + C" block className="mt-1 text-lg" />
          </div>
        </div>
        <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
          <strong>Eslatma:</strong> Tenglamadagi <MathTex math="y'" /> belgini har doim{' '}
          <MathTex math="\frac{dy}{dx}" /> deb yozib oling — shunda <MathTex math="dy" /> va{' '}
          <MathTex math="dx" /> larni ko&apos;chirish juda osonlashadi!
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1-ko'rinish: Ko'paytma shakli"
          tex="y' = f(x)\cdot g(y) \implies \frac{dy}{g(y)} = f(x)\,dx"
          note="Masalan: $y' = 2x \cdot y$ bo'lsa, $\frac{dy}{y} = 2x\,dx$ qilib ajratamiz."
          accent="indigo"
        />
        <FormulaCard
          title="2-ko'rinish: Differensial shakli"
          tex="M(x)\,dx + N(y)\,dy = 0 \implies N(y)\,dy = -M(x)\,dx"
          note="Har ikki tomonga $\int$ belgisini qo'yib integrallaymiz va $+C$ ni yozamiz."
          accent="emerald"
        />
      </div>

      <SectionTitle>2-tur: Bir jinsli (odnorod) 1-tartibli tenglamalar</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Ba&apos;zan <MathTex math="x" /> va <MathTex math="y" /> lar aralashib ketadi (masalan,{' '}
        <MathTex math="y' = \frac{x + y}{x}" />) va ularni to&apos;g&apos;ridan-to&apos;g&apos;ri
        ajratib bo&apos;lmaydi. Lekin ular <strong>bir jinsli</strong> bo&apos;lsa, maxsus kalit
        orqali darrov ajratiladi!
      </p>

      <div className="grid gap-4 lg:grid-cols-3">
        <FormulaCard
          title="1) Qanday tanib olamiz?"
          tex="y' = f\!\left(\frac{y}{x}\right)"
          note="Barcha hadlarning darajasi bir xil bo'ladi (masalan $x^2+y^2$ va $xy$ — hammasi 2-darajali) yoki hamma joyda $\frac{y}{x}$ nisbati qatnashadi."
          accent="amber"
        />
        <FormulaCard
          title="2) Oltin kalit (Almashtirish)"
          tex="y = u \cdot x \implies y' = u'\cdot x + u"
          note="Shu almashtirishni qo'ysangiz, tenglama darrov o'zgaruvchilari ajraladigan shaklga aylanib qoladi!"
          accent="indigo"
        />
        <FormulaCard
          title="3) Oxirgi shart qadam"
          tex="u = \frac{y}{x}"
          note="Javobda $u$ ni topgandan keyin, oxirida albatta $u$ o'rniga $\frac{y}{x}$ ni qaytarib qo'yish kerak!"
          accent="emerald"
        />
      </div>

      <TipBox title="Qisqa formula eslatmasi">
        <span>
          <strong>O&apos;zgaruvchilari ajraladigan</strong> = ikki xonaga ajrat → integralla.{' '}
          <strong>Bir jinsli</strong> = <MathTex math="y = u \cdot x" /> qo&apos;y → ajrat →
          integralla → <MathTex math="u = \frac{y}{x}" /> ga qayt!
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar (2 rejim)                                          */
/* -------------------------------------------------------------------------- */

const SEPARABLE_STEPS = [
  {
    title: "1-qadam: y' belgini dy/dx ko'rinishida yozib olamiz",
    desc: "Tenglama y' = -x/y (yoki x·dx + y·dy = 0) berilgan. Birinchi ish — hosilani kasr ko'rinishiga keltirish:",
  },
  {
    title: "2-qadam: Ikki xonaga ajratish (y chapga, x o'ngga ko'chadi)",
    desc: "Ko'k rangli y va dy chap tomonga, yashil rangli x va dx o'ng tomonga o'tadi:",
  },
  {
    title: '3-qadam: Har ikki tomonga integral belgisi (∫) tushadi',
    desc: 'Ikkala tomonni integrallasak, markazi (0, 0) da bo‘lgan aylanalar oilasi chiqadi:',
  },
  {
    title: '4-qadam: Konsentrik aylanalar oilasi (C ni surib ko‘ring)',
    desc: 'C qiymati o‘zgarganda aylana radiusi r = √C kattalashadi yoki kichrayadi:',
  },
];

const HOMOGENEOUS_STEPS = [
  {
    title: "1-qadam: Tenglamani y/x nisbatiga keltirib olamiz",
    desc: "Kasrning suratini ham, maxrajini ham x ga bo'lamiz — tenglama bir jinsli ekani darrov ko'rinadi:",
  },
  {
    title: "2-qadam: Sehrli almashtirish (y = u·x, y' = u'·x + u)",
    desc: "Ko'k blok o'rniga y' ni, yashil blok ichidagi y/x o'rniga esa u ni qo'yamiz:",
  },
  {
    title: '3-qadam: Bir xil u lar qisqarib, o‘zgaruvchilar ajraladi!',
    desc: 'Ikkala tomondagi +u lar yo‘qoladi va oddiy o‘zgaruvchilari ajraladigan tenglama qoladi:',
  },
  {
    title: '4-qadam: Integrallaymiz va u o‘rniga y/x ni qaytaramiz',
    desc: 'u = ln|x| + C topilgach, u = y/x ni qo‘ysak yakuniy javob chiqadi:',
  },
];

function VisualSteps() {
  const [mode, setMode] = useState('separable'); // 'separable' | 'homogeneous'
  const [stepIdx, setStepIdx] = useState(0);
  const [circleC, setCircleC] = useState(4);

  const steps = mode === 'separable' ? SEPARABLE_STEPS : HOMOGENEOUS_STEPS;
  const currentStep = steps[stepIdx] || steps[0];

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setStepIdx(0);
  };

  const circleFamily = useMemo(() => {
    const radii = [1, 2, 3];
    return radii.flatMap((r) => buildCircleCurves(r, '#94a3b8', 1.4, true));
  }, []);

  const activeCircle = useMemo(
    () => buildCircleCurves(Math.sqrt(circleC), '#4f46e5', 3.6, false),
    [circleC],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Qadamma-qadam vizual namoyish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Yuqoridan usulni tanlang va <strong>&laquo;Keyingi qadam&raquo;</strong> tugmasi bilan
            jarayonni kuzating.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleModeChange('separable')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'separable'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. O&apos;zgaruvchilarni ajratish o&apos;yini
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('homogeneous')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'homogeneous'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="2. Bir jinsli tenglama ($y = u \cdot x$)" />
          </button>
        </div>
      </div>

      {/* Qadam tanlash paneli */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap gap-2">
          {steps.map((_, idx) => (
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
            onClick={() => setStepIdx((s) => (s < steps.length - 1 ? s + 1 : 0))}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 sm:text-sm"
          >
            {stepIdx < steps.length - 1 ? 'Keyingi qadam →' : '↺ Boshidan boshlash'}
          </button>
        </div>
      </div>

      {/* Qadam mazmuni */}
      <div className="space-y-5 rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-slate-900 sm:p-6">
        <div>
          <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
            {stepIdx + 1} / {steps.length} bosqich
          </span>
          <h4 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            {currentStep.title}
          </h4>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{currentStep.desc}</p>
        </div>

        {mode === 'separable' && (
          <>
            {stepIdx === 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center dark:border-slate-800 dark:bg-slate-800/50">
                <MathTex
                  math="x\,dx + y\,dy = 0 \quad \Longleftrightarrow \quad y' = -\frac{x}{y} \quad \Longrightarrow \quad \frac{dy}{dx} = -\frac{x}{y}"
                  block
                  className="text-lg sm:text-xl"
                />
              </div>
            )}

            {stepIdx === 1 && (
              <div className="grid items-center gap-3 md:grid-cols-3">
                <div className="rounded-xl border-2 border-sky-500 bg-sky-50 p-5 text-center shadow-xs dark:border-sky-700 dark:bg-sky-950/50">
                  <p className="mb-1 text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
                    Chapga ko&apos;chdi (y va dy)
                  </p>
                  <MathTex math="y\,dy" block className="text-2xl text-sky-900 dark:text-sky-100" />
                </div>
                <div className="text-center text-3xl font-black text-slate-700 dark:text-slate-200">
                  =
                </div>
                <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50 p-5 text-center shadow-xs dark:border-emerald-700 dark:bg-emerald-950/50">
                  <p className="mb-1 text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    O&apos;ngga ko&apos;chdi (x va dx)
                  </p>
                  <MathTex
                    math="-x\,dx"
                    block
                    className="text-2xl text-emerald-900 dark:text-emerald-100"
                  />
                </div>
              </div>
            )}

            {stepIdx === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-800 dark:bg-indigo-950/40">
                  <MathTex
                    math="\int y\,dy = -\int x\,dx \quad \Longrightarrow \quad \frac{y^2}{2} = -\frac{x^2}{2} + \tilde{C}"
                    block
                    className="text-lg sm:text-xl"
                  />
                </div>
                <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
                  <p className="mb-1 text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                    Ikkala tomonni 2 ga ko&apos;paytiramiz (2C̃ = C):
                  </p>
                  <MathTex
                    math="x^2 + y^2 = C \quad (C > 0)"
                    block
                    className="text-xl font-extrabold text-emerald-900 dark:text-emerald-100"
                  />
                </div>
              </div>
            )}

            {stepIdx === 3 && (
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="space-y-4 lg:col-span-2">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-extrabold">O&apos;zgarmas C:</span>
                      <span className="rounded-lg bg-indigo-600 px-3 py-1 text-sm font-extrabold text-white">
                        C = {circleC} (r = {fmtNum(Math.sqrt(circleC))})
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="12"
                      step="1"
                      value={circleC}
                      onChange={(e) => setCircleC(Number(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                    <MathTex
                      math={`x^2 + y^2 = ${circleC}`}
                      block
                      className="mt-3 text-lg font-extrabold text-indigo-800 dark:text-indigo-200"
                    />
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Kulrang chiziqlar — umumiy oila (r = 1, 2, 3), ko&apos;k aylana esa siz tanlagan{' '}
                    <MathTex math={`C = ${circleC}`} /> uchun aylana!
                  </p>
                </div>
                <div className="lg:col-span-3">
                  <OdeGraph
                    xMin={-4}
                    xMax={4}
                    yMin={-4}
                    yMax={4}
                    slopeFn={(x, y) => (Math.abs(y) < 0.15 ? NaN : -x / y)}
                    curves={[...circleFamily, ...activeCircle]}
                    caption={`Konsentrik aylanalar oilasi: x² + y² = ${circleC}`}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {mode === 'homogeneous' && (
          <>
            {stepIdx === 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center dark:border-slate-800 dark:bg-slate-800/50">
                <MathTex
                  math="y' = \frac{x + y}{x} = \frac{x}{x} + \frac{y}{x} = 1 + \frac{y}{x}"
                  block
                  className="text-lg sm:text-xl"
                />
              </div>
            )}

            {stepIdx === 1 && (
              <div className="space-y-4">
                <div className="grid items-center gap-3 md:grid-cols-3">
                  <div className="rounded-xl border-2 border-sky-500 bg-sky-50 p-4 text-center dark:border-sky-700 dark:bg-sky-950/50">
                    <p className="mb-1 text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
                      y&apos; o&apos;rniga qo&apos;yamiz
                    </p>
                    <MathTex math="u' \cdot x + u" block className="text-xl" />
                  </div>
                  <div className="text-center text-3xl font-black text-slate-700 dark:text-slate-200">
                    =
                  </div>
                  <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50 p-4 text-center dark:border-emerald-700 dark:bg-emerald-950/50">
                    <p className="mb-1 text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                      1 + (y/x) o&apos;rniga
                    </p>
                    <MathTex math="1 + u" block className="text-xl" />
                  </div>
                </div>
              </div>
            )}

            {stepIdx === 2 && (
              <div className="space-y-3 rounded-xl border-2 border-amber-200 bg-amber-50/70 p-5 text-center dark:border-amber-800 dark:bg-amber-950/40">
                <MathTex
                  math="u' \cdot x + \cancel{u} = 1 + \cancel{u} \implies x\,\frac{du}{dx} = 1"
                  block
                  className="text-lg sm:text-xl"
                />
                <MathTex
                  math="du = \frac{dx}{x}"
                  block
                  className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300"
                />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Mana! O&apos;zgaruvchilar (<MathTex math="u" /> va <MathTex math="x" />) to&apos;liq
                  ajraldi!
                </p>
              </div>
            )}

            {stepIdx === 3 && (
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="space-y-3 lg:col-span-2">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                    <MathTex
                      math="\int du = \int \frac{dx}{x} \implies u = \ln|x| + C"
                      block
                      className="text-base"
                    />
                    <div className="mt-3 rounded-lg bg-white p-3 text-center dark:bg-slate-900">
                      <p className="text-xs font-bold uppercase text-slate-500">
                        u = y/x ni qaytaramiz:
                      </p>
                      <MathTex
                        math="\frac{y}{x} = \ln|x| + C \implies y = x(\ln|x| + C)"
                        block
                        className="mt-1 text-base font-extrabold text-emerald-700 dark:text-emerald-300"
                      />
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-3">
                  <OdeGraph
                    xMin={0.1}
                    xMax={4}
                    yMin={-2}
                    yMax={5}
                    slopeFn={(x, y) => (x + y) / x}
                    curves={[
                      {
                        color: '#4f46e5',
                        points: solveODE_RK4((x, y) => (x + y) / x, 1, 1, 4, 0.05),
                      },
                      {
                        color: '#10b981',
                        points: solveODE_RK4((x, y) => (x + y) / x, 1, 0, 4, 0.05),
                      },
                    ]}
                    points={[
                      { x: 1, y: 1, color: '#ef4444', label: 'y(1)=1 (C=1)' },
                      { x: 1, y: 0, color: '#10b981', label: 'y(1)=0 (C=0)' },
                    ]}
                    caption="y = x·(ln|x| + C) integral egri chiziqlari (x > 0)"
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3-TAB: Mini-test (5 ta amaliy savol)                                      */
/* -------------------------------------------------------------------------- */

const QUIZ_QUESTIONS = [
  {
    question: "O'zgaruvchilari ajraladigan tenglamani yechishda birinchi qadam nima?",
    options: [
      "Tenglamani 0 ga tenglab diskriminant topish",
      "$y'$ ni $\\frac{dy}{dx}$ deb yozib, $x$ va $y$ larni ikki tomonga ajratish",
      "Har doim $y = u \\cdot x$ almashtirish qo'yish",
      "Hosilani ikki marta oshirish",
    ],
    correctIndex: 1,
    explanation:
      "Birinchi navbatda $y'$ ni $\\frac{dy}{dx}$ ko'rinishiga o'tkazib, barcha $y$ va $dy$ larni bir tomonga, $x$ va $dx$ larni ikkinchi tomonga ajratamiz.",
  },
  {
    question:
      '$x\\,dx + y\\,dy = 0$ tenglamaning umumiy yechimi geometrik jihatdan nimani ifodalaydi?',
    options: [
      'Parallel to‘g‘ri chiziqlarni ($y = x + C$)',
      'Markazi koordinata boshida bo‘lgan aylanalar oilasini ($x^2 + y^2 = C$)',
      'Faqat bitta nuqtani $(0, 0)$',
      'Sinusoidal to‘lqinlarni',
    ],
    correctIndex: 1,
    explanation:
      '$y\\,dy = -x\\,dx$ integrallanganda $\\frac{y^2}{2} = -\\frac{x^2}{2} + \\tilde{C}$, ya’ni $x^2 + y^2 = C$ konsentrik aylanalar oilasi chiqadi.',
  },
  {
    question: 'Bir jinsli differensial tenglamani yechishda qaysi almashtirish ishlatiladi?',
    options: ['$y = u + x$', '$y = u \\cdot x$', '$y = x^2$', '$x = u + 1$'],
    correctIndex: 1,
    explanation:
      'Bir jinsli tenglamada $y = u \\cdot x$ (ya’ni $u = \\frac{y}{x}$) oltin kalit almashtirishi qo‘llaniladi.',
  },
  {
    question: "Agar $y = u \\cdot x$ bo'lsa, uning $x$ bo'yicha hosilasi $y'$ nimaga teng?",
    options: ["$y' = u'$", "$y' = u' \\cdot x + u$", "$y' = u \\cdot x$", "$y' = u' \\cdot x - u$"],
    correctIndex: 1,
    explanation:
      "Ko'paytmaning hosilasi qoidasiga ko'ra: $(u \\cdot x)' = u' \\cdot x + u \\cdot 1 = u'\\cdot x + u$.",
  },
  {
    question:
      'Bir jinsli tenglamani yechib $u$ ni topgandan keyin oxirgi qadamda nima qilish shart?',
    options: [
      '$u$ ni nolga tenglashtirish',
      '$u$ o‘rniga $\\frac{y}{x}$ ni qaytarib qo‘yish',
      '$x$ ni o‘chirib tashlash',
      'Yana bir marta hosila olish',
    ],
    correctIndex: 1,
    explanation:
      '$u$ yordamchi o‘zgaruvchi bo‘lgani uchun oxirida albatta $u = \\frac{y}{x}$ ga qaytib, javobni $x$ va $y$ orqali yozish shart.',
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (2 rejimli kalkulyator)                                   */
/* -------------------------------------------------------------------------- */

const RANDOM_SEPARABLE = [
  { a: 1, b: 1, useCauchy: true, x0: 3, y0: 4 },
  { a: 2, b: 1, useCauchy: true, x0: 1, y0: 2 },
  { a: 1, b: -1, useCauchy: true, x0: 2, y0: 1 },
  { a: 3, b: 2, useCauchy: false, x0: 1, y0: 1 },
];

const RANDOM_HOMOGENEOUS = [
  { a: 1, b: 1, useCauchy: true, x0: 1, y0: 2 },
  { a: 2, b: 1, useCauchy: true, x0: 1, y0: 0 },
  { a: 3, b: 2, useCauchy: true, x0: 1, y0: 1 },
  { a: -2, b: 3, useCauchy: false, x0: 1, y0: 1 },
];

function AiTutor() {
  const [solverType, setSolverType] = useState('separable'); // 'separable' | 'homogeneous'
  const [aInput, setAInput] = useState('1');
  const [bInput, setBInput] = useState('1');
  const [useCauchy, setUseCauchy] = useState(true);
  const [x0Input, setX0Input] = useState('3');
  const [y0Input, setY0Input] = useState('4');

  const [solved, setSolved] = useState({
    type: 'separable',
    a: 1,
    b: 1,
    useCauchy: true,
    x0: 3,
    y0: 4,
  });

  const switchType = (nextType) => {
    setSolverType(nextType);
    if (nextType === 'separable') {
      const def = RANDOM_SEPARABLE[0];
      setAInput(String(def.a));
      setBInput(String(def.b));
      setUseCauchy(def.useCauchy);
      setX0Input(String(def.x0));
      setY0Input(String(def.y0));
      setSolved({ type: 'separable', ...def });
    } else {
      const def = RANDOM_HOMOGENEOUS[0];
      setAInput(String(def.a));
      setBInput(String(def.b));
      setUseCauchy(def.useCauchy);
      setX0Input(String(def.x0));
      setY0Input(String(def.y0));
      setSolved({ type: 'homogeneous', ...def });
    }
  };

  const handleSolve = (e) => {
    e?.preventDefault();
    const a = Number(aInput) || 0;
    const b = Number(bInput) || 0;
    const x0 = Number(x0Input) || 0;
    const y0 = Number(y0Input) || 0;
    setSolved({ type: solverType, a, b, useCauchy, x0, y0 });
  };

  const handleRandom = () => {
    const pool = solverType === 'separable' ? RANDOM_SEPARABLE : RANDOM_HOMOGENEOUS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setAInput(String(pick.a));
    setBInput(String(pick.b));
    setUseCauchy(pick.useCauchy);
    setX0Input(String(pick.x0));
    setY0Input(String(pick.y0));
    setSolved({ type: solverType, ...pick });
  };

  const handleClear = () => {
    setAInput('0');
    setBInput('1');
    setUseCauchy(false);
    setX0Input('1');
    setY0Input('1');
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { type, a, b, useCauchy: cauchy, x0, y0 } = solved;

    if (type === 'separable') {
      if (Math.abs(b) < 1e-9 && Math.abs(a) < 1e-9) {
        return { error: 'Ikkala koeffitsiyent (a va b) bir vaqtda 0 bo‘lishi mumkin emas.' };
      }
      if (Math.abs(b) < 1e-9) {
        return { error: 'b = 0 bo‘lganda dy qatnashmaydi (differensial tenglama bo‘lmaydi). Iltimos, b ≠ 0 kiriting.' };
      }

      const eqLeft = `${fmtSignedTerm(a, 'x\\,dx', true)}${fmtSignedTerm(b, 'y\\,dy', Math.abs(a) < 1e-9)}`;
      const rhsFrac = toLatexFrac(-a / b);
      const sepLeft = `${fmtSignedTerm(b, 'y\\,dy', true)}`;
      const sepRight = `${fmtSignedTerm(-a, 'x\\,dx', true) || '0'}`;

      const halfB = b / 2;
      const halfNegA = -a / 2;

      const genLatex = `${fmtSignedTerm(a, 'x^2', true)}${fmtSignedTerm(b, 'y^2', Math.abs(a) < 1e-9)} = C`;
      const cExact = a * x0 * x0 + b * y0 * y0;
      const particularLatex = `${fmtSignedTerm(a, 'x^2', true)}${fmtSignedTerm(b, 'y^2', Math.abs(a) < 1e-9)} = ${toLatexFrac(cExact)}`;

      const typeLabel =
        a === 0
          ? 'gorizontal chiziqlar'
          : a * b > 0
            ? Math.abs(a - b) < 1e-9
              ? 'konsentrik aylanalar oilasi'
              : 'ellipslar oilasi'
            : 'giperbolalar oilasi';

      const graphC = cauchy ? cExact : a * b < 0 ? 4 : a > 0 ? 9 : -9;
      const maxExtent = Math.max(4.5, cauchy ? Math.max(Math.abs(x0), Math.abs(y0)) + 2 : 4.5);

      const curves = buildConicCurves(a, b, graphC, maxExtent, maxExtent);
      const points = cauchy
        ? [{ x: x0, y: y0, color: '#ef4444', label: `(${fmtNum(x0)}, ${fmtNum(y0)})` }]
        : [];

      const steps = [
        {
          title: "1-qadam: y' ni dy/dx ko'rinishida yozamiz",
          tex: `${eqLeft} = 0 \\implies y' = \\frac{dy}{dx} = ${Math.abs(a) < 1e-9 ? '0' : `${rhsFrac}\\frac{x}{y}`}`,
          explanation:
            "Tenglamadagi $x$ va $y$ ko'paytma/yig'indi holida alohida-alohida differensial yonida turibdi — ikki xonaga ajratish juda oson!",
        },
        {
          title: "2-qadam: y va dy larni chapga, x va dx larni o'ngga ajratamiz",
          tex: `${sepLeft} = ${sepRight}`,
          explanation:
            'Chap tomonda faqat $y$ va $dy$, o‘ng tomonda esa faqat $x$ va $dx$ qoldi.',
        },
        {
          title: '3-qadam: Ikkala tomonni integrallaymiz',
          texLines: [
            `\\int ${sepLeft} = \\int ${sepRight} \\implies ${toLatexFrac(halfB)}y^2 = ${Math.abs(a) < 1e-9 ? '' : `${toLatexFrac(halfNegA)}x^2 + `}\\tilde{C}`,
            `${genLatex} \\quad (\\text{Geometrik ma'nosi: ${typeLabel}})`,
          ],
          explanation:
            "Kasrdan qutulish uchun ikkala tomonni $2$ ga ko'paytirdik ($2\\tilde{C} = C$).",
        },
        ...(cauchy
          ? [
              {
                title: `4-qadam: Koshi sharti $y(${fmtNum(x0)}) = ${fmtNum(y0)}$ dan $C$ ni topamiz`,
                texLines: [
                  `C = ${fmtNum(a)}\\cdot(${fmtNum(x0)})^2 + ${fmtNum(b)}\\cdot(${fmtNum(y0)})^2 = ${toLatexFrac(cExact)}`,
                  `\\text{Xususiy yechim: } ${particularLatex}`,
                ],
                explanation: `Nuqta koordinatalarini qo'yib, aniq $C = ${toLatexFrac(cExact)}$ ni topdik!`,
              },
            ]
          : []),
        {
          isCheck: true,
          title: 'Tekshiruv: Umumiy yechimdan differensial olamiz',
          tex: `d(${fmtSignedTerm(a, 'x^2', true)}${fmtSignedTerm(b, 'y^2', Math.abs(a) < 1e-9)}) = d(C) \\implies 2(${eqLeft}) = 0 \\implies ${eqLeft} = 0`,
          explanation:
            "Olingan natijani differensiallaganimizda dastlabki tenglama aynan o'zi chiqdi!",
        },
      ];

      return {
        steps,
        slopeFn: (x, y) => (Math.abs(y) < 0.15 ? NaN : (-a * x) / (b * y)),
        curves,
        points,
        xMin: -maxExtent,
        xMax: maxExtent,
        yMin: -maxExtent,
        yMax: maxExtent,
        caption: cauchy
          ? `Xususiy yechim (${typeLabel}): C = ${toLatexFrac(cExact)}`
          : `Umumiy yechim namunasi (${typeLabel})`,
        projectorNote: cauchy
          ? `«Qaranglar, y larni chapga, x larni o'ngga o'tkazib integralladik — ${typeLabel} chiqdi. Keyin (${fmtNum(x0)}, ${fmtNum(y0)}) nuqtani qo'yib, aniq C = ${fmtNum(cExact)} ni topdik!»`
          : `«O'zgaruvchilarni ikki xonaga ajratib integralladik va ${typeLabel} ko'rinishidagi umumiy yechimni oldik!»`,
      };
    }

    // 2-rejim: Bir jinsli y' = (a*x + b*y) / x
    const numLatex = `${fmtSignedTerm(a, 'x', true)}${fmtSignedTerm(b, 'y', Math.abs(a) < 1e-9)}` || '0';
    const ratioLatex =
      `${Math.abs(a) < 1e-9 ? '' : toLatexFrac(a)}${fmtSignedTerm(b, '\\frac{y}{x}', Math.abs(a) < 1e-9)}` ||
      '0';
    const subRight =
      `${Math.abs(a) < 1e-9 ? '' : toLatexFrac(a)}${fmtSignedTerm(b, 'u', Math.abs(a) < 1e-9)}` ||
      '0';

    const safeX0 = Math.abs(x0) < 0.1 ? 1 : x0;
    const isB1 = Math.abs(b - 1) < 1e-9;

    let genSolutionTex = '';
    let step3Tex = '';
    let step4Tex = '';
    let cauchyTex = '';
    let cFound = 1;

    if (isB1) {
      step3Tex = `u'x + \\cancel{u} = ${Math.abs(a) < 1e-9 ? '\\cancel{u}' : `${toLatexFrac(a)} + \\cancel{u}`} \\implies x\\frac{du}{dx} = ${toLatexFrac(a)}`;
      const uSol =
        Math.abs(a) < 1e-9
          ? 'C'
          : `${Math.abs(a - 1) < 1e-9 ? '' : Math.abs(a + 1) < 1e-9 ? '-' : toLatexFrac(a)}\\ln|x| + C`;
      genSolutionTex =
        Math.abs(a) < 1e-9
          ? 'y = C x'
          : `y = x\\left(${Math.abs(a - 1) < 1e-9 ? '' : Math.abs(a + 1) < 1e-9 ? '-' : toLatexFrac(a)}\\ln|x| + C\\right)`;
      step4Tex = `${Math.abs(a) < 1e-9 ? 'du = 0' : `du = ${toLatexFrac(a)}\\frac{dx}{x}`} \\implies u = ${uSol} \\implies ${genSolutionTex}`;

      if (cauchy) {
        cFound = y0 / safeX0 - a * Math.log(Math.abs(safeX0));
        const cStr = toLatexFrac(cFound);
        cauchyTex = `C = \\frac{${fmtNum(y0)}}{${fmtNum(safeX0)}} ${a === 0 ? '' : `- ${toLatexFrac(a)}\\ln|${fmtNum(safeX0)}|`} \\approx ${fmtNum(cFound)}`;
        if (Math.abs(a) < 1e-9) {
          cauchyTex += ` \\implies y = ${cStr}x`;
        }
      }
    } else {
      const bm1 = b - 1;
      const rhsReduced = `${fmtSignedTerm(bm1, 'u', true)}${a === 0 ? '' : ` ${a > 0 ? '+' : '-'} ${toLatexFrac(Math.abs(a))}`}`;
      step3Tex = `u'x + u = ${subRight} \\implies x\\frac{du}{dx} = ${rhsReduced}`;
      const shiftCoef = -a / bm1;
      const shiftStr =
        Math.abs(shiftCoef) < 1e-9
          ? ''
          : `${shiftCoef > 0 ? ' + ' : ' - '}${Math.abs(Math.abs(shiftCoef) - 1) < 1e-9 ? '' : toLatexFrac(Math.abs(shiftCoef))}x`;
      const xPow = Math.abs(b) < 1e-9 ? '' : Math.abs(b - 1) < 1e-9 ? 'x' : `x^{${fmtNum(b)}}`;
      genSolutionTex =
        Math.abs(b) < 1e-9
          ? `y = C${shiftStr}`
          : `y = C${xPow}${shiftStr}`;
      step4Tex = `\\frac{du}{${rhsReduced}} = \\frac{dx}{x} \\implies ${genSolutionTex}`;

      if (cauchy) {
        const x0PowB = Math.pow(safeX0, b);
        if (Number.isFinite(x0PowB) && Math.abs(x0PowB) > 1e-8) {
          cFound = (y0 - shiftCoef * safeX0) / x0PowB;
          const cStr = toLatexFrac(cFound);
          cauchyTex = `y(${fmtNum(safeX0)}) = ${fmtNum(y0)} \\implies C = ${cStr} \\implies y = ${cStr}${xPow}${shiftStr}`;
        }
      }
    }

    const slopeFn = (x, y) => (Math.abs(x) < 0.08 ? NaN : (a * x + b * y) / x);
    const xStart = safeX0 > 0 ? 0.15 : -3.5;
    const xEnd = safeX0 > 0 ? 3.5 : -0.15;
    const ptsRight = solveODE_RK4(slopeFn, safeX0, cauchy ? y0 : 1, xEnd, 0.04);
    const ptsLeft = solveODE_RK4(slopeFn, safeX0, cauchy ? y0 : 1, xStart, 0.04).reverse();
    const mainCurve = [...ptsLeft.slice(0, -1), ...ptsRight].filter(
      (p) => Number.isFinite(p.y) && Math.abs(p.y) <= 12,
    );

    const steps = [
      {
        title: "1-qadam: Tenglamani y/x nisbatiga keltiramiz (Bir jinsli tekshiruv)",
        tex: `y' = \\frac{${numLatex}}{x} = ${ratioLatex}`,
        explanation:
          "Har bir had faqat $\\frac{y}{x}$ nisbati orqali ifodalandi — demak bu 100% bir jinsli tenglama.",
      },
      {
        title: "2-qadam: Oltin kalit — $y = u\\cdot x$ va $y' = u'\\cdot x + u$ qo'yamiz",
        tex: `u'x + u = ${subRight}`,
        explanation: "Endi $y$ o'rniga yangi $u$ o'zgaruvchi bilan ishlaymiz.",
      },
      {
        title: "3-qadam: O'xshash hadlarni ixchamlab o'zgaruvchilarni ajratamiz",
        tex: step3Tex,
        explanation: "$u$ lar bir tomonga yig'ildi va $x$ hamda $u$ o'zgaruvchilari ajraldi.",
      },
      {
        title: '4-qadam: Integrallab, $u = \\frac{y}{x}$ ni qaytaramiz',
        tex: step4Tex,
        explanation:
          "Natijadan $u$ ni topgandan keyin oxirida $u = \\frac{y}{x}$ ga qaytib, $y(x)$ ni ajratdik.",
      },
      ...(cauchy && cauchyTex
        ? [
            {
              isCheck: true,
              title: `5-qadam: Koshi sharti $y(${fmtNum(safeX0)}) = ${fmtNum(y0)}$ bo'yicha xususiy yechim`,
              tex: cauchyTex,
              explanation: 'Berilgan nuqtadan o‘tuvchi yagona egri chiziq topildi.',
            },
          ]
        : []),
    ];

    return {
      steps,
      slopeFn,
      curves: [{ color: '#10b981', strokeWidth: 3.4, points: mainCurve }],
      points: cauchy
        ? [{ x: safeX0, y: y0, color: '#ef4444', label: `(${fmtNum(safeX0)}, ${fmtNum(y0)})` }]
        : [],
      xMin: safeX0 > 0 ? 0 : -4,
      xMax: safeX0 > 0 ? 4 : 0,
      yMin: -5,
      yMax: 5,
      caption: cauchy
        ? `y(${fmtNum(safeX0)}) = ${fmtNum(y0)} nuqtadan o'tuvchi xususiy yechim`
        : 'Bir jinsli tenglamaning namunaviy integral egri chizig‘i',
      projectorNote:
        `«Bolalar, bu yerda y/x nisbati turibdi — darrov y = u·x qo'yamiz! Shunda u lar soddalashib, tenglama oddiy ajraladigan tenglamaga aylanadi. Oxirida u o'rniga y/x ni qaytarishni unutmang!»`,
    };
  }, [solved]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            AI Ustoz — 2 Turlik DT Yechuvchisi
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Shablonlardan birini tanlang, koeffitsiyentlarni kiriting va har bir qadamni ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchType('separable')}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              solverType === 'separable'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            1. O&apos;zgaruvchilari ajraladigan
          </button>
          <button
            type="button"
            onClick={() => switchType('homogeneous')}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              solverType === 'homogeneous'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="2. Bir jinsli ($y = u \cdot x$)" />
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        {solverType === 'separable' ? (
          <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">a =</span>
              <input
                type="number"
                step="1"
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="\cdot\; x\,dx +" />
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
              <MathTex math="\cdot\; y\,dy = 0" />
            </label>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
            <MathTex math="y' = \frac{\text{surat}}{x} \quad \text{bu yerda surat:}" />
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">a =</span>
              <input
                type="number"
                step="1"
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="\cdot\; x +" />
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
              <MathTex math="\cdot\; y" />
            </label>
          </div>
        )}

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

      {analysis?.error ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-bold text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {analysis.error}
        </div>
      ) : analysis ? (
        <div className="space-y-6">
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <TeachingSteps steps={analysis.steps} />
            </div>
            <div className="lg:col-span-2">
              <OdeGraph
                xMin={analysis.xMin}
                xMax={analysis.xMax}
                yMin={analysis.yMin}
                yMax={analysis.yMax}
                slopeFn={analysis.slopeFn}
                curves={analysis.curves}
                points={analysis.points}
                caption={analysis.caption}
              />
            </div>
          </div>

          <TipBox title="Proyektorda nima deyish kerak?">
            <RichMath text={analysis.projectorNote} />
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
            q: "Nima uchun y' ni dy/dx deb yozish shart?",
            a: "Chunki faqat $\\frac{dy}{dx}$ ko'rinishida yozilgandagina $dy$ ni chapda qoldirib, $dx$ ni o'ng tomonga ko'paytirib o'tkazish va har ikki tomonni integrallash mumkin.",
          },
          {
            q: "Bir jinsli tenglamada y = u·x dan keyin u qisqarmasa nima bo'ladi?",
            a: "Agar $u$ qisqarmasa ham xavotir olmang: barcha $u$ larni $\\frac{du}{...}$ ko'rinishida chapga, $x$ larni $\\frac{dx}{x}$ ko'rinishida o'ngga ajratish doim mumkin!",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic10({ onSelectTopic }) {
  const topic = getTopicById(10);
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
