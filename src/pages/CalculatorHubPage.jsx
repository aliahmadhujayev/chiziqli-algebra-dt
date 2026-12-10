import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  UploadCloud,
  Sparkles,
  Trash2,
  Shuffle,
  AlertTriangle,
  CheckCircle2,
  FileImage,
  ClipboardPaste,
  Camera,
  VideoOff,
  RefreshCw,
} from 'lucide-react';
import MatrixInput, { normalizeMatrix } from '../components/MatrixInput';
import { MatrixView, TipBox } from '../components/MathBlock';
import { MathTex, RichMath } from '../components/MathTex';
import { TeachingSteps } from '../components/AiTutorBox';
import { useLanguage } from '../context/LanguageContext';
import { callAiUstoz } from '../utils/aiClient';
import { compressImageFile, compressVideoFrame } from '../utils/imageUtils';
import {
  addMatrices,
  detN,
  findBestLaplaceLine,
  fmtNum,
  invertMatrix,
  matrixToLatex,
  minorMatrix,
  multiplyMatrices,
  rrefWithSteps,
  toLatexFrac,
  transposeMatrix,
} from '../utils/mathHelpers';

function resizeMatrix(mat, nextSize, fillZeroBias = false) {
  return Array.from({ length: nextSize }, (_, r) =>
    Array.from({ length: nextSize }, (__, c) => {
      if (mat[r] && mat[r][c] !== undefined) return mat[r][c];
      if (fillZeroBias && (r + c) % 2 === 1) return 0;
      return r === c ? 1 : 0;
    }),
  );
}

function makeRandomMatrix(size, zeroChance = 0.25) {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () =>
      Math.random() < zeroChance ? 0 : Math.floor(Math.random() * 9) - 3,
    ),
  );
}

/* -------------------------------------------------------------------------- */
/*  1-TAB: Interaktiv Matematik Kalkulyator                                   */
/* -------------------------------------------------------------------------- */

const OPS = [
  { id: 'add', label: 'Qo‘shish / Ayirish (A ± B)', sizes: [2, 3] },
  { id: 'mul', label: 'Ko‘paytirish (A × B)', sizes: [2, 3] },
  { id: 'transpose', label: 'Transponirlash (Aᵀ)', sizes: [2, 3] },
  { id: 'det', label: 'Determinant (Laplas, 2×2–5×5)', sizes: [2, 3, 4, 5] },
  { id: 'inv', label: 'Teskari matritsa (A⁻¹)', sizes: [2, 3] },
  { id: 'rank', label: 'Matritsa rangi (Gauss–Jordan)', sizes: [2, 3, 4] },
];

