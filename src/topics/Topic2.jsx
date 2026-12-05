import { useState } from 'react';
import {
  Shuffle,
  Eraser,
  Sparkles,
  ChevronRight,
  RotateCcw,
  Star,
  Mic,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { AiAskPills } from '../components/AiTutorBox';
import {
  det2,
  detN,
  findBestLaplaceLine,
  fmtNum,
  minorMatrix,
} from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Determinant nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <strong>Determinant</strong> (<MathTex math="\det(A)" /> yoki <MathTex math="|A|" />) — bu{' '}
        <RichMath text="faqat kvadrat matritsa (satr va ustunlari teng: $2\\times 2$, $3\\times 3$, $4\\times 4\\dots$) dan hisoblab chiqariladigan bitta aniq son. Matritsa — sonlar jadvali, determinant esa shu jadvalning &ldquo;bitta sonli qiymati&rdquo;dir." />
      </p>

      {/* 2x2 krestik qoidasi rangli sxema bilan */}
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-800/70 dark:bg-indigo-950/30 sm:p-6">
        <h4 className="text-base font-extrabold text-indigo-950 dark:text-indigo-100 sm:text-lg">
          <RichMath text="1. $2 \\times 2$ Krestik qoidasi (eng asosiy g'isht!)" />
        </h4>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          Katta diagonal (<span className="font-bold text-indigo-600 dark:text-indigo-400">ko&apos;k</span>)
          ko&apos;paytmasidan teskari diagonal (<span className="font-bold text-rose-600 dark:text-rose-400">qizil</span>)
          ko&apos;paytmasini ayiramiz:
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
          {/* Rangli 2x2 krestik sxemasi */}
          <div className="relative rounded-xl border-x-2 border-slate-800 bg-white px-5 py-3 dark:border-slate-200 dark:bg-slate-900">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 font-mono text-lg font-extrabold">
              <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                4
              </span>
              <span className="rounded-lg bg-rose-100 px-2.5 py-1 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
                3
              </span>
              <span className="rounded-lg bg-rose-100 px-2.5 py-1 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
                2
              </span>
              <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                5
              </span>
            </div>
          </div>

          <div className="space-y-1 text-base font-bold sm:text-lg">
            <p>
              <span className="text-indigo-600 dark:text-indigo-400">(4 · 5)</span>{' '}
              <span className="text-slate-500">−</span>{' '}
              <span className="text-rose-600 dark:text-rose-400">(3 · 2)</span>{' '}
              <span>= 20 − 6 = </span>
              <span className="rounded-lg bg-emerald-600 px-2.5 py-0.5 text-white">14</span>
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Ko&apos;k diagonal (↘) minus Qizil diagonal (↙)
            </p>
          </div>
        </div>
      </div>

      {/* 3x3 uchburchak (Sarrus) usuli */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-800/70 dark:bg-emerald-950/30 sm:p-6">
        <h4 className="text-base font-extrabold text-emerald-950 dark:text-emerald-100 sm:text-lg">
          <RichMath text="2. $3 \\times 3$ Uchburchak (Sarrus) usuli" />
        </h4>
        <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <RichMath text="Faqat $3 \\times 3$ matritsada ishlaydi: asosiy diagonal va unga parallel 2 ta uchburchak ($+$) dan yordamchi diagonal va unga parallel 2 ta uchburchak ($-$) ayiriladi." />{' '}
          Lekin <strong>4×4 va 5×5 da uchburchak ishlamaydi!</strong> Buning uchun{' '}
          <strong>Laplas teoremasi</strong> kerak.
        </p>
      </div>

      {/* Matryoshka zanjiri */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-800/70 dark:bg-amber-950/30 sm:p-6">
        <h4 className="text-base font-extrabold text-amber-950 dark:text-amber-100 sm:text-lg">
          3. Laplas teoremasi — &ldquo;Matryoshka&rdquo; usuli
        </h4>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          <RichMath text="Katta determinantni birdan hisoblab bo'lmaydi. Uni xuddi matryoshka qo'g'irchog'i kabi bir qavatdan kichikroq jadvallarga ochib, oxiri oddiy $2 \\times 2$ krestikka tushiramiz:" />
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {['5 × 5', '4 × 4', '3 × 3', '2 × 2 (Krestik!)'].map((label, i) => (
            <div key={label} className="flex items-center gap-2 sm:gap-3">
              <span
                className={`rounded-xl px-4 py-2 font-mono text-sm font-extrabold shadow-xs sm:text-base ${
                  i === 3
                    ? 'bg-emerald-600 text-white'
                    : 'border border-amber-300 bg-white text-amber-900 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200'
                }`}
              >
                {label}
              </span>
              {i < 3 && <span className="text-xl font-extrabold text-amber-600">→</span>}
            </div>
          ))}
        </div>
      </div>

      {/* 3 ta asosiy qoida */}
      <SectionTitle>Laplasning 3 ta asosiy qoidasi</SectionTitle>
      <div className="grid gap-4 lg:grid-cols-3">
        {/* 1-qoida: Shaxmat ishorasi */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-extrabold text-indigo-700 dark:text-indigo-300">
            1) Shaxmat ishorasi (+ − + − ...)
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Yuqori chap burchak doimo <strong>+</strong> bilan boshlanadi, qo&apos;shnisi esa{' '}
            <strong>−</strong> bo&apos;ladi:
          </p>
          <div className="mt-3 flex justify-center">
            <div className="grid grid-cols-4 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2, 3].map((c) => {
                  const plus = (r + c) % 2 === 0;
                  return (
                    <span
                      key={`${r}-${c}`}
                      className={`flex h-7 w-7 items-center justify-center rounded font-mono text-sm font-extrabold ${
                        plus
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200'
                      }`}
                    >
                      {plus ? '+' : '−'}
                    </span>
                  );
                }),
              )}
            </div>
          </div>
        </div>

        {/* 2-qoida: Barmoq bilan yopish (Minor) */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-extrabold text-indigo-700 dark:text-indigo-300">
            2) &ldquo;Barmoq bilan yopish&rdquo; (Minor)
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Tanlangan katak turgan satr va ustunni ikki barmoq bilan yoping — qolgan kichik jadval{' '}
            <strong>Minor</strong> bo&apos;ladi!
          </p>
          <div className="mt-3 flex justify-center">
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-800">
              {[0, 1, 2].map((r) =>
                [0, 1, 2].map((c) => {
                  const isTarget = r === 0 && c === 1;
                  const isCovered = r === 0 || c === 1;
                  return (
                    <span
                      key={`${r}-${c}`}
                      className={`flex h-7 w-7 items-center justify-center rounded ${
                        isTarget
                          ? 'bg-indigo-600 text-white'
                          : isCovered
                            ? 'bg-slate-200/70 text-slate-400 line-through dark:bg-slate-700/50 dark:text-slate-500'
                            : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-200'
                      }`}
                    >
                      {isTarget ? '★' : isCovered ? '×' : 'M'}
                    </span>
                  );
                }),
              )}
            </div>
          </div>
        </div>

        {/* 3-qoida: Oltin qoida */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
            3) Oltin qoida (Nollar do&apos;stimiz!)
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Qaysi qatorda yoki ustunda <strong>eng ko&apos;p 0</strong> bo&apos;lsa, o&apos;shani
            tanlang — chunki <MathTex math="0 \times \text{minor} = 0" /> bo&apos;lib, hisoblash shart
            emas!
          </p>
          <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
            Agar biror qator yoki ustun to&apos;liq 0 bo&apos;lsa, javob darrov = 0!
          </p>
        </div>
      </div>

      <TipBox title="Eslab qoling">
        <RichMath text="Istalgan satr yoki ustunni tanlasangiz ham determinant qiymati o'zgarmaydi — shuning uchun doimo eng ko'p $0$ bor qatorni tanlash eng oqilona yo'ldir!" />
      </TipBox>
    </div>
  );
}

