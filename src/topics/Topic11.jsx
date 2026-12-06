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
/*  Yordamchi formatlash funksiyalari                                         */
/* -------------------------------------------------------------------------- */

function powTex(varName, exp) {
  if (Math.abs(exp) < 1e-9) return '';
  if (Math.abs(exp - 1) < 1e-9) return varName;
  return `${varName}^{${fmtNum(exp)}}`;
}

function coefVarTex(coef, expr, isFirst = true) {
  if (Math.abs(coef) < 1e-9) return '';
  const absVal = Math.abs(coef);
  const coefStr = Math.abs(absVal - 1) < 1e-9 && expr ? '' : toLatexFrac(absVal);
  if (isFirst) {
    return `${coef < 0 ? '-' : ''}${coefStr}${expr}`;
  }
  return `${coef < 0 ? ' - ' : ' + '}${coefStr}${expr}`;
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Sodda tushuntirish                                                 */
/* -------------------------------------------------------------------------- */

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Birinchi tartibli chiziqli tenglama qanday ko&apos;rinishda bo&apos;ladi?</SectionTitle>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
        Agar tenglamada <MathTex math="y" /> va <MathTex math="y'" /> faqat{' '}
        <strong>1-darajada</strong> tursa (ya&apos;ni <MathTex math="y^2" />,{' '}
        <MathTex math="\sin(y)" />, <MathTex math="y\cdot y'" /> kabi narsalar bo&apos;lmasa), bunday
        tenglama <strong>1-tartibli chiziqli differensial tenglama</strong> deyiladi.
      </p>

      <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 text-center dark:border-indigo-800/70 dark:bg-indigo-950/40">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          Standart ko&apos;rinish
        </p>
        <MathTex math="y' + P(x)\cdot y = Q(x)" block className="text-xl sm:text-2xl" />
        <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
          Bu yerda <MathTex math="P(x)" /> va <MathTex math="Q(x)" /> — faqat <MathTex math="x" />{' '}
          ga bog&apos;liq ma&apos;lum funksiyalar (yoki oddiy sonlar).
        </p>
      </div>

      <SectionTitle>Yechishning 2 ta eng qulay usuli</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-800/70 dark:bg-indigo-950/30">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            1) Bernulli usuli (eng oson va mashhur!)
          </p>
          <MathTex math="y = u \cdot v, \qquad y' = u'\cdot v + u\cdot v'" block className="my-2 text-base sm:text-lg" />
          <ul className="mt-3 space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <li>
              1. <MathTex math="y = u\cdot v" /> qo&apos;yiladi va <MathTex math="u" /> qavsdan
              chiqariladi: <MathTex math="u'v + u(v' + P(x)v) = Q(x)" />.
            </li>
            <li>
              2. Qavs ichidagi <MathTex math="v' + P(x)v = 0" /> qismidan <MathTex math="v" />{' '}
              topiladi (bu oddiy o&apos;zgaruvchilari ajraladigan tenglama!).
            </li>
            <li>
              3. Qolgan <MathTex math="u'\cdot v = Q(x)" /> qismidan <MathTex math="u" /> topiladi.
            </li>
            <li>
              4. Yakuniy javob: <strong><MathTex math="y = u \cdot v" /></strong>.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-800/70 dark:bg-emerald-950/30">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            2) O&apos;zgarmasni variatsiyalash (Lagranj) usuli
          </p>
          <MathTex math="y' + P(x)y = 0 \implies y = C(x)\cdot e^{-\int P(x)\,dx}" block className="my-2 text-base sm:text-lg" />
          <ul className="mt-3 space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <li>
              1. Avval o&apos;ng tomonni <MathTex math="0" /> deb (<MathTex math="y' + P(x)y = 0" />
              ) yechib, <MathTex math="C" /> li yechim topiladi.
            </li>
            <li>
              2. Keyin <MathTex math="C" /> ni oddiy son emas, <MathTex math="C(x)" /> funksiya deb
              olib tenglamaga qayta qo&apos;yiladi.
            </li>
            <li>
              3. Soddalashgandan keyin <MathTex math="C'(x)" /> ni integrallab{' '}
              <MathTex math="C(x)" /> topiladi.
            </li>
          </ul>
        </div>
      </div>

      <SectionTitle>Bernulli tenglamasi nima?</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="Bernulli tenglamasi shakli"
          tex="y' + P(x)\cdot y = Q(x)\cdot y^n"
          note="Oddiy chiziqli tenglamadan faqat o'ng tomonda $y^n$ ($n \neq 0, 1$) turishi bilan farq qiladi."
          accent="amber"
        />
        <FormulaCard
          title="Oltin kalit (Chiziqliga aylantirish)"
          tex="\text{1) } y^n \text{ ga bo'ling} \quad\longrightarrow\quad \text{2) } z = y^{1-n}"
          note="Butun tenglamani $y^n$ ga bo'lib, $z = y^{1-n}$ deb belgilasangiz — tenglama darrov oddiy chiziqli tenglamaga aylanadi!"
          accent="emerald"
        />
      </div>

      <TipBox title="Nima uchun v ni topishda +C yozmaymiz?">
        <RichMath text="Bernulli usulida $v' + P(x)v = 0$ ni nolga aylantiradigan bitta qulay $v(x)$ funksiyani topish yetarli. Chunki umumiy $C$ soni keyingi qadamda $u(x)$ ni integrallaganda baribir qo'shiladi!" />
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Vizual qadamlar (2 rejim)                                          */
/* -------------------------------------------------------------------------- */

const UV_STEPS = [
  {
    title: "1-qadam: y = u·v va y' = u'v + uv' qo'yib, u ni qavsdan chiqaramiz",
    desc: "y' + (1/x)·y = 2x tenglamasiga almashtirishni qo'yamiz va o'xshash hadlarni guruhlaymiz:",
  },
  {
    title: "2-qadam: Yashil blok (v' + v/x = 0) dan v ni topamiz",
    desc: "Qavs ichini nolga tenglab, o'zgaruvchilarni ajratamiz — shunda yashil qism butunlay yo'qoladi!",
  },
  {
    title: "3-qadam: Ko'k blok u'·(1/x) = 2x dan u ni topamiz",
    desc: "Topilgan v = 1/x ni qo'yib, u' ni ajratamiz va integrallab u(x) ni olamiz:",
  },
  {
    title: '4-qadam: u va v ni ko‘paytirib yakuniy y = u·v javobni olamiz',
    desc: 'Endi u va v larni ko‘paytirsak, chiziqli tenglamaning umumiy yechimi va integral grafigi tayyor:',
  },
];

const BERNOULLI_CONV_STEPS = [
  {
    title: '1-qadam: Butun tenglamani o‘ng tomondagi y² ga bo‘lamiz',
    desc: "Bernulli tenglamasi y' + y/x = y² berilgan (bu yerda n = 2). Har bir hadni y² ga bo'lamiz:",
  },
  {
    title: "2-qadam: Oltin kalit — z = y¹⁻² = y⁻¹ (1/y) almashtirish kiritamiz",
    desc: "z = 1/y dan x bo'yicha hosila olsak, z' = -y'/y² chiqadi:",
  },
  {
    title: '3-qadam: Tenglama oddiy chiziqli shaklga keldi!',
    desc: "Topilgan z va z' ni qo'ysak, endi bu yerda darajalar yo'q — oddiy chiziqli tenglama!",
  },
];

function VisualSteps() {
  const [mode, setMode] = useState('uv'); // 'uv' | 'bernoulli'
  const [stepIdx, setStepIdx] = useState(0);

  const steps = mode === 'uv' ? UV_STEPS : BERNOULLI_CONV_STEPS;
  const current = steps[stepIdx] || steps[0];

  const handleMode = (nextMode) => {
    setMode(nextMode);
    setStepIdx(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Qadamma-qadam vizual namoyish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang va <strong>&laquo;Keyingi qadam&raquo;</strong> tugmasi bilan har bir
            o&apos;zgarishni kuzating.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleMode('uv')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'uv'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="1. Bernulli usuli ($y = u \cdot v$)" />
          </button>
          <button
            type="button"
            onClick={() => handleMode('bernoulli')}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              mode === 'bernoulli'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            2. Bernulli tenglamasini chiziqliga aylantirish
          </button>
        </div>
      </div>

      {/* Qadam tugmalari */}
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
            {current.title}
          </h4>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{current.desc}</p>
        </div>

        {mode === 'uv' && (
          <>
            {stepIdx === 0 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-800/50">
                  <MathTex
                    math="(u'v + uv') + \frac{1}{x}(uv) = 2x"
                    block
                    className="text-lg sm:text-xl"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border-2 border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-800 dark:bg-indigo-950/30">
                  <span className="rounded-xl border-2 border-sky-500 bg-sky-100 px-4 py-2 dark:border-sky-700 dark:bg-sky-900/50">
                    <MathTex math="u'v" className="text-xl font-extrabold" />
                  </span>
                  <span className="text-xl font-black">+</span>
                  <span className="rounded-xl border-2 border-emerald-500 bg-emerald-100 px-4 py-2 dark:border-emerald-700 dark:bg-emerald-900/50">
                    <MathTex math="u\left(v' + \frac{v}{x}\right)" className="text-xl font-extrabold" />
                  </span>
                  <span className="text-xl font-black">=</span>
                  <span className="rounded-xl border border-slate-300 bg-white px-4 py-2 dark:border-slate-700 dark:bg-slate-900">
                    <MathTex math="2x" className="text-xl font-extrabold" />
                  </span>
                </div>
              </div>
            )}

            {stepIdx === 1 && (
              <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/80 p-5 dark:border-emerald-700 dark:bg-emerald-950/40">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Yashil blok — v ni topish:
                </p>
                <MathTex
                  math="v' + \frac{v}{x} = 0 \implies \frac{dv}{dx} = -\frac{v}{x} \implies \frac{dv}{v} = -\frac{dx}{x}"
                  block
                  className="text-lg"
                />
                <MathTex
                  math="\ln|v| = -\ln|x| \implies v(x) = \frac{1}{x}"
                  block
                  className="mt-2 text-xl font-extrabold text-emerald-800 dark:text-emerald-200"
                />
              </div>
            )}

            {stepIdx === 2 && (
              <div className="rounded-2xl border-2 border-sky-500 bg-sky-50/80 p-5 dark:border-sky-700 dark:bg-sky-950/40">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                  Ko&apos;k blok — u ni topish:
                </p>
                <MathTex
                  math="u' \cdot \left(\frac{1}{x}\right) = 2x \implies u' = 2x^2"
                  block
                  className="text-lg"
                />
                <MathTex
                  math="u = \int 2x^2\,dx = \frac{2}{3}x^3 + C"
                  block
                  className="mt-2 text-xl font-extrabold text-sky-900 dark:text-sky-100"
                />
              </div>
            )}

            {stepIdx === 3 && (
              <div className="grid gap-5 lg:grid-cols-5">
                <div className="space-y-4 lg:col-span-2">
                  <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-5 dark:border-emerald-700 dark:bg-emerald-950/40">
                    <p className="mb-1 text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                      Yakuniy javob: y = u · v
                    </p>
                    <MathTex
                      math="y = \left(\frac{2}{3}x^3 + C\right) \cdot \frac{1}{x}"
                      block
                      className="my-2 text-base"
                    />
                    <div className="rounded-xl bg-white p-3 text-center dark:bg-slate-900">
                      <MathTex
                        math="y = \frac{2}{3}x^2 + \frac{C}{x}"
                        block
                        className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300"
                      />
                    </div>
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Grafikda <MathTex math="C = 0" /> (ko&apos;k) va <MathTex math="C = 1" />{' '}
                    (yashil) uchun egri chiziqlar ko&apos;rsatilgan.
                  </p>
                </div>
                <div className="lg:col-span-3">
                  <OdeGraph
                    xMin={0.2}
                    xMax={3.5}
                    yMin={-1}
                    yMax={6}
                    slopeFn={(x, y) => 2 * x - y / x}
                    curves={[
                      {
                        color: '#4f46e5',
                        points: solveODE_RK4((x, y) => 2 * x - y / x, 1, 2 / 3, 3.5, 0.04),
                      },
                      {
                        color: '#10b981',
                        points: solveODE_RK4((x, y) => 2 * x - y / x, 1, 5 / 3, 3.5, 0.04),
                      },
                    ]}
                    points={[
                      { x: 1, y: 2 / 3, color: '#4f46e5', label: 'C=0' },
                      { x: 1, y: 5 / 3, color: '#10b981', label: 'C=1' },
                    ]}
                    caption="y = (2/3)x² + C/x yechimlar oilasi (x > 0)"
                  />
                </div>
              </div>
            )}
          </>
        )}

        {mode === 'bernoulli' && (
          <>
            {stepIdx === 0 && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-center dark:border-slate-800 dark:bg-slate-800/50">
                <MathTex math="y' + \frac{y}{x} = y^2 \quad \Big|\; \div y^2" block className="text-lg" />
                <MathTex
                  math="\frac{y'}{y^2} + \frac{1}{x} \cdot \frac{1}{y} = 1"
                  block
                  className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300"
                />
              </div>
            )}

            {stepIdx === 1 && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-5 text-center dark:border-amber-700 dark:bg-amber-950/40">
                  <p className="mb-1 text-xs font-extrabold uppercase text-amber-700 dark:text-amber-300">
                    Yangi harf (z = y¹⁻ⁿ)
                  </p>
                  <MathTex math="z = y^{-1} = \frac{1}{y}" block className="text-2xl font-extrabold" />
                </div>
                <div className="rounded-xl border-2 border-sky-400 bg-sky-50 p-5 text-center dark:border-sky-700 dark:bg-sky-950/40">
                  <p className="mb-1 text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
                    Hosila olamiz:
                  </p>
                  <MathTex math="z' = -\frac{y'}{y^2} \implies \frac{y'}{y^2} = -z'" block className="text-xl font-extrabold" />
                </div>
              </div>
            )}

            {stepIdx === 2 && (
              <div className="space-y-3 rounded-2xl border-4 border-emerald-500 bg-emerald-50 p-6 text-center shadow-sm dark:border-emerald-600 dark:bg-emerald-950/40">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Tabriklaymiz — oddiy chiziqli tenglama tayyor!
                </p>
                <MathTex
                  math="-z' + \frac{z}{x} = 1 \quad \Longleftrightarrow \quad z' - \frac{1}{x}\cdot z = -1"
                  block
                  className="text-xl font-extrabold text-emerald-900 dark:text-emerald-100"
                />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Endi buni oddiy <MathTex math="z = u \cdot v" /> usulida yechib, oxirida{' '}
                  <MathTex math="y = \frac{1}{z}" /> ni qaytarish kifoya!
                </p>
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
    question: 'Birinchi tartibli chiziqli tenglamaning standart ko‘rinishi qaysi?',
    options: [
      "$y'' + P(x)y = Q(x)$",
      "$y' + P(x)\\cdot y = Q(x)$",
      "$y' + y^2 = Q(x)$",
      '$x\\,dx + y\\,dy = 0$',
    ],
    correctIndex: 1,
    explanation:
      "Standart 1-tartibli chiziqli tenglamada $y'$ va $y$ faqat 1-darajada qatnashadi: $y' + P(x)y = Q(x)$.",
  },
  {
    question: "Bernulli usulida ($y = u \\cdot v$) $y'$ ning o'rniga nima qo'yiladi?",
    options: ["$u' \\cdot v'$", "$u'v + uv'$", "$u' + v'$", "$u \\cdot v$"],
    correctIndex: 1,
    explanation:
      "Ko'paytma hosilasi qoidasiga ko'ra $(u\\cdot v)' = u'v + uv'$.",
  },
  {
    question:
      "O'zgarmasni variatsiyalash usulida birinchi qadamda o'ng tomondagi $Q(x)$ o'rniga nima qo'yiladi?",
    options: ['$1$', '$0$ (bir jinsli qism yechiladi)', '$x$', '$C$'],
    correctIndex: 1,
    explanation:
      "Avval $Q(x) = 0$ deb olib, $y' + P(x)y = 0$ bir jinsli tenglamadan $C$ li yechim topiladi, keyin $C$ funksiya $C(x)$ ga aylantiriladi.",
  },
  {
    question: "$y' + 2y = x \\cdot y^3$ tenglama qaysi turga kiradi?",
    options: [
      'Oddiy chiziqli tenglama',
      'Bernulli tenglamasi ($n = 3$)',
      '2-tartibli tenglama',
      'To‘la differensialli tenglama',
    ],
    correctIndex: 1,
    explanation:
      "O'ng tomonda $y^3$ turgani uchun bu $n = 3$ darajali Bernulli tenglamasidir.",
  },
  {
    question: '$n = 3$ bo‘lgan Bernulli tenglamasida qanday almashtirish kiritiladi?',
    options: ['$z = y^3$', '$z = y^{1-3} = y^{-2}$', '$z = y^2$', '$z = y \\cdot x$'],
    correctIndex: 1,
    explanation:
      "Oltin kalit formulasiga ko'ra $z = y^{1-n}$: bu yerda $n = 3$, demak $z = y^{1-3} = y^{-2} = \\frac{1}{y^2}$.",
  },
];

/* -------------------------------------------------------------------------- */
/*  4-TAB: AI Ustoz (2 shablonli Bernulli usuli kalkulyatori)                 */
/* -------------------------------------------------------------------------- */

const RANDOM_T1 = [
  { a: 1, b: 2, useCauchy: true, x0: 0, y0: 3 },
  { a: 2, b: 4, useCauchy: true, x0: 0, y0: 1 },
  { a: -1, b: 3, useCauchy: true, x0: 0, y0: 1 },
  { a: 3, b: -6, useCauchy: false, x0: 0, y0: 2 },
];

const RANDOM_T2 = [
  { a: 1, b: 2, m: 1, useCauchy: true, x0: 1, y0: 2 },
  { a: 2, b: 4, m: 1, useCauchy: true, x0: 1, y0: 3 },
  { a: -1, b: 3, m: 2, useCauchy: true, x0: 1, y0: 2 },
  { a: 1, b: 2, m: -2, useCauchy: false, x0: 1, y0: 1 },
];

function AiTutor() {
  const [template, setTemplate] = useState('const'); // 'const' | 'power'
  const [aInput, setAInput] = useState('1');
  const [bInput, setBInput] = useState('2');
  const [mInput, setMInput] = useState('1');
  const [useCauchy, setUseCauchy] = useState(true);
  const [x0Input, setX0Input] = useState('0');
  const [y0Input, setY0Input] = useState('3');

  const [solved, setSolved] = useState({
    template: 'const',
    a: 1,
    b: 2,
    m: 1,
    useCauchy: true,
    x0: 0,
    y0: 3,
  });

  const switchTemplate = (nextTpl) => {
    setTemplate(nextTpl);
    if (nextTpl === 'const') {
      const def = RANDOM_T1[0];
      setAInput(String(def.a));
      setBInput(String(def.b));
      setUseCauchy(def.useCauchy);
      setX0Input(String(def.x0));
      setY0Input(String(def.y0));
      setSolved({ template: 'const', m: 1, ...def });
    } else {
      const def = RANDOM_T2[0];
      setAInput(String(def.a));
      setBInput(String(def.b));
      setMInput(String(def.m));
      setUseCauchy(def.useCauchy);
      setX0Input(String(def.x0));
      setY0Input(String(def.y0));
      setSolved({ template: 'power', ...def });
    }
  };

  const handleSolve = (e) => {
    e?.preventDefault();
    setSolved({
      template,
      a: Number(aInput) || 0,
      b: Number(bInput) || 0,
      m: Number(mInput) || 0,
      useCauchy,
      x0: Number(x0Input) || 0,
      y0: Number(y0Input) || 0,
    });
  };

  const handleRandom = () => {
    if (template === 'const') {
      const pick = RANDOM_T1[Math.floor(Math.random() * RANDOM_T1.length)];
      setAInput(String(pick.a));
      setBInput(String(pick.b));
      setUseCauchy(pick.useCauchy);
      setX0Input(String(pick.x0));
      setY0Input(String(pick.y0));
      setSolved({ template: 'const', m: 1, ...pick });
    } else {
      const pick = RANDOM_T2[Math.floor(Math.random() * RANDOM_T2.length)];
      setAInput(String(pick.a));
      setBInput(String(pick.b));
      setMInput(String(pick.m));
      setUseCauchy(pick.useCauchy);
      setX0Input(String(pick.x0));
      setY0Input(String(pick.y0));
      setSolved({ template: 'power', ...pick });
    }
  };

  const handleClear = () => {
    setAInput('0');
    setBInput('0');
    setMInput('0');
    setUseCauchy(false);
    setX0Input(template === 'const' ? '0' : '1');
    setY0Input('0');
    setSolved(null);
  };

  const analysis = useMemo(() => {
    if (!solved) return null;
    const { template: tpl, a, b, m, useCauchy: cauchy, x0, y0 } = solved;

    if (tpl === 'const') {
      // y' + a*y = b
      const eqTex = `y' ${a === 0 ? '' : `${a > 0 ? '+' : '-'} ${Math.abs(a) === 1 ? '' : toLatexFrac(Math.abs(a))}y`} = ${toLatexFrac(b)}`;
      const isA0 = Math.abs(a) < 1e-9;

      const vTex = isA0 ? '1' : `e^{${fmtNum(-a) === '1' ? '' : fmtNum(-a) === '-1' ? '-' : fmtNum(-a)}x}`;
      const vInvTex = isA0 ? '1' : `e^{${fmtNum(a) === '1' ? '' : fmtNum(a) === '-1' ? '-' : fmtNum(a)}x}`;

      let uTex = '';
      let genTex = '';
      let cauchyTex = '';
      let cVal = 0;

      if (isA0) {
        uTex = `${coefVarTex(b, 'x', true) || '0'} + C`;
        genTex = `y = ${uTex}`;
        cVal = y0 - b * x0;
        cauchyTex = `y(${fmtNum(x0)}) = ${fmtNum(y0)} \\implies C = ${toLatexFrac(cVal)} \\implies y = ${coefVarTex(b, 'x', true) || ''}${cVal === 0 ? (b === 0 ? '0' : '') : `${cVal > 0 && b !== 0 ? ' + ' : cVal < 0 ? ' - ' : ''}${toLatexFrac(Math.abs(cVal))}`}`;
      } else {
        const steady = b / a;
        const steadyLatex = toLatexFrac(steady);
        uTex = `${Math.abs(steady) < 1e-9 ? '' : `${steadyLatex}${vInvTex} + `}C`;
        genTex =
          Math.abs(steady) < 1e-9
            ? `y = C${vTex}`
            : `y = ${steadyLatex} + C${vTex}`;
        cVal = (y0 - steady) * Math.exp(a * x0);
        const cDisplay = Math.abs(x0) < 1e-9 ? toLatexFrac(y0 - steady) : fmtNum(cVal);
        cauchyTex = `y(${fmtNum(x0)}) = ${fmtNum(y0)} \\implies C = ${cDisplay} \\implies y = ${Math.abs(steady) < 1e-9 ? '' : `${steadyLatex} ${cVal >= 0 ? '+' : '-'} `}${Math.abs(cVal) < 1e-9 ? (Math.abs(steady) < 1e-9 ? '0' : '') : `${Math.abs(x0) < 1e-9 ? toLatexFrac(Math.abs(y0 - steady)) : fmtNum(Math.abs(cVal))}${vTex}`}`;
      }

      const slopeFn = (_, y) => b - a * y;
      const rightPts = solveODE_RK4(slopeFn, x0, cauchy ? y0 : 1, x0 + 3, 0.04);
      const leftPts = solveODE_RK4(slopeFn, x0, cauchy ? y0 : 1, x0 - 2.5, 0.04).reverse();
      const fullPts = [...leftPts.slice(0, -1), ...rightPts].filter(
        (p) => Number.isFinite(p.y) && Math.abs(p.y) <= 15,
      );

      const ys = fullPts.map((p) => p.y);
      const minY = Math.floor(Math.min(...ys, -2) - 1);
      const maxY = Math.ceil(Math.max(...ys, 2) + 1);

      const steps = [
        {
          title: '1-qadam: P(x) va Q(x) ni ajratib, y = u·v qo‘yamiz',
          tex: `${eqTex} \\implies P(x) = ${toLatexFrac(a)}, \\; Q(x) = ${toLatexFrac(b)} \\\\[6pt] u'v + u(v' ${a >= 0 ? '+' : '-'} ${Math.abs(a) === 1 ? '' : toLatexFrac(Math.abs(a))}v) = ${toLatexFrac(b)}`,
          explanation:
            "Tenglama standart chiziqli shaklda turibdi. Bernulli usulida $y = u\\cdot v$ va $y' = u'v + uv'$ almashtirish kiritamiz.",
        },
        {
          title: '2-qadam: Qavs ichini nolga tenglab v(x) ni topamiz',
          tex: isA0
            ? `v' = 0 \\implies v(x) = 1`
            : `v' ${a >= 0 ? '+' : '-'} ${Math.abs(a) === 1 ? '' : toLatexFrac(Math.abs(a))}v = 0 \\implies \\frac{dv}{v} = ${toLatexFrac(-a)}\\,dx \\implies v(x) = ${vTex}`,
          explanation:
            "O'zgaruvchilari ajraladigan qismdan bitta qulay $v(x)$ funksiyani topdik (+C yozish shart emas).",
        },
        {
          title: '3-qadam: Qolgan u′·v = Q(x) tenglamadan u(x) ni topamiz',
          tex: isA0
            ? `u' = ${toLatexFrac(b)} \\implies u(x) = ${uTex}`
            : `u' \\cdot ${vTex} = ${toLatexFrac(b)} \\implies u' = ${toLatexFrac(b)}${vInvTex} \\implies u(x) = ${uTex}`,
          explanation: 'Endi $u(x)$ ni integrallab, bu bosqichda albatta $+C$ qo‘shamiz.',
        },
        {
          isCheck: !cauchy,
          title: '4-qadam: u va v ni ko‘paytirib, umumiy yechim y = u·v ni yig‘amiz',
          tex: genTex,
          explanation: 'Ikkala funksiyani ko‘paytirsak umumiy yechim tayyor bo‘ladi.',
        },
        ...(cauchy
          ? [
              {
                isCheck: true,
                title: `5-qadam: Koshi sharti $y(${fmtNum(x0)}) = ${fmtNum(y0)}$ dan xususiy yechim`,
                tex: cauchyTex,
                explanation: `Berilgan nuqtadan o'tuvchi aniq $C$ topildi va xususiy yechim olindi.`,
              },
            ]
          : []),
      ];

      return {
        steps,
        slopeFn,
        curves: [{ color: '#10b981', strokeWidth: 3.4, points: fullPts }],
        points: cauchy
          ? [{ x: x0, y: y0, color: '#ef4444', label: `(${fmtNum(x0)}, ${fmtNum(y0)})` }]
          : [],
        xMin: x0 - 2.5,
        xMax: x0 + 3,
        yMin: minY,
        yMax: maxY,
        caption: cauchy
          ? `y(${fmtNum(x0)}) = ${fmtNum(y0)} nuqtadan o'tuvchi xususiy yechim`
          : 'Chiziqli tenglamaning namunaviy integral egri chizig‘i',
        projectorNote:
          '«Bolalar, chiziqli tenglamani ko‘rishimiz bilan darrov y = u·v qo‘yamiz: avval qavsdagi v ni (0 ga tenglab), keyin u ni integrallab topamiz va oxirida ikkalasini ko‘paytiramiz!»',
      };
    }

    // Shablon 2: y' + (a/x)*y = b*x^m
    if (cauchy && Math.abs(x0) < 1e-8) {
      return {
        error:
          "Bu tenglamada a/x bo'lgani uchun x = 0 nuqtada maxraj 0 ga aylanadi. Boshlang'ich shart uchun x₀ ≠ 0 (masalan x₀ = 1) kiriting!",
      };
    }

    const pTex = Math.abs(a) < 1e-9 ? '0' : `\\frac{${toLatexFrac(a)}}{x}`;
    const xmTex = powTex('x', m) || '1';
    const qTex =
      Math.abs(b) < 1e-9 ? '0' : Math.abs(m) < 1e-9 ? toLatexFrac(b) : `${Math.abs(b) === 1 ? (b < 0 ? '-' : '') : toLatexFrac(b)}${xmTex}`;

    const isA0 = Math.abs(a) < 1e-9;
    const vTex = isA0 ? '1' : `x^{${fmtNum(-a)}}`;
    const uPrimePow = m + a;
    const uPrimeExpr = powTex('x', uPrimePow);
    const isLogCase = Math.abs(uPrimePow + 1) < 1e-9;

    let uSolTex = '';
    let genTex = '';
    let cauchyTex = '';
    const safeX0 = cauchy ? x0 : 1;

    if (isLogCase) {
      const logPart =
        Math.abs(b) < 1e-9
          ? ''
          : `${Math.abs(b) === 1 ? (b < 0 ? '-' : '') : toLatexFrac(b)}\\ln|x| + `;
      uSolTex = `${logPart}C`;
      genTex = isA0
        ? `y = ${uSolTex}`
        : `y = x^{${fmtNum(-a)}}(${uSolTex})`;
      if (cauchy) {
        const cVal = y0 * Math.pow(Math.abs(safeX0), a) - b * Math.log(Math.abs(safeX0));
        cauchyTex = `y(${fmtNum(safeX0)}) = ${fmtNum(y0)} \\implies C \\approx ${fmtNum(cVal)}`;
      }
    } else {
      const pPlus1 = uPrimePow + 1;
      const uCoef = b / pPlus1;
      const uPowStr = powTex('x', pPlus1);
      uSolTex =
        Math.abs(uCoef) < 1e-9
          ? 'C'
          : `${toLatexFrac(uCoef)}${uPowStr} + C`;
      const yPowStr = powTex('x', m + 1);
      genTex =
        Math.abs(uCoef) < 1e-9
          ? `y = C${isA0 ? '' : vTex}`
          : `y = ${toLatexFrac(uCoef)}${yPowStr} + C${isA0 ? '' : vTex}`;

      if (cauchy) {
        const x0PowA = Math.pow(safeX0, a);
        const yParticularAtX0 = uCoef * Math.pow(safeX0, m + 1);
        const cVal = (y0 - yParticularAtX0) * x0PowA;
        const cStr = toLatexFrac(cVal);
        cauchyTex = `y(${fmtNum(safeX0)}) = ${fmtNum(y0)} \\implies C = ${cStr} \\implies y = ${Math.abs(uCoef) < 1e-9 ? '' : `${toLatexFrac(uCoef)}${yPowStr} ${cVal >= 0 ? '+' : '-'} `}${Math.abs(cVal) < 1e-9 ? (Math.abs(uCoef) < 1e-9 ? '0' : '') : `${toLatexFrac(Math.abs(cVal))}${isA0 ? '' : vTex}`}`;
      }
    }

    const slopeFn = (x, y) =>
      Math.abs(x) < 0.08 ? NaN : b * Math.pow(x, m) - (a / x) * y;
    const xStart = safeX0 > 0 ? 0.2 : -3.5;
    const xEnd = safeX0 > 0 ? 3.5 : -0.2;
    const ptsRight = solveODE_RK4(slopeFn, safeX0, cauchy ? y0 : 1, xEnd, 0.04);
    const ptsLeft = solveODE_RK4(slopeFn, safeX0, cauchy ? y0 : 1, xStart, 0.04).reverse();
    const fullPts = [...ptsLeft.slice(0, -1), ...ptsRight].filter(
      (p) => Number.isFinite(p.y) && Math.abs(p.y) <= 15,
    );

    const ys = fullPts.map((p) => p.y);
    const minY = Math.floor(Math.min(...ys, -2) - 1);
    const maxY = Math.ceil(Math.max(...ys, 2) + 1);

    const steps = [
      {
        title: '1-qadam: P(x) va Q(x) ni ajratamiz, y = u·v qo‘yamiz',
        tex: `P(x) = ${pTex}, \\qquad Q(x) = ${qTex} \\\\[6pt] u'v + u\\left(v' ${isA0 ? '' : `+ \\frac{${toLatexFrac(a)}}{x}v`}\\right) = ${qTex}`,
        explanation:
          "Birinchi qadam — koeffitsiyent funksiyalarni aniqlab, Bernulli almashtirishini qo'yish.",
      },
      {
        title: '2-qadam: Qavs ichidan v(x) ni topamiz',
        tex: isA0
          ? `v' = 0 \\implies v(x) = 1`
          : `v' + \\frac{${toLatexFrac(a)}}{x}v = 0 \\implies \\frac{dv}{v} = ${toLatexFrac(-a)}\\frac{dx}{x} \\implies v(x) = ${vTex}`,
        explanation: "O'zgaruvchilari ajraladigan qismdan $v(x)$ ni oldik ($x > 0$).",
      },
      {
        title: '3-qadam: u′·v = Q(x) dan u(x) ni integrallab topamiz',
        tex: `u' \\cdot ${vTex} = ${qTex} \\implies u' = ${Math.abs(b) < 1e-9 ? '0' : `${toLatexFrac(b)}${uPrimeExpr}`} \\implies u(x) = ${uSolTex}`,
        explanation: 'Ikkala tomonni integrallab, $u(x)$ ni $C$ bilan topdik.',
      },
      {
        isCheck: !cauchy,
        title: '4-qadam: Yakuniy yechim y = u·v ni yig‘amiz',
        tex: genTex,
        explanation: '$u$ va $v$ ko‘paytirilib, darajalar qisqartirildi.',
      },
      ...(cauchy
        ? [
            {
              isCheck: true,
              title: `5-qadam: Boshlang'ich shart $y(${fmtNum(safeX0)}) = ${fmtNum(y0)}$ dan xususiy yechim`,
              tex: cauchyTex,
              explanation: 'Berilgan nuqta koordinatalari orqali aniq $C$ topildi.',
            },
          ]
        : []),
    ];

    return {
      steps,
      slopeFn,
      curves: [{ color: '#10b981', strokeWidth: 3.4, points: fullPts }],
      points: cauchy
        ? [{ x: safeX0, y: y0, color: '#ef4444', label: `(${fmtNum(safeX0)}, ${fmtNum(y0)})` }]
        : [],
      xMin: safeX0 > 0 ? 0 : -3.5,
      xMax: safeX0 > 0 ? 3.5 : 0,
      yMin: minY,
      yMax: maxY,
      caption: cauchy
        ? `y(${fmtNum(safeX0)}) = ${fmtNum(y0)} nuqtadan o'tuvchi xususiy yechim`
        : 'Chiziqli tenglamaning namunaviy integral egri chizig‘i',
      projectorNote:
        '«Qaranglar: v(x) ni topishda faqat bitta qulay funksiya (x⁻ᵃ) oldik, C ni qo‘shmadik! Keyin u ni topishda esa +C ni qo‘shdik va oxirida y = u·v qilib ko‘paytirdik.»',
    };
  }, [solved]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            <RichMath text="AI Ustoz — Chiziqli DT Kalkulyatori ($y = u \cdot v$)" />
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Shablonni tanlang, koeffitsiyentlarni kiriting va Bernulli usulining 4 ta bosqichini
            ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchTemplate('const')}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              template === 'const'
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="1-shablon: $y' + ay = b$" />
          </button>
          <button
            type="button"
            onClick={() => switchTemplate('power')}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              template === 'power'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <RichMath text="2-shablon: $y' + \frac{a}{x}y = b x^m$" />
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSolve}
        className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40"
      >
        {template === 'const' ? (
          <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
            <MathTex math="y' +" />
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">a =</span>
              <input
                type="number"
                step="1"
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                className="w-16 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="\cdot\; y =" />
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
            </label>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-base font-bold sm:text-lg">
            <MathTex math="y' +" />
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">a =</span>
              <input
                type="number"
                step="1"
                value={aInput}
                onChange={(e) => setAInput(e.target.value)}
                className="w-14 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="/ x \cdot y =" />
            </label>
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">b =</span>
              <input
                type="number"
                step="1"
                value={bInput}
                onChange={(e) => setBInput(e.target.value)}
                className="w-14 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
              <MathTex math="\cdot\; x^m" />
            </label>
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <span className="text-xs font-bold text-slate-500">m =</span>
              <input
                type="number"
                step="1"
                value={mInput}
                onChange={(e) => setMInput(e.target.value)}
                className="w-14 bg-transparent text-center font-extrabold text-slate-900 outline-none dark:text-white"
              />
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
            Boshlang&apos;ich shart y(x₀) = y₀ qo&apos;shish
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
            q: '$v(x)$ ni topganda nega $+ C$ yozmaymiz?',
            a: "Bizga qavs ichidagi $v' + P(x)v = 0$ ni nolga aylantiradigan ISTALGAN bitta $v(x)$ yetarli. Umumiy o'zgarmas $C$ keyingi bosqichda $u(x)$ ni topganda albatta qo'shiladi.",
          },
          {
            q: "Bernulli tenglamasida $n = 0$ yoki $n = 1$ bo'lsa-chi?",
            a: "Agar $n = 0$ bo'lsa, u shundoq ham oddiy chiziqli tenglama; $n = 1$ bo'lsa, o'ng va chapdagi $y$ larni birlashtirib oddiy o'zgaruvchilari ajraladigan tenglama olinadi.",
          },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy sahifa                                                             */
/* -------------------------------------------------------------------------- */

export default function Topic11({ onSelectTopic }) {
  const topic = getTopicById(11);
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