function InteractiveCalculatorTab() {
  const [op, setOp] = useState('det');
  const [size, setSize] = useState(3);
  const [addSign, setAddSign] = useState(1);
  const [matA, setMatA] = useState([
    [2, 0, -1],
    [1, 3, 0],
    [4, -2, 1],
  ]);
  const [matB, setMatB] = useState([
    [1, 2, 0],
    [-1, 1, 3],
    [2, 0, -1],
  ]);

  const currentOpMeta = OPS.find((o) => o.id === op) || OPS[0];

  const handleOpChange = (nextOp) => {
    const meta = OPS.find((o) => o.id === nextOp) || OPS[0];
    setOp(nextOp);
    if (!meta.sizes.includes(size)) {
      const nextSize = meta.sizes[0];
      setSize(nextSize);
      setMatA((prev) => resizeMatrix(prev, nextSize, nextSize >= 4));
      setMatB((prev) => resizeMatrix(prev, nextSize, false));
    }
  };

  const handleSizeChange = (nextSize) => {
    setSize(nextSize);
    setMatA((prev) => resizeMatrix(prev, nextSize, nextSize >= 4));
    setMatB((prev) => resizeMatrix(prev, nextSize, false));
  };

  const handleRandom = () => {
    if (op === 'inv') {
      // Xosmas (det != 0) matritsa generatsiya qilamiz
      let candidate = makeRandomMatrix(size, 0.15);
      for (let attempt = 0; attempt < 8; attempt += 1) {
        if (Math.abs(detN(candidate)) > 0.5) break;
        candidate = makeRandomMatrix(size, 0.15);
      }
      setMatA(candidate);
      return;
    }
    setMatA(makeRandomMatrix(size, op === 'det' && size >= 4 ? 0.45 : 0.2));
    setMatB(makeRandomMatrix(size, 0.2));
  };

  const calc = useMemo(() => {
    const A = normalizeMatrix(matA);
    const B = normalizeMatrix(matB);

    if (op === 'add') {
      const C = addMatrices(A, B, addSign);
      const sym = addSign > 0 ? '+' : '-';
      const detailLines = C.map((row, r) =>
        row
          .map(
            (val, c) =>
              `c_{${r + 1}${c + 1}} = ${fmtNum(A[r][c])} ${sym} (${fmtNum(B[r][c])}) = ${fmtNum(val)}`,
          )
          .join(', \\quad '),
      );
      return {
        resultMatrix: C,
        resultLabel: addSign > 0 ? 'A + B' : 'A - B',
        steps: [
          {
            title: `1-qadam: Mos kataklarni ${addSign > 0 ? "qo'shamiz" : 'ayiramiz'}`,
            texLines: detailLines,
            explanation: `Bir xil $i, j$ o'rindagi elementlar alohida ${addSign > 0 ? "qo'shildi" : 'ayirildi'}.`,
          },
          {
            isCheck: true,
            title: '2-qadam: Yakuniy natija matritsasi',
            tex: `${matrixToLatex(A)} ${sym} ${matrixToLatex(B)} = ${matrixToLatex(C)}`,
          },
        ],
      };
    }

    if (op === 'mul') {
      const C = multiplyMatrices(A, B);
      const detailLines = C.map((row, r) =>
        row
          .map((val, c) => {
            const terms = A[r]
              .map((aVal, k) => `(${fmtNum(aVal)})\\cdot(${fmtNum(B[k][c])})`)
              .join(' + ');
            return `c_{${r + 1}${c + 1}} = ${terms} = ${fmtNum(val)}`;
          })
          .join(' \\\\[4pt] '),
      );
      return {
        resultMatrix: C,
        resultLabel: 'A × B',
        steps: [
          {
            title: '1-qadam: "Satr × Ustun" qoidasi bilan har bir katakni hisoblaymiz',
            texLines: detailLines,
            explanation: 'Chap matritsaning $i$-satri o‘ng matritsaning $j$-ustuniga ko‘paytirildi.',
          },
          {
            isCheck: true,
            title: '2-qadam: Ko‘paytma matritsa',
            tex: `${matrixToLatex(A)} \\cdot ${matrixToLatex(B)} = ${matrixToLatex(C)}`,
          },
        ],
      };
    }

    if (op === 'transpose') {
      const AT = transposeMatrix(A);
      return {
        resultMatrix: AT,
        resultLabel: 'Aᵀ',
        steps: [
          {
            title: '1-qadam: Satrlar va ustunlar o‘rnini almashtiramiz',
            tex: `A = ${matrixToLatex(A)} \\quad\\implies\\quad A^T = ${matrixToLatex(AT)}`,
            explanation: '1-satr 1-ustunga, 2-satr 2-ustunga aylandi.',
          },
        ],
      };
    }

    if (op === 'det') {
      const best = findBestLaplaceLine(A);
      const totalDet = detN(A);
      const n = A.length;
      const lineName = best.type === 'row' ? `${best.index + 1}-satr` : `${best.index + 1}-ustun`;

      const expansionTerms = [];
      for (let i = 0; i < n; i += 1) {
        const r = best.type === 'row' ? best.index : i;
        const c = best.type === 'row' ? i : best.index;
        const val = A[r][c];
        const sign = (r + c) % 2 === 0 ? 1 : -1;
        const minorDet = detN(minorMatrix(A, r, c));
        expansionTerms.push(
          `${sign > 0 ? '+' : '-'} (${fmtNum(val)}) \\cdot (${fmtNum(minorDet)})`,
        );
      }

      return {
        scalarResult: `det(A) = ${fmtNum(totalDet)}`,
        steps: [
          {
            title: `1-qadam: Eng ko'p nol bor chiziqni tanlaymiz — ${lineName} (${best.zeros} ta nol)`,
            tex: `\\det(A) = ${matrixToLatex(A, { brackets: 'vmatrix' })}`,
            explanation: `Laplas teoremasida eng ko'p 0 qatnashgan ${lineName} hisoblashni eng oson qiladi.`,
          },
          {
            title: '2-qadam: Shaxmat ishorasi (+ / -) va minorlar bo‘yicha yoyilma',
            tex: `\\det(A) = ${expansionTerms.join(' ')}`,
            explanation: 'Har bir element o‘z satri va ustunini yopishdan qolgan kichik determinantga ko‘paytirildi.',
          },
          {
            isCheck: true,
            title: '3-qadam: Yakuniy determinant qiymati',
            tex: `\\det(A) = ${fmtNum(totalDet)}`,
            explanation:
              Math.abs(totalDet) < 1e-8
                ? 'Determinant 0 chiqdi — bu matritsaga teskari matritsa mavjud emas.'
                : 'Determinant 0 dan farqli — matritsa xosmas!',
          },
        ],
      };
    }

    if (op === 'inv') {
      const detVal = detN(A);
      const invRes = invertMatrix(A);

      if (!invRes.invertible) {
        return {
          error: `det(A) = ${fmtNum(detVal)} (0 ga teng). Determinant 0 bo'lgani uchun teskari matritsa A⁻¹ mavjud emas!`,
          steps: [
            {
              title: '1-qadam: Determinantni tekshiramiz',
              tex: `\\det(A) = 0`,
              explanation: "Teskari matritsa mavjud bo'lishi uchun $\\det(A) \\neq 0$ bo'lishi shart.",
            },
          ],
        };
      }

      const verifyE = multiplyMatrices(A, invRes.inverse);
      return {
        resultMatrix: invRes.inverse,
        resultLabel: 'A⁻¹ (kasr shaklida)',
        fractionMode: true,
        steps: [
          {
            title: '1-qadam: Determinant 0 ga teng emasligini tekshiramiz',
            tex: `\\det(A) = ${toLatexFrac(detVal)} \\neq 0 \\; \\checkmark`,
            explanation: 'Matritsa xosmas — yagona teskari matritsa $A^{-1}$ mavjud!',
          },
          {
            title: `2-qadam: Kengaytirilgan [A | E] matritsa ustida Gauss–Jordan (${invRes.steps.length} qadam)`,
            tex: `\\left[A \\mid E\\right] \\;\\longrightarrow\\; \\left[E \\mid A^{-1}\\right] = \\left[E \\mid ${matrixToLatex(invRes.inverse, { fractionMode: true })}\\right]`,
            explanation: 'Chap tomon birlik matritsa $E$ ga aylanganda o‘ng tomonda $A^{-1}$ hosil bo‘ladi.',
          },
          {
            isCheck: true,
            title: '3-qadam: Tekshiruv (A · A⁻¹ = E)',
            tex: `${matrixToLatex(A)} \\cdot ${matrixToLatex(invRes.inverse, { fractionMode: true })} = ${matrixToLatex(verifyE, { fractionMode: true })}`,
            explanation: 'Ko‘paytma aniq birlik matritsa $E$ ni berdi!',
          },
        ],
      };
    }

    // op === 'rank'
    const { rref, rank, steps: rrefSteps } = rrefWithSteps(A);
    return {
      resultMatrix: rref,
      resultLabel: 'Zinapoya (RREF)',
      fractionMode: true,
      scalarResult: `rank(A) = ${rank}`,
      steps: [
        ...rrefSteps.slice(0, 6).map((st, idx) => ({
          title: `${idx + 1}-qadam: ${st.title}`,
          tex: matrixToLatex(st.matrix, { fractionMode: true }),
          explanation: st.description,
        })),
        {
          isCheck: true,
          title: `Yakuniy natija: Nolga teng bo'lmagan satrlar soni = ${rank}`,
          tex: `r(A) = ${rank}`,
          explanation: `Matritsani zinapoyasimon ko'rinishga keltirganimizda ${rank} ta nolmas satr qoldi — demak matritsa rangi ${rank}!`,
        },
      ],
    };
  }, [op, addSign, matA, matB]);

  return (
    <div className="space-y-6">
      {/* Amal tanlash */}
      <div className="flex flex-wrap gap-2">
        {OPS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleOpChange(item.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
              op === item.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* O'lcham va parametrlar paneli */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            O&apos;lcham:
          </span>
          <div className="flex gap-1.5">
            {currentOpMeta.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSizeChange(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  size === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-700 ring-1 ring-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'
                }`}
              >
                {s}×{s}
              </button>
            ))}
          </div>

          {op === 'add' && (
            <div className="flex gap-1.5 border-l border-slate-300 pl-3 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setAddSign(1)}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  addSign > 0
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-700 ring-1 ring-slate-300 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                Qo&apos;shish (+)
              </button>
              <button
                type="button"
                onClick={() => setAddSign(-1)}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                  addSign < 0
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-slate-700 ring-1 ring-slate-300 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                Ayirish (−)
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleRandom}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>Tasodifiy misol</span>
        </button>
      </div>

      {/* Matritsa kiritish va tezkor natija */}
      <div className="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <MatrixInput
          matrix={matA}
          onChange={setMatA}
          label="Matritsa A"
          brackets={op === 'det' ? 'bars' : 'square'}
        />

        {(op === 'add' || op === 'mul') && (
          <>
            <span className="text-2xl font-black text-indigo-600">
              {op === 'mul' ? '×' : addSign > 0 ? '+' : '−'}
            </span>
            <MatrixInput matrix={matB} onChange={setMatB} label="Matritsa B" />
          </>
        )}

        <span className="text-2xl font-black text-slate-400">=</span>

        {calc.error ? (
          <div className="max-w-sm rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
            {calc.error}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {calc.scalarResult && (
              <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 px-5 py-3 text-lg font-extrabold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-100">
                {calc.scalarResult}
              </div>
            )}
            {calc.resultMatrix && (
              <MatrixView
                matrix={calc.resultMatrix}
                label={calc.resultLabel}
                fractionMode={Boolean(calc.fractionMode)}
              />
            )}
          </div>
        )}
      </div>

      <TeachingSteps steps={calc.steps} title="Bosqichma-bosqich hisoblash va izoh" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  2-TAB: Suratdan masala yechish (Photo Solver)                             */
/* -------------------------------------------------------------------------- */

function PhotoSolverTab({ onSwitchToCalculator, cameraRequestCount = 0 }) {
  const { lang } = useLanguage();
  const [imageData, setImageData] = useState(null);
  const [extraHint, setExtraHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState('');
  const [errorInfo, setErrorInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');

  const fileRef = useRef(null);
  const captureInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  };

  const startCamera = async (mode = facingMode) => {
    setErrorInfo(null);
    if (!navigator?.mediaDevices?.getUserMedia) {
      captureInputRef.current?.click();
      return;
    }
    stopCameraStream();
    setCameraBusy(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setErrorInfo({
        code: 'CAMERA_DENIED',
        error:
          "Kameraga ruxsat berilmadi yoki qurilmada kamera topilmadi. «Rasm fayl / Mobil kamera» tugmasi orqali rasm yuklashingiz mumkin.",
      });
    } finally {
      setCameraBusy(false);
    }
  };

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (cameraRequestCount > 0) {
      startCamera(facingMode);
    }
  }, [cameraRequestCount]);

  const handleFile = async (file) => {
    if (!file) return;
    setErrorInfo(null);
    setSolution('');
    try {
      const compressed = await compressImageFile(file, 1600, 0.85);
      setImageData(compressed);
    } catch (err) {
      setErrorInfo({ code: 'IMAGE_ERROR', error: err.message });
    }
  };

  // Ctrl+V orqali skrinshotni to'g'ridan-to'g'ri joylash
  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            handleFile(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const solveImagePayload = async (imgObj) => {
    if (!imgObj || loading) return;
    setLoading(true);
    setErrorInfo(null);
    setSolution('');

    const res = await callAiUstoz({
      mode: 'photo',
      imageBase64: imgObj.base64,
      mediaType: imgObj.mediaType,
      prompt: extraHint,
      lang,
    });

    setLoading(false);
    if (!res.ok) {
      setErrorInfo({ code: res.code, error: res.error });
      return;
    }
    setSolution(res.reply);
  };

  const handleSolvePhoto = async () => {
    await solveImagePayload(imageData);
  };

  const handleCaptureAndSolve = async () => {
    if (!videoRef.current) return;
    try {
      const captured = compressVideoFrame(videoRef.current, 1600, 0.86);
      stopCameraStream();
      setImageData(captured);
      await solveImagePayload(captured);
    } catch (err) {
      setErrorInfo({ code: 'CAMERA_CAPTURE_ERROR', error: err.message });
    }
  };

  const handleFlipCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const handleClear = () => {
    stopCameraStream();
    setImageData(null);
    setExtraHint('');
    setSolution('');
    setErrorInfo(null);
  };

  return (
    <div className="space-y-6">
      {cameraOpen && (
        <div className="overflow-hidden rounded-2xl border-2 border-indigo-500 bg-slate-950 p-4 text-white shadow-lg">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <Camera className="h-4 w-4 text-emerald-400" />
              <span>Kamerani misolga qarating va «Rasmga olib yechish» ni bosing</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleFlipCamera}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold hover:bg-slate-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Kamerani aylantirish</span>
              </button>
              <button
                type="button"
                onClick={stopCameraStream}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-800 bg-rose-950/60 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-900/60"
              >
                <VideoOff className="h-3.5 w-3.5" />
                <span>Yopish</span>
              </button>
            </div>
          </div>

          <div className="relative mx-auto aspect-video max-w-3xl overflow-hidden rounded-xl bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-6 rounded-xl border-2 border-dashed border-emerald-400/80 shadow-[0_0_0_9999px_rgba(2,6,23,0.3)]">
              <span className="absolute -top-3 left-4 rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                Misolni shu ramkaga qarating
              </span>
            </div>
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleCaptureAndSolve}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-500 disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
              <span>📸 Rasmga olib darhol yechish</span>
            </button>
          </div>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) handleFile(dropped);
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
            : 'border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/30'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="hidden"
        />
        <input
          ref={captureInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) {
              compressImageFile(f, 1600, 0.85)
                .then((compressed) => {
                  setImageData(compressed);
                  solveImagePayload(compressed);
                })
                .catch((err) => setErrorInfo({ code: 'IMAGE_ERROR', error: err.message }));
            }
          }}
          className="hidden"
        />

        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          <UploadCloud className="h-7 w-7" />
        </div>
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
          Kamerani qarating, rasm tashlang yoki Ctrl+V bosing
        </h3>
        <p className="mt-1 max-w-xl text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
          Kamerani misolga qaratib rasmga olsangiz, AI Ustoz masalani tanib qadamma-qadam yechib ko&apos;rsatadi.
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => startCamera(facingMode)}
            disabled={cameraBusy}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
          >
            <Camera className="h-4 w-4" />
            <span>{cameraBusy ? 'Kamera ochilmoqda...' : 'Kamerani ochish'}</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <FileImage className="h-4 w-4" />
            <span>Fayldan rasm tanlash</span>
          </button>
          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <ClipboardPaste className="h-4 w-4 text-indigo-500" />
            <span>Yoki Ctrl+V (Skrinshot)</span>
          </span>
        </div>
      </div>

      {imageData && (
        <div className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-5">
          <div className="space-y-2 lg:col-span-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Yuklangan rasm ({imageData.width}×{imageData.height}, {imageData.approxKb} KB)
            </p>
            <img
              src={imageData.dataUrl}
              alt="Yuklangan masala"
              className="max-h-72 w-full rounded-xl border border-slate-200 object-contain dark:border-slate-700"
            />
          </div>

          <div className="flex flex-col justify-between space-y-4 lg:col-span-3">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-800 dark:text-slate-200">
                Qo&apos;shimcha ko&apos;rsatma (ixtiyoriy):
              </label>
              <input
                type="text"
                value={extraHint}
                onChange={(e) => setExtraHint(e.target.value)}
                placeholder="Masalan: Determinantini Laplas usulida hisoblab bering..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Trash2 className="h-4 w-4" />
                <span>Tozalash</span>
              </button>
              <button
                type="button"
                onClick={handleSolvePhoto}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                <span>{loading ? 'AI Ustoz yechmoqda...' : '✨ Rasmni AI Ustoz bilan yechish'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {errorInfo && (
        <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
          <div className="flex items-start gap-2.5 font-bold">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1">
              <p>{errorInfo.error}</p>
              <p className="text-xs font-medium opacity-85">
                Eslatma: Vercel Project Settings → Environment Variables bo&apos;limiga{' '}
                <code>GEMINI_API_KEY</code> (yoki <code>ANTHROPIC_API_KEY</code>) qo&apos;shilsa, Kamera &amp; Photo Solver to&apos;liq ishlaydi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchToCalculator}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
          >
            <Calculator className="h-4 w-4" />
            <span>Offline Matematik Kalkulyatorga o&apos;tish →</span>
          </button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 text-sm font-extrabold text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-600" />
          <span>AI Ustoz rasmdagi misolni tanib, bosqichma-bosqich yechmoqda...</span>
        </div>
      )}

      {solution && (
        <div className="space-y-4 rounded-2xl border-2 border-emerald-300 bg-white p-5 shadow-sm dark:border-emerald-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              <h4 className="text-base font-extrabold sm:text-lg">
                Tanilgan masala va qadamma-qadam yechimi
              </h4>
            </div>
            <button
              type="button"
              onClick={() => startCamera(facingMode)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Yana kameraga olish</span>
            </button>
          </div>
          <div className="space-y-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200 sm:text-base">
            {solution.split('\n').map((line, i) =>
              line.trim() ? (
                <p key={i}>
                  <RichMath text={line} />
                </p>
              ) : (
                <div key={i} className="h-1" />
              ),
            )}
          </div>
        </div>
      )}

      <TipBox title="Aniq tanilishi uchun maslahat">
        <span>
          Formula yorug&apos; joyda va aniq fokus bilan rasmga olingan bo&apos;lsa, AI Ustoz
          matritsa kataklari va differensial belgilarni 100% aniqlikda o&apos;qiydi.
        </span>
      </TipBox>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Asosiy Kalkulyator sahifasi (#kalkulyator)                                */
/* -------------------------------------------------------------------------- */

export default function CalculatorHubPage() {
  const [tab, setTab] = useState('calc'); // 'calc' | 'photo'
  const [cameraRequestCount, setCameraRequestCount] = useState(0);
  const { t } = useLanguage();

  const handleOpenCameraSolver = () => {
    setTab('photo');
    setCameraRequestCount((c) => c + 1);
  };

  return (
    <div className="lesson-surface space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Calculator className="h-3.5 w-3.5" />
              <span>Offline + Kamera AI Vision</span>
            </span>
            <h1 className="lesson-title mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {t('nav.calculator', 'Kalkulyator & Photo Solver')}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Matritsa va determinant amallarini qadamma-qadam hisoblang yoki kamerani misolga
              qaratib tanib yechim oling.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('calc')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                tab === 'calc'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Calculator className="h-4 w-4" />
              <span>1. Interaktiv Matematik Kalkulyator</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('photo')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                tab === 'photo'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <FileImage className="h-4 w-4" />
              <span>2. Suratdan yechish (Photo Solver)</span>
            </button>
            <button
              type="button"
              onClick={handleOpenCameraSolver}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-rose-700"
            >
              <Camera className="h-4 w-4" />
              <span>Kamera bilan yechish</span>
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        {tab === 'calc' ? (
          <InteractiveCalculatorTab />
        ) : (
          <PhotoSolverTab
            onSwitchToCalculator={() => setTab('calc')}
            cameraRequestCount={cameraRequestCount}
          />
        )}
      </section>
    </div>
  );
}