const DEMO_3X3 = [
  [2, 0, 5],
  [1, 4, 2],
  [0, 3, 3],
];

const DEMO_4X4 = [
  [3, 0, 2, 0],
  [1, 3, 0, 4],
  [0, 0, 5, 0],
  [2, 1, 3, 5],
];

function VisualSteps() {
  const [sizeMode, setSizeMode] = useState(3);
  const matrix = sizeMode === 3 ? DEMO_3X3 : DEMO_4X4;
  const best = findBestLaplaceLine(matrix);

  const [lineType, setLineType] = useState(best.type);
  const [lineIndex, setLineIndex] = useState(best.index);
  const [stepPos, setStepPos] = useState(0);

  const switchSize = (n) => {
    const nextMat = n === 3 ? DEMO_3X3 : DEMO_4X4;
    const nextBest = findBestLaplaceLine(nextMat);
    setSizeMode(n);
    setLineType(nextBest.type);
    setLineIndex(nextBest.index);
    setStepPos(0);
  };

  const selectLine = (type, index) => {
    setLineType(type);
    setLineIndex(index);
    setStepPos(0);
  };

  const n = matrix.length;
  const activeR = lineType === 'row' ? lineIndex : stepPos;
  const activeC = lineType === 'row' ? stepPos : lineIndex;
  const activeVal = matrix[activeR][activeC];
  const sign = (activeR + activeC) % 2 === 0 ? 1 : -1;
  const minor = minorMatrix(matrix, activeR, activeC);
  const minorDet = detN(minor);
  const termProd = sign * activeVal * minorDet;

  const allTerms = Array.from({ length: n }, (_, k) => {
    const r = lineType === 'row' ? lineIndex : k;
    const c = lineType === 'row' ? k : lineIndex;
    const val = matrix[r][c];
    const s = (r + c) % 2 === 0 ? 1 : -1;
    const mDet = val === 0 ? 0 : detN(minorMatrix(matrix, r, c));
    return { r, c, val, s, mDet, prod: s * val * mDet };
  });
  const totalDet = allTerms.reduce((acc, t) => acc + t.prod, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Interaktiv Laplas yoyilmasi (&ldquo;Barmoq bilan yopish&rdquo;)
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Qator yoki ustunni tanlang va kataklarni bosib ko&apos;ring — satr va ustun yopilib,
            qolgan minor ajralib chiqadi!
          </p>
        </div>

        <div className="flex gap-2">
          {[3, 4].map((nChoice) => (
            <button
              key={nChoice}
              type="button"
              onClick={() => switchSize(nChoice)}
              className={`rounded-xl px-4 py-2 text-sm font-bold ${
                sizeMode === nChoice
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {nChoice} × {nChoice} misol
            </button>
          ))}
        </div>
      </div>

      {/* Qator yoki ustunni tanlash tugmalari */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase text-slate-500">Satrlar:</span>
          {Array.from({ length: n }, (_, i) => {
            const isBest = best.type === 'row' && best.index === i;
            const isSel = lineType === 'row' && lineIndex === i;
            return (
              <button
                key={`r-${i}`}
                type="button"
                onClick={() => selectLine('row', i)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                  isSel
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isBest
                      ? 'border border-emerald-400 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <span>{i + 1}-satr</span>
                {isBest && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] text-white">
                    <Star className="h-2.5 w-2.5" /> Tavsiya
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase text-slate-500">Ustunlar:</span>
          {Array.from({ length: n }, (_, i) => {
            const isBest = best.type === 'col' && best.index === i;
            const isSel = lineType === 'col' && lineIndex === i;
            return (
              <button
                key={`c-${i}`}
                type="button"
                onClick={() => selectLine('col', i)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                  isSel
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isBest
                      ? 'border border-emerald-400 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <span>{i + 1}-ustun</span>
                {isBest && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] text-white">
                    <Star className="h-2.5 w-2.5" /> Tavsiya
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Qadam boshqaruvi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
          {stepPos + 1}-qadam / {n} ({lineIndex + 1}-{lineType === 'row' ? 'satr' : 'ustun'}dagi katakni bosing)
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setStepPos(0)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Boshidan</span>
          </button>
          <button
            type="button"
            onClick={() => setStepPos((p) => (p + 1) % n)}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-indigo-700"
          >
            <span>Keyingi qadam</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Asosiy matritsa + Shaxmat ishorasi + Ajralib chiqqan minor */}
      <div className="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40 sm:p-6">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-bold uppercase text-slate-500">
            Matritsa (barmoq bilan yopish)
          </span>
          <div className="border-x-2 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
            <div className="grid gap-1.5">
              {matrix.map((row, r) => (
                <div key={r} className="flex gap-1.5">
                  {row.map((val, c) => {
                    const isTarget = r === activeR && c === activeC;
                    const isCovered = r === activeR || c === activeC;
                    const isOnLine = lineType === 'row' ? r === lineIndex : c === lineIndex;
                    const posInLine = lineType === 'row' ? c : r;

                    return (
                      <button
                        key={c}
                        type="button"
                        disabled={!isOnLine}
                        onClick={() => isOnLine && setStepPos(posInLine)}
                        className={`flex h-11 w-11 items-center justify-center rounded-lg font-mono text-base font-extrabold transition-all sm:h-12 sm:w-12 ${
                          isTarget
                            ? 'scale-105 bg-rose-600 text-white shadow-md ring-2 ring-rose-300'
                            : isCovered
                              ? 'bg-slate-200/70 text-slate-400 line-through opacity-50 dark:bg-slate-800 dark:text-slate-600'
                              : 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200 dark:ring-emerald-700'
                        } ${isOnLine && !isTarget ? 'cursor-pointer hover:ring-2 hover:ring-indigo-400 opacity-90' : ''}`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          <span className="text-[11px] font-bold uppercase text-slate-500">Shaxmat ishorasi</span>
          <span
            className={`font-mono text-2xl font-extrabold ${
              sign > 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {sign > 0 ? '+' : '−'} ({activeVal})
          </span>
        </div>

        <MathTex math="\times" className="text-xl font-bold" />

        <MatrixView
          label={`Minor (${n - 1}×${n - 1})`}
          matrix={minor}
          brackets="bars"
        />
      </div>

      {/* Joriy katak hisobi */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/80 p-4 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
        {activeVal === 0 ? (
          <p className="text-base font-extrabold text-emerald-700 dark:text-emerald-300">
            Katak = 0 bo&apos;lgani uchun {sign > 0 ? '+' : '−'}0 · ({fmtNum(minorDet)}) = 0 — bu
            minorni hisoblash shart emas!
          </p>
        ) : sizeMode === 3 ? (
          <MathTex
            math={`${sign > 0 ? '+' : '-'}${activeVal} \\cdot (${minor[0][0]}\\cdot ${minor[1][1]} - ${minor[0][1]}\\cdot ${minor[1][0]}) = ${sign > 0 ? '+' : '-'}${activeVal} \\cdot (${minorDet}) = ${termProd}`}
            block
          />
        ) : (
          <MathTex
            math={`${sign > 0 ? '+' : '-'}${activeVal} \\cdot (${minorDet}) = ${termProd}`}
            block
          />
        )}
      </div>

      {/* Yakuniy yig'indi */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-center dark:border-emerald-800 dark:bg-emerald-950/40">
        <p className="mb-1 text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300">
          Barcha qadamlar yig&apos;indisi (Yakuniy determinant)
        </p>
        <MathTex
          math={`\\det(A) = ${allTerms.map((t) => (t.prod >= 0 ? `+${t.prod}` : `${t.prod}`)).join(' ').replace(/^\+/, '')} = ${totalDet}`}
          block
        />
      </div>
    </div>
  );
}

const QUIZ_QUESTIONS = [
  {
    question: '$\\begin{vmatrix} 5 & 2 \\\\ 3 & 4 \\end{vmatrix}$ — $2 \\times 2$ determinantni krestik qoidasi bilan hisoblang.',
    options: ['$14$', '$26$', '$10$', '$-14$'],
    correctIndex: 0,
    explanation: 'Asosiy diagonal minus teskari diagonal: $5\\cdot 4 - 2\\cdot 3 = 20 - 6 = 14$.',
  },
  {
    question: 'Shaxmat ishorasi qoidasiga ko‘ra $2$-satr $3$-ustun katagining ishorasi qanday bo‘ladi?',
    options: ['Musbat ($+$)', 'Manfiy ($-$)', 'Nol ($0$)', 'Sonning o‘ziga bog‘liq'],
    correctIndex: 1,
    explanation: 'Shaxmat taxtasida $1$-satr $+ - +$, $2$-satr $- + -$ tartibida ketadi ($2+3=5$ toq $\\implies -$).',
  },
  {
    question: 'Laplas usulida qaysi qator yoki ustunni tanlash hisoblashni ENG oson qiladi?',
    options: [
      'Faqat 1-satrni',
      'Eng katta sonlar bor ustunni',
      'Eng ko‘p $0$ (nol) qatnashgan qator yoki ustunni',
      'Oxirgi satrni',
    ],
    correctIndex: 2,
    explanation: 'Nolga ko‘paytirilgan minor yo‘qolib ketadi ($0 \\cdot \\text{minor} = 0$), shuning uchun kamroq hisob qilasiz.',
  },
  {
    question: 'Bitta qatori to‘liq $0$ dan iborat bo‘lgan $4 \\times 4$ matritsaning determinanti nechiga teng?',
    options: ['$1$', '$4$', '$0$', 'Hisoblab bo‘lmaydi'],
    correctIndex: 2,
    explanation: 'To‘liq nol qator bo‘yicha yoyganda barcha qo‘shiluvchilar $0$ chiqadi, demak javob darrov $0$!',
  },
  {
    question: 'Minor ("barmoq bilan yopish") nima uchun kerak?',
    options: [
      'Matritsani kattalashtirish uchun',
      'Katta determinantni kichraytirib, oxiri oddiy $2 \\times 2$ krestik darajasiga tushirish uchun',
      'Satrlar sonini ko‘paytirish uchun',
      'Faqat bitta sonni o‘chirish uchun',
    ],
    correctIndex: 1,
    explanation: 'Laplas usulida har bir yopish katta matritsani bir pog‘ona kichikroq matritsaga ($5\\to 4\\to 3\\to 2$) tushiradi.',
  },
];

/**
 * Rekursiv Matryoshka Laplas tafsiloti (2x2, 3x3, 4x4, 5x5 uchun)
 */
function LaplaceBreakdown({ matrix, chosenLine = null, level = 0 }) {
  const [expandedIdx, setExpandedIdx] = useState(0);
  const n = matrix.length;

  if (n === 2) {
    const a = matrix[0][0];
    const b = matrix[0][1];
    const c = matrix[1][0];
    const d = matrix[1][1];
    const val = det2(matrix);

    return (
      <div className="space-y-3 rounded-xl border border-indigo-200 bg-white p-4 dark:border-indigo-900/60 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white">
            2 × 2 Krestik qoidasi
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
            <Mic className="h-3.5 w-3.5 shrink-0" />
            Proyektorda: &ldquo;Asosiy diagonal ko&apos;paytmasidan teskari diagonalni ayiramiz!&rdquo;
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <MatrixView matrix={matrix} brackets="bars" />
          <MathTex
            math={`= (${fmtNum(a)})\\cdot(${fmtNum(d)}) - (${fmtNum(b)})\\cdot(${fmtNum(c)}) = ${fmtNum(a * d)} - (${fmtNum(b * c)}) = ${fmtNum(val)}`}
          />
        </div>
      </div>
    );
  }

  const line = chosenLine || findBestLaplaceLine(matrix);
  const lineLabel = `${line.index + 1}-${line.type === 'row' ? 'satr' : 'ustun'}`;

  const terms = Array.from({ length: n }, (_, k) => {
    const r = line.type === 'row' ? line.index : k;
    const c = line.type === 'row' ? k : line.index;
    const val = matrix[r][c];
    const sign = (r + c) % 2 === 0 ? 1 : -1;
    const minor = minorMatrix(matrix, r, c);
    const mDet = Math.abs(val) < 1e-12 ? 0 : detN(minor);
    return { k, r, c, val, sign, minor, mDet, prod: sign * val * mDet };
  });

  const totalDet = terms.reduce((acc, t) => acc + t.prod, 0);
  const allZeros = terms.every((t) => Math.abs(t.val) < 1e-12);

  if (allZeros) {
    return (
      <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
        <p className="font-bold text-emerald-900 dark:text-emerald-200">
          Oltin qoida! {lineLabel} to&apos;liq 0 lardan iborat bo&apos;lgani uchun determinant darrov{' '}
          <strong>0</strong> ga teng!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 dark:border-indigo-800/70 dark:bg-indigo-950/40">
        <span className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
          {n} × {n} Laplas yoyilmasi ({lineLabel} bo&apos;yicha)
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
          <Mic className="h-3.5 w-3.5 shrink-0" />
          {level === 0
            ? `"Eng ko'p 0 bor ${lineLabel}ni tanladik — shunday qilsak hisob juda qisqaradi!"`
            : `"Ichki ${n}×${n} minorni yana bir qavat kichikroq (${n - 1}×${n - 1}) ga ochamiz!"`}
        </span>
      </div>

      <div className="space-y-2.5">
        {terms.map((t, idx) => {
          const isZero = Math.abs(t.val) < 1e-12;
          const isExpanded = !isZero && (n === 3 || expandedIdx === idx);

          return (
            <div
              key={idx}
              className={`rounded-xl border p-3.5 sm:p-4 ${
                isZero
                  ? 'border-slate-200 bg-slate-50/70 opacity-75 dark:border-slate-800 dark:bg-slate-800/30'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono text-sm font-extrabold text-white ${
                      t.sign > 0 ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}
                  >
                    {t.sign > 0 ? '+' : '−'}
                  </span>

                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    ({t.r + 1}-satr, {t.c + 1}-ustun): katak ={' '}
                    <strong className="font-mono">{fmtNum(t.val)}</strong>
                  </span>

                  {isZero ? (
                    <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      0 · minor = 0 (o&apos;tkazib yuboramiz!)
                    </span>
                  ) : (
                    <MathTex
                      math={`\\implies ${t.sign > 0 ? '+' : '-'}(${fmtNum(t.val)}) \\cdot (${fmtNum(t.mDet)}) = ${fmtNum(t.prod)}`}
                    />
                  )}
                </div>

                {!isZero && n >= 4 && (
                  <button
                    type="button"
                    onClick={() => setExpandedIdx(isExpanded ? -1 : idx)}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    <span>
                      {isExpanded ? 'Ichki yechimni yopish' : `Ichki ${n - 1}×${n - 1} yechim`}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>

              {!isZero && n === 3 && (
                <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <MatrixView label="2×2 Minor" matrix={t.minor} brackets="bars" />
                  <div className="space-y-1">
                    <MathTex
                      math={`\\text{Krestik} = (${fmtNum(t.minor[0][0])})\\cdot(${fmtNum(t.minor[1][1])}) - (${fmtNum(t.minor[0][1])})\\cdot(${fmtNum(t.minor[1][0])}) = ${fmtNum(t.mDet)}`}
                    />
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                      <Mic className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        &ldquo;{t.r + 1}-satr va {t.c + 1}-ustunni barmoq bilan yopsak, {fmtNum(t.mDet)} chiqadi; shaxmat ishorasi ({t.sign > 0 ? '+' : '−'}) bilan ko&apos;paytiramiz.&rdquo;
                      </span>
                    </p>
                  </div>
                </div>
              )}

              {isExpanded && n >= 4 && (
                <div className="mt-3 border-l-4 border-indigo-400 pl-3 dark:border-indigo-600">
                  <LaplaceBreakdown matrix={t.minor} level={level + 1} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-800 dark:bg-emerald-950/40">
        <MathTex
          math={`\\text{Jami } (${n}\\times ${n}) = ${terms
            .map((t) => (t.prod >= 0 ? `+${fmtNum(t.prod)}` : fmtNum(t.prod)))
            .join(' ')
            .replace(/^\+/, '')} = ${fmtNum(totalDet)}`}
          block
        />
      </div>
    </div>
  );
}

function makePresetMatrix(n) {
  if (n === 2) {
    return [
      [4, 3],
      [2, 5],
    ];
  }
  if (n === 3) return DEMO_3X3;
  if (n === 4) return DEMO_4X4;
  return [
    [2, 0, 0, 1, 0],
    [1, 3, 0, 2, 0],
    [0, 0, 4, 0, 0],
    [2, 1, 0, 1, 3],
    [0, 2, 1, 0, 2],
  ];
}

function AiTutor() {
  const [size, setSize] = useState(3);
  const [matrix, setMatrix] = useState(() => makePresetMatrix(3));
  const [manualLine, setManualLine] = useState(null);
  const [pulse, setPulse] = useState(0);

  const M = normalizeMatrix(matrix);
  const bestLine = findBestLaplaceLine(M);
  const activeLine =
    manualLine && manualLine.index < size ? manualLine : bestLine;
  const detVal = detN(M);

  const switchSize = (n) => {
    setSize(n);
    setMatrix(makePresetMatrix(n));
    setManualLine(null);
    setPulse((p) => p + 1);
  };

  const handleRandom = () => {
    const next = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (__, c) => {
        // Qulay misol bo'lishi uchun ko'proq nollar kiritamiz
        if (r === 1 && c > 0 && size >= 4) return 0;
        return Math.random() < 0.35 ? 0 : Math.floor(Math.random() * 9) - 3;
      }),
    );
    setMatrix(next);
    setManualLine(null);
    setPulse((p) => p + 1);
  };

  const handleClear = () => {
    setMatrix(Array.from({ length: size }, () => Array(size).fill(0)));
    setManualLine(null);
    setPulse((p) => p + 1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Laplas &ldquo;Matryoshka&rdquo; Kalkulyatori (2×2 dan 5×5 gacha)
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          O&apos;lchamni tanlang — tizim eng ko&apos;p nol bor qator/ustunni avtomatik topadi va
          katta determinantni kichik minorlargacha tushirib tushuntiradi.
        </p>
      </div>

      {/* O'lcham tugmalari */}
      <div className="flex flex-wrap items-center gap-2">
        {[2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => switchSize(n)}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              size === n
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {n} × {n}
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

      {/* Matritsa kiritish va Yakuniy javob */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput
          label={`det(A) (${size}×${size})`}
          matrix={matrix}
          onChange={(next) => {
            setMatrix(next);
            setManualLine(null);
          }}
          brackets="bars"
        />

        <div className="rounded-xl bg-indigo-600 px-5 py-3 text-white shadow-sm dark:bg-indigo-500">
          <p className="text-xs font-bold uppercase opacity-80">Yakuniy determinant</p>
          <div className="text-2xl font-extrabold">
            <MathTex math={`\\det(A) = ${fmtNum(detVal)}`} />
          </div>
        </div>
      </div>

      {/* Qaysi qator/ustun bo'yicha yoyishni tanlash (3x3+) */}
      {size >= 3 && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-bold uppercase text-slate-500">
            Yoyish qatorini / ustunini tanlang (boshqasini bosib javob bir xil chiqishini tekshiring!):
          </p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: size }, (_, i) => {
              const isBest = bestLine.type === 'row' && bestLine.index === i;
              const isSel = activeLine.type === 'row' && activeLine.index === i;
              return (
                <button
                  key={`r-${i}`}
                  type="button"
                  onClick={() => setManualLine({ type: 'row', index: i })}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                    isSel
                      ? 'bg-indigo-600 text-white'
                      : isBest
                        ? 'border border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'border border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span>{i + 1}-satr</span>
                  {isBest && <Star className="h-3 w-3 text-emerald-500" />}
                </button>
              );
            })}
            {Array.from({ length: size }, (_, i) => {
              const isBest = bestLine.type === 'col' && bestLine.index === i;
              const isSel = activeLine.type === 'col' && activeLine.index === i;
              return (
                <button
                  key={`c-${i}`}
                  type="button"
                  onClick={() => setManualLine({ type: 'col', index: i })}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                    isSel
                      ? 'bg-indigo-600 text-white'
                      : isBest
                        ? 'border border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200'
                        : 'border border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span>{i + 1}-ustun</span>
                  {isBest && <Star className="h-3 w-3 text-emerald-500" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Rekursiv Matryoshka qadam-baqadam darsi */}
      <div key={pulse}>
        <LaplaceBreakdown matrix={M} chosenLine={activeLine} />
      </div>

      <AiAskPills
        faqs={[
          {
            q: "Boshqa satr yoki ustunni tanlasam ham javob nega bir xil chiqaveradi?",
            a: "Laplas teoremasining asosiy mo'jizasi ham shunda: determinant matritsaning o'ziga xos yagona sonidir, qaysi qatordan boshlasangiz ham natija o'zgarmaydi.",
          },
          {
            q: "Nima uchun 4×4 va 5×5 da Sarrus (uchburchak) usulini qo'llab bo'lmaydi?",
            a: "Uchburchak qoidasi faqat 3×3 matritsa uchungina matematik jihatdan to'g'ri ishlaydi. 4×4 va undan kattalarida faqat Laplas (Matryoshka) yoki Gauss usuli ishlatiladi.",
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
        visual: <VisualSteps />,
        quiz: <MiniQuiz questions={QUIZ_QUESTIONS} />,
        ai: <AiTutor />,
      }}
    />
  );
}
