import { useState } from 'react';
import { Shuffle, Eraser, Sparkles, RotateCw, ChevronRight, RotateCcw } from 'lucide-react';
import TopicLayout from '../components/TopicLayout';
import { getTopicById } from '../data/topics';
import { FormulaCard, MatrixView, SectionTitle, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import MiniQuiz from '../components/MiniQuiz';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { TeachingSteps, AiAskPills } from '../components/AiTutorBox';
import {
  addMatrices,
  fmtNum,
  matrixToLatex,
  multiplyMatrices,
  transposeMatrix,
} from '../utils/mathHelpers';

function Explanation() {
  return (
    <div className="space-y-6">
      <SectionTitle>Matritsa nima?</SectionTitle>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <RichMath text="Matritsa — bu sonlarning satr va ustunlar bo'yicha joylashgan oddiy jadvali. Masalan, $2$ ta satr va $3$ ta ustundan iborat jadval $2 \times 3$ o'lchamli matritsa deyiladi (avval satrlar soni, keyin ustunlar soni aytiladi)." />
      </p>

      <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixView
          label="$A$ ($2 \times 3$ — 2 satr, 3 ustun)"
          matrix={[
            [2, -1, 5],
            [0, 4, 3],
          ]}
        />
        <MatrixView
          label="$E$ (Birlik matritsa)"
          matrix={[
            [1, 0],
            [0, 1],
          ]}
        />
        <MatrixView
          label="$S$ (Simmetrik: $S^T = S$)"
          matrix={[
            [4, 7],
            [7, 2],
          ]}
        />
      </div>

      <SectionTitle>Asosiy amallar va tushunchalar</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <FormulaCard
          title="1. Qo'shish va ayirish"
          tex="C = A \pm B \implies c_{ij} = a_{ij} \pm b_{ij}"
          note="Faqat bir xil o'lchamdagi matritsalarni qo'shish yoki ayirish mumkin — mos kataklar bir-biriga qo'shiladi."
        />
        <FormulaCard
          title="2. Songa ko'paytirish"
          tex="(k \cdot A)_{ij} = k \cdot a_{ij}"
          note="Matritsaning har bir katagi shu $k$ soniga alohida ko'paytiriladi."
          accent="emerald"
        />
        <FormulaCard
          title="3. Matritsalarni ko'paytirish"
          tex="A_{m \times n} \cdot B_{n \times p} = C_{m \times p} \quad (\text{Satr} \times \text{Ustun})"
          note="Har bir katak $A$ ning satri va $B$ ning ustuni ko'paytmasidan olinadi. Esda tuting: $A \times B \neq B \times A$!"
        />
        <FormulaCard
          title="4. Transponirlash ($A^T$)"
          tex="(A^T)_{ij} = a_{ji}"
          note="Satrlar ustunga, ustunlar esa satrga aylanadi ($2 \times 3$ matritsa $3 \times 2$ bo'ladi)."
          accent="amber"
        />
      </div>

      <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-violet-950 dark:border-violet-800/70 dark:bg-violet-950/40 dark:text-violet-100 sm:p-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider opacity-80">
          <RichMath text="5. Simmetrik va birlik matritsa ($E$) tushunchasi" />
        </p>
        <div className="grid gap-3 text-sm leading-relaxed sm:grid-cols-2 sm:text-base">
          <div>
            <strong>Birlik matritsa (<MathTex math="E" />):</strong>{' '}
            <RichMath text="Bosh diagonalida faqat $1$, qolgan barcha kataklarida $0$ turadigan kvadrat matritsa. Xuddi oddiy sonlardagi $1$ kabi: $A \\cdot E = E \\cdot A = A$." />
          </div>
          <div>
            <strong>Simmetrik matritsa:</strong>{' '}
            <RichMath text="Transponirlanganda o'ziga teng chiqadigan kvadrat matritsa ($A^T = A$), ya'ni bosh diagonalga nisbatan qarama-qarshi kataklari teng ($a_{ij} = a_{ji}$)." />
          </div>
        </div>
      </div>

      <TipBox title="Eng ko'p uchraydigan xato!" variant="warning">
        <RichMath text="Matritsalarni ko'paytirishda o'rin almashtirish qonuni ishlamaydi: odatda $A \times B \neq B \times A$. Shuningdek, $A$ ning ustunlar soni $B$ ning satrlar soniga teng bo'lmasa, ko'paytirib bo'lmaydi!" />
      </TipBox>
    </div>
  );
}

const visA = [
  [2, 3],
  [1, 4],
];
const visB = [
  [1, 5],
  [4, 2],
];
const visAddC = addMatrices(visA, visB, 1);
const visMulC = multiplyMatrices(visA, visB);
const visTransA = [
  [1, 2, 3],
  [4, 5, 6],
];
const visTransAT = transposeMatrix(visTransA);

function VisualSteps() {
  const [mode, setMode] = useState('mul'); // 'add' | 'mul' | 'transpose'
  const [selectedCell, setSelectedCell] = useState([0, 0]);
  const [isTransposed, setIsTransposed] = useState(false);

  const [selR, selC] = selectedCell;

  const advanceCell = () => {
    const idx = selR * 2 + selC;
    const nextIdx = (idx + 1) % 4;
    setSelectedCell([Math.floor(nextIdx / 2), nextIdx % 2]);
  };

  return (
    <div className="space-y-6">
      {/* Rejim tanlash */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Interaktiv vizual namoyish
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rejimni tanlang va natija kataklarini bosib qanday hosil bo&apos;lishini ko&apos;ring.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'add', label: "1. Qo'shish (A + B)" },
            { id: 'mul', label: "2. Ko'paytirish (A × B)" },
            { id: 'transpose', label: '3. Transponirlash (Aᵀ)' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setSelectedCell([0, 0]);
              }}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                mode === m.id
                  ? 'bg-indigo-600 text-white shadow-sm dark:bg-indigo-500'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1) Qo'shish (A + B) */}
      {mode === 'add' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              <RichMath text="$C$ matritsaning istalgan katagini bosing yoki &ldquo;Keyingi qadam&rdquo; tugmasini bosing:" />
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedCell([0, 0])}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Boshidan</span>
              </button>
              <button
                type="button"
                onClick={advanceCell}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <span>Keyingi qadam</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            {/* A matritsa */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-slate-500">Matritsa A</span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-2">
                  {visA.map((row, r) =>
                    row.map((val, c) => {
                      const active = r === selR && c === selC;
                      return (
                        <span
                          key={`${r}-${c}`}
                          className={`flex h-11 w-12 items-center justify-center rounded-lg font-mono text-base font-extrabold transition-all ${
                            active
                              ? 'scale-105 bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300'
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {val}
                        </span>
                      );
                    }),
                  )}
                </div>
              </div>
            </div>

            <MathTex math="+" className="text-2xl font-bold" />

            {/* B matritsa */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-slate-500">Matritsa B</span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-2">
                  {visB.map((row, r) =>
                    row.map((val, c) => {
                      const active = r === selR && c === selC;
                      return (
                        <span
                          key={`${r}-${c}`}
                          className={`flex h-11 w-12 items-center justify-center rounded-lg font-mono text-base font-extrabold transition-all ${
                            active
                              ? 'scale-105 bg-emerald-600 text-white shadow-md ring-2 ring-emerald-300'
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {val}
                        </span>
                      );
                    }),
                  )}
                </div>
              </div>
            </div>

            <MathTex math="=" className="text-2xl font-bold" />

            {/* C natija matritsa (bosiladigan kataklar) */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                C = A + B (katakni bosing)
              </span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-2">
                  {visAddC.map((row, r) =>
                    row.map((val, c) => {
                      const active = r === selR && c === selC;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => setSelectedCell([r, c])}
                          className={`flex h-11 w-12 items-center justify-center rounded-lg font-mono text-base font-extrabold transition-all ${
                            active
                              ? 'scale-105 bg-amber-500 text-white shadow-md ring-2 ring-amber-300'
                              : 'bg-slate-100 text-slate-800 hover:bg-indigo-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {val}
                        </button>
                      );
                    }),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
            <MathTex
              math={`c_{${selR + 1}${selC + 1}} = a_{${selR + 1}${selC + 1}} + b_{${selR + 1}${selC + 1}} = ${visA[selR][selC]} + ${visB[selR][selC]} = ${visAddC[selR][selC]}`}
              block
            />
          </div>
        </div>
      )}

      {/* 2) Ko'paytirish (A × B) */}
      {mode === 'mul' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              <RichMath text="Natija matritsasi $C$ ning katagini bosing — $A$ ning mos satri va $B$ ning mos ustuni yonadi:" />
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedCell([0, 0])}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Boshidan</span>
              </button>
              <button
                type="button"
                onClick={advanceCell}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <span>Keyingi qadam</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            {/* A matritsa: selR satri ajraladi */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                A ({selR + 1}-satr)
              </span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-2">
                  {visA.map((row, r) =>
                    row.map((val, c) => (
                      <span
                        key={`${r}-${c}`}
                        className={`flex h-11 w-12 items-center justify-center rounded-lg font-mono text-base font-extrabold transition-all ${
                          r === selR
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {val}
                      </span>
                    )),
                  )}
                </div>
              </div>
            </div>

            <MathTex math="\times" className="text-2xl font-bold" />

            {/* B matritsa: selC ustuni ajraladi */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">
                B ({selC + 1}-ustun)
              </span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-2">
                  {visB.map((row, r) =>
                    row.map((val, c) => (
                      <span
                        key={`${r}-${c}`}
                        className={`flex h-11 w-12 items-center justify-center rounded-lg font-mono text-base font-extrabold transition-all ${
                          c === selC
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {val}
                      </span>
                    )),
                  )}
                </div>
              </div>
            </div>

            <MathTex math="=" className="text-2xl font-bold" />

            {/* C matritsa: bosiladigan kataklar */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400">
                C = A × B (katakni bosing)
              </span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-2">
                  {visMulC.map((row, r) =>
                    row.map((val, c) => {
                      const active = r === selR && c === selC;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => setSelectedCell([r, c])}
                          className={`flex h-11 w-12 items-center justify-center rounded-lg font-mono text-base font-extrabold transition-all ${
                            active
                              ? 'scale-105 bg-amber-500 text-white shadow-md ring-2 ring-amber-300'
                              : 'bg-slate-100 text-slate-800 hover:bg-indigo-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {val}
                        </button>
                      );
                    }),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-center dark:border-indigo-800 dark:bg-indigo-950/40">
            <p className="mb-1 text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">
              {selR + 1}-satr × {selC + 1}-ustun hisobi:
            </p>
            <MathTex
              math={`c_{${selR + 1}${selC + 1}} = ${visA[selR][0]} \\cdot ${visB[0][selC]} + ${visA[selR][1]} \\cdot ${visB[1][selC]} = ${visA[selR][0] * visB[0][selC]} + ${visA[selR][1] * visB[1][selC]} = ${visMulC[selR][selC]}`}
              block
            />
          </div>
        </div>
      )}

      {/* 3) Transponirlash (Aᵀ) */}
      {mode === 'transpose' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              <RichMath text="$2 \times 3$ matritsaning ko'k va yashil satrlari $3 \times 2$ matritsaning ustunlariga qanday aylanishini ko'ring:" />
            </p>
            <button
              type="button"
              onClick={() => setIsTransposed((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-transform hover:bg-indigo-700 active:scale-95"
            >
              <RotateCw className={`h-4 w-4 transition-transform duration-300 ${isTransposed ? 'rotate-90' : ''}`} />
              <span>{isTransposed ? 'Asl holatga qaytarish' : 'Aylantir! (Aᵀ)'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            {/* Asl 2x3 matritsa */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-bold uppercase text-slate-500">
                <RichMath text="Asl matritsa $A$ ($2 \\times 3$)" />
              </span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid gap-2">
                  {visTransA.map((row, r) => (
                    <div key={r} className="flex gap-2">
                      {row.map((val, c) => (
                        <span
                          key={c}
                          className={`flex h-11 w-11 items-center justify-center rounded-lg font-mono text-base font-extrabold text-white ${
                            r === 0 ? 'bg-indigo-600' : 'bg-emerald-600'
                          }`}
                        >
                          {val}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-4 text-xs font-bold">
                <span className="text-indigo-600 dark:text-indigo-400">■ 1-satr</span>
                <span className="text-emerald-600 dark:text-emerald-400">■ 2-satr</span>
              </div>
            </div>

            <MathTex math="\xrightarrow{\; A^T \;}" className="text-xl font-bold text-indigo-600 dark:text-indigo-400" />

            {/* 3x2 transponirlangan matritsa */}
            <div
              className={`flex flex-col items-center gap-2 transition-all duration-300 ${
                isTransposed ? 'scale-105 opacity-100' : 'opacity-65'
              }`}
            >
              <span className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                <RichMath text="Transponirlangan $A^T$ ($3 \\times 2$)" />
              </span>
              <div className="rounded-lg border-x-4 border-slate-800 bg-white px-3 py-2 dark:border-slate-200 dark:bg-slate-900">
                <div className="grid gap-2">
                  {visTransAT.map((row, r) => (
                    <div key={r} className="flex gap-2">
                      {row.map((val, c) => (
                        <span
                          key={c}
                          className={`flex h-11 w-11 items-center justify-center rounded-lg font-mono text-base font-extrabold text-white transition-all ${
                            isTransposed
                              ? c === 0
                                ? 'bg-indigo-600'
                                : 'bg-emerald-600'
                              : 'bg-slate-400 dark:bg-slate-700'
                          }`}
                        >
                          {isTransposed ? val : '?'}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-4 text-xs font-bold">
                <span className="text-indigo-600 dark:text-indigo-400">■ 1-ustun</span>
                <span className="text-emerald-600 dark:text-emerald-400">■ 2-ustun</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const QUIZ_QUESTIONS = [
  {
    question: "$A$ matritsa $3 \\times 4$ o'lchamda, $B$ matritsa $4 \\times 2$ o'lchamda bo'lsa, $A \\times B$ ning o'lchami qanday bo'ladi?",
    options: ['$3 \\times 2$', '$4 \\times 4$', '$2 \\times 3$', "Ko'paytirib bo'lmaydi"],
    correctIndex: 0,
    explanation:
      "$(m \\times n) \\cdot (n \\times p) = (m \\times p)$ qoidasiga ko'ra, $3 \\times 4$ va $4 \\times 2$ ko'paytmasi $3 \\times 2$ matritsa beradi.",
  },
  {
    question: "Agar $A = \\begin{pmatrix} 2 & 5 \\\\ 1 & 3 \\end{pmatrix}$ va $B = \\begin{pmatrix} 4 & -2 \\\\ 6 & 0 \\end{pmatrix}$ bo'lsa, $A + B$ ning $1$-satr $2$-ustun elementi ($c_{12}$) nechaga teng?",
    options: ['$7$', '$3$', '$-10$', '$6$'],
    correctIndex: 1,
    explanation: "$c_{12} = a_{12} + b_{12} = 5 + (-2) = 3$.",
  },
  {
    question: "$A = \\begin{pmatrix} -2 & 4 \\\\ 0 & 5 \\end{pmatrix}$ matritsani $k = 3$ soniga ko'paytirganda ($3A$) $c_{22}$ element nechaga teng bo'ladi?",
    options: ['$8$', '$15$', '$-6$', '$12$'],
    correctIndex: 1,
    explanation: "Songa ko'paytirishda har bir katak $3$ ga ko'paytiriladi: $3 \\cdot 5 = 15$.",
  },
  {
    question: "$A = \\begin{pmatrix} 2 & 3 \\\\ 1 & 4 \\end{pmatrix}$ va $B = \\begin{pmatrix} 1 & 5 \\\\ 4 & 2 \\end{pmatrix}$ bo'lsa, $A \\times B$ ko'paytmaning $c_{11}$ elementini toping.",
    options: ['$2$', '$14$', '$17$', '$11$'],
    correctIndex: 1,
    explanation: "$1$-satr $\\times$ $1$-ustun: $2\\cdot 1 + 3\\cdot 4 = 2 + 12 = 14$.",
  },
  {
    question: "$A$ matritsa $2 \\times 3$ o'lchamda bo'lsa, uni transponirlash ($A^T$) natijasida qanday o'lchamli matritsa hosil bo'ladi?",
    options: ['$2 \\times 3$', '$3 \\times 2$', '$2 \\times 2$', '$3 \\times 3$'],
    correctIndex: 1,
    explanation: "Transponirlashda satrlar ustunga aylanadi: $2 \\times 3$ matritsa $3 \\times 2$ bo'ladi.",
  },
];

function makeMatrix(size, fillFn) {
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => fillFn(r, c)),
  );
}

function AiTutor() {
  const [size, setSize] = useState(2);
  const [op, setOp] = useState('mul');
  const [scalar, setScalar] = useState(3);
  const [matA, setMatA] = useState([
    [2, 3],
    [1, 4],
  ]);
  const [matB, setMatB] = useState([
    [1, 5],
    [4, 2],
  ]);
  const [calcPulse, setCalcPulse] = useState(0);

  const handleChangeSize = (newSize) => {
    setSize(newSize);
    if (newSize === 2) {
      setMatA([
        [2, 3],
        [1, 4],
      ]);
      setMatB([
        [1, 5],
        [4, 2],
      ]);
    } else {
      setMatA([
        [1, 2, 0],
        [3, -1, 2],
        [0, 4, 1],
      ]);
      setMatB([
        [2, 0, 1],
        [1, 3, -1],
        [4, 2, 0],
      ]);
    }
  };

  const handleRandom = () => {
    const randInt = () => Math.floor(Math.random() * 11) - 4; // -4..6
    setMatA(makeMatrix(size, randInt));
    setMatB(makeMatrix(size, randInt));
    setScalar(Math.floor(Math.random() * 5) + 2);
    setCalcPulse((p) => p + 1);
  };

  const handleClear = () => {
    setMatA(makeMatrix(size, () => 0));
    setMatB(makeMatrix(size, () => 0));
    setCalcPulse((p) => p + 1);
  };

  const A = normalizeMatrix(matA);
  const B = normalizeMatrix(matB);

  let result = A;
  let formulaTex = 'C';
  let steps = [];
  let projectorSummary = '';

  if (op === 'add' || op === 'sub') {
    const sign = op === 'add' ? 1 : -1;
    const sym = op === 'add' ? '+' : '-';
    result = addMatrices(A, B, sign);
    formulaTex = `C = A ${sym} B`;
    projectorSummary = `Har bir katakda mos elementlar ${op === 'add' ? "qo'shildi" : 'ayirildi'}.`;

    const rowSteps = A.map((row, r) => ({
      title: `${r + 1}-satr kataklarini hisoblaymiz`,
      texLines: row.map(
        (_, c) =>
          `c_{${r + 1}${c + 1}} = ${fmtNum(A[r][c])} ${sym} (${fmtNum(B[r][c])}) = ${fmtNum(result[r][c])}`,
      ),
    }));

    steps = [
      {
        title: `Umumiy formula ($${size}\\times ${size}$ matritsalar)`,
        tex: `${matrixToLatex(A)} ${sym} ${matrixToLatex(B)} = ${matrixToLatex(result)}`,
      },
      ...rowSteps,
    ];
  } else if (op === 'mul') {
    result = multiplyMatrices(A, B);
    formulaTex = 'C = A \\times B';
    projectorSummary =
      'Har bir katak uchun A ning satrini B ning ustuniga moslab ko‘paytirib qo‘shdik ("Satr × Ustun").';

    const cellStepRows = A.map((row, r) => ({
      title: `${r + 1}-satr natijalari ($A$ ning ${r + 1}-satri $\\times$ $B$ ustunlari)`,
      texLines: B[0].map((_, c) => {
        const terms = row.map((_, k) => `(${fmtNum(A[r][k])})\\cdot(${fmtNum(B[k][c])})`).join(' + ');
        const products = row.map((_, k) => fmtNum(A[r][k] * B[k][c])).join(' + ');
        return `c_{${r + 1}${c + 1}} = ${terms} = ${products} = ${fmtNum(result[r][c])}`;
      }),
    }));

    steps = [
      {
        title: 'Matritsalarni ko‘paytirish ("Satr $\\times$ Ustun" qoidasi)',
        tex: `${matrixToLatex(A)} \\cdot ${matrixToLatex(B)} = ${matrixToLatex(result)}`,
      },
      ...cellStepRows,
      {
        isCheck: true,
        title: 'Taqqoslash: $B \\times A$ boshqacha chiqadimi?',
        tex: `B \\times A = ${matrixToLatex(multiplyMatrices(B, A))}`,
      },
    ];
  } else if (op === 'scalar') {
    const k = Number(scalar) || 0;
    result = A.map((row) => row.map((v) => v * k));
    formulaTex = `C = ${fmtNum(k)} \\cdot A`;
    projectorSummary = `A matritsaning har bir katagi k = ${fmtNum(k)} soniga ko'paytirildi.`;

    steps = [
      {
        title: `Barcha kataklarni $k = ${fmtNum(k)}$ ga ko'paytiramiz`,
        tex: `${fmtNum(k)} \\cdot ${matrixToLatex(A)} = ${matrixToLatex(result)}`,
      },
      ...A.map((row, r) => ({
        title: `${r + 1}-satr elementlari`,
        texLines: row.map(
          (val, c) => `c_{${r + 1}${c + 1}} = ${fmtNum(k)} \\cdot (${fmtNum(val)}) = ${fmtNum(result[r][c])}`,
        ),
      })),
    ];
  } else {
    result = transposeMatrix(A);
    formulaTex = 'C = A^T';
    projectorSummary = "A matritsaning satrlari natija matritsasining ustunlariga o'tkazildi.";

    steps = [
      {
        title: "Satrlar va ustunlar o'rnini almashtiramiz",
        tex: `A = ${matrixToLatex(A)} \\implies A^T = ${matrixToLatex(result)}`,
      },
      ...A.map((row, r) => ({
        title: `${r + 1}-satr $\\to$ ${r + 1}-ustun`,
        tex: `\\left[${row.map((v) => fmtNum(v)).join(',\\; ')}\\right] \\longrightarrow ${matrixToLatex(row.map((v) => [v]))}`,
      })),
    ];
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
          AI Ustoz — Matritsa Kalkulyatori (2×2 va 3×3)
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          O&apos;lcham va amalni tanlang, kataklarga son kiriting — AI Ustoz har bir katak qanday
          hisoblanganini qadamma-qadam tushuntiradi.
        </p>
      </div>

      {/* O'lcham, amal va tezkor tugmalar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[2, 3].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleChangeSize(n)}
              className={`rounded-xl px-4 py-2 text-sm font-bold ${
                size === n
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <RichMath text={`$${n} \\times ${n}$`} />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'add', label: '$A + B$' },
            { id: 'sub', label: '$A - B$' },
            { id: 'scalar', label: '$k \\cdot A$' },
            { id: 'mul', label: '$A \\times B$' },
            { id: 'transpose', label: '$A^T$' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setOp(item.id)}
              className={`rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
                op === item.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <RichMath text={item.label} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {op === 'scalar' && (
          <label className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold dark:border-slate-700 dark:bg-slate-800">
            <MathTex math="k =" />
            <input
              type="number"
              value={scalar}
              onChange={(e) => setScalar(e.target.value)}
              className="w-16 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-center font-mono dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
        )}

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
          onClick={() => setCalcPulse((p) => p + 1)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-95"
        >
          <Sparkles className="h-4 w-4" />
          <span>✨ Hisobla va tushuntir!</span>
        </button>
      </div>

      {/* Matritsalar kiritish va natija */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
        <MatrixInput label="Matritsa A" matrix={matA} onChange={setMatA} />
        {(op === 'mul' || op === 'add' || op === 'sub') && (
          <MatrixInput label="Matritsa B" matrix={matB} onChange={setMatB} />
        )}
        <MathTex math="=" className="text-xl font-bold text-indigo-600 dark:text-indigo-400" />
        <MatrixView label={`$${formulaTex}$`} matrix={result} />
      </div>

      {/* Proyektor uchun qisqa xulosa */}
      <div
        key={calcPulse}
        className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm font-semibold text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-100 sm:text-base"
      >
        <strong>Proyektor uchun qisqa xulosa:</strong> {projectorSummary}
      </div>

      <TeachingSteps steps={steps} />

      <AiAskPills
        faqs={[
          {
            q: "Nima uchun matritsalarni ko'paytirishda oddiy sonlardek $a_{11}b_{11}$ qilib qo'ya olmaymiz?",
            a: "Matritsalar ko'paytmasi chiziqli almashtirishlarning ketma-ket bajarilishini bildiradi, shuning uchun satrni ustunga skalyar ko'paytirish qoidasi ishlatiladi.",
          },
          {
            q: 'Qachon $A \\cdot B = B \\cdot A$ tenglik bajariladi?',
            a: "Masalan, birlik matritsa $E$ ga ko'paytirganda ($AE = EA = A$) yoki diagonal matritsalarda teng chiqadi, lekin umumiy holda $AB \\neq BA$.",
          },
        ]}
      />
    </div>
  );
}

export default function Topic1({ onSelectTopic }) {
  const topic = getTopicById(1);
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
