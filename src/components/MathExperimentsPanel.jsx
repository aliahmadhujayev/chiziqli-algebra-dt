import { useEffect, useMemo, useState } from 'react';
import { FlaskConical, Sparkles, Sliders } from 'lucide-react';
import { RichMath } from './MathTex';
import { fmtNum } from '../utils/mathHelpers';

const EXPERIMENTS = [
  { id: 'detZero', label: 'Determinant = 0 siri' },
  { id: 'dotOrtho', label: '90° va Skalyar = 0' },
  { id: 'odeStability', label: 'DT Barqarorlik (Tugun/Egar/Spiral)' },
  { id: 'damping', label: 'Tebranish so‘nishi va Rezonans' },
];

export function getDefaultExperimentForTopic(topicId) {
  const id = Number(topicId);
  if (id >= 1 && id <= 5) return 'detZero';
  if (id === 6 || id === 7 || id === 16) return 'dotOrtho';
  if (id === 8 || id === 15) return 'odeStability';
  return 'damping';
}

export default function MathExperimentsPanel({ topicId = 1 }) {
  const [activeExp, setActiveExp] = useState(() => getDefaultExperimentForTopic(topicId));

  // Exp 1: Determinant = 0
  const [r1, setR1] = useState([2.4, 0.8]);
  const [kScale, setKScale] = useState(1.0);
  const [offsetY, setOffsetY] = useState(1.6);

  // Exp 2: Dot product & 90 deg
  const [lenA, setLenA] = useState(2.5);
  const [lenB, setLenB] = useState(2.0);
  const [angleDeg, setAngleDeg] = useState(60);

  // Exp 3: Stability (tau, delta)
  const [tau, setTau] = useState(-1.2);
  const [delta, setDelta] = useState(1.2);

  // Exp 4: Damping & frequency ratio
  const [dampingAlpha, setDampingAlpha] = useState(0.25);
  const [omegaRatio, setOmegaRatio] = useState(0.95);

  useEffect(() => {
    setActiveExp(getDefaultExperimentForTopic(topicId));
  }, [topicId]);

  // Computed results per experiment
  const detResult = useMemo(() => {
    const r2 = [r1[0] * kScale, r1[1] * kScale + offsetY];
    const det = r1[0] * r2[1] - r1[1] * r2[0];
    const area = Math.abs(det);
    const isSingular = area < 0.05;
    return { r2, det, area, isSingular };
  }, [r1, kScale, offsetY]);

  const dotResult = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const cosVal = Math.cos(rad);
    const sinVal = Math.sin(rad);
    const dot = lenA * lenB * cosVal;
    const isOrtho = Math.abs(angleDeg - 90) <= 1;
    return { dot, cosVal, sinVal, bx: lenB * cosVal, by: lenB * sinVal, isOrtho };
  }, [lenA, lenB, angleDeg]);

  const stabResult = useMemo(() => {
    const disc = tau * tau - 4 * delta;
    let kind = '';
    let stability = '';
    let eigText = '';
    if (delta < -0.02) {
      const s = Math.sqrt(disc);
      kind = 'Egar (Saddle)';
      stability = 'Beqaror (ildizlar qarama-qarshi ishorali)';
      eigText = `\\lambda_1 = ${fmtNum((tau + s) / 2)},\\; \\lambda_2 = ${fmtNum((tau - s) / 2)}`;
    } else if (Math.abs(delta) <= 0.02) {
      kind = 'Degenerat chiziq';
      stability = tau > 0 ? 'Beqaror' : 'Neytral/chegaraviy';
      eigText = `\\lambda_1 = ${fmtNum(tau)},\\; \\lambda_2 = 0`;
    } else if (disc < 0) {
      const im = Math.sqrt(-disc) / 2;
      const re = tau / 2;
      eigText = `\\lambda_{1,2} = ${fmtNum(re)} \\pm ${fmtNum(im)}i`;
      if (Math.abs(tau) <= 0.04) {
        kind = 'Markaz (Center)';
        stability = 'Barqaror (yopiq ellipslar, so‘nmaydigan tebranish)';
      } else if (tau < 0) {
        kind = 'Barqaror spiral (Fokus)';
        stability = 'Asimptotik barqaror (ichkariga o‘raluvchi spiral)';
      } else {
        kind = 'Beqaror spiral (Fokus)';
        stability = 'Beqaror (tashqariga ochiluvchi spiral)';
      }
    } else {
      const s = Math.sqrt(disc);
      eigText = `\\lambda_1 = ${fmtNum((tau + s) / 2)},\\; \\lambda_2 = ${fmtNum((tau - s) / 2)}`;
      if (tau < 0) {
        kind = 'Barqaror tugun (Node)';
        stability = 'Asimptotik barqaror (barcha chiziqlar nolga intiladi)';
      } else {
        kind = 'Beqaror tugun (Node)';
        stability = 'Beqaror (traektoriyalar uzoqlashadi)';
      }
    }
    return { disc, kind, stability, eigText };
  }, [tau, delta]);

  const dampResult = useMemo(() => {
    // 2nd order y'' + 2*alpha*y' + y = cos(omega*t); omega0 = 1
    const pts = [];
    for (let i = 0; i <= 90; i += 1) {
      const t = (i / 90) * 16;
      let y = 0;
      if (dampingAlpha < 1) {
        const wd = Math.sqrt(1 - dampingAlpha * dampingAlpha);
        y = Math.exp(-dampingAlpha * t) * Math.cos(wd * t);
      } else if (Math.abs(dampingAlpha - 1) <= 0.05) {
        y = Math.exp(-t) * (1 + t);
      } else {
        const s = Math.sqrt(dampingAlpha * dampingAlpha - 1);
        const r1v = -dampingAlpha + s;
        const r2v = -dampingAlpha - s;
        y = (r1v * Math.exp(r2v * t) - r2v * Math.exp(r1v * t)) / (r1v - r2v);
      }
      pts.push({ t, y });
    }
    const amp = 1 / Math.sqrt((1 - omegaRatio * omegaRatio) ** 2 + (2 * dampingAlpha * omegaRatio) ** 2);
    const regime =
      dampingAlpha < 0.06
        ? 'Garmonik so‘nmas tebranish (α ≈ 0)'
        : dampingAlpha < 0.98
          ? 'Tebranuvchi so‘nish rejimi (kompleks ildizlar)'
          : dampingAlpha <= 1.05
            ? 'Kritik so‘nish (eng tez muvozanatga qaytish)'
            : 'Aperiodik kuchli so‘nish (haqiqiy manfiy ildizlar)';
    return { pts, amp, regime };
  }, [dampingAlpha, omegaRatio]);

  return (
    <section className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 via-white to-slate-50 p-4 shadow-sm dark:border-emerald-900/50 dark:from-emerald-950/25 dark:via-slate-900 dark:to-slate-900 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Matematik Laboratoriya va Tajribalar</span>
          </div>
          <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
            Parametrlarni o&apos;zgartirib qonuniyatni kashf eting
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EXPERIMENTS.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => setActiveExp(exp.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                activeExp === exp.id
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {exp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tajriba 1: Determinant = 0 */}
      {activeExp === 'detZero' && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 flex items-center justify-center rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
            <svg viewBox="-1 -1 10 8" className="h-60 w-full max-w-md">
              <defs>
                <marker id="exp-arr1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M0 1 L9 5 L0 9 z" fill="#4f46e5" />
                </marker>
                <marker id="exp-arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M0 1 L9 5 L0 9 z" fill="#f59e0b" />
                </marker>
              </defs>
              <line x1="-0.5" y1="5.5" x2="8.5" y2="5.5" stroke="#cbd5e1" strokeWidth="0.06" />
              <line x1="1" y1="-0.5" x2="1" y2="6.5" stroke="#cbd5e1" strokeWidth="0.06" />
              {(() => {
                const ox = 1;
                const oy = 5.5;
                const x1 = ox + r1[0];
                const y1 = oy - r1[1];
                const x2 = ox + detResult.r2[0];
                const y2 = oy - detResult.r2[1];
                const xs = x1 + detResult.r2[0];
                const ys = y1 - detResult.r2[1];
                return (
                  <>
                    <polygon
                      points={`${ox},${oy} ${x1},${y1} ${xs},${ys} ${x2},${y2}`}
                      fill={detResult.isSingular ? 'rgba(244,63,94,0.22)' : 'rgba(79,70,229,0.2)'}
                      stroke={detResult.isSingular ? '#f43f5e' : '#4f46e5'}
                      strokeWidth="0.07"
                    />
                    <line x1={ox} y1={oy} x2={x1} y2={y1} stroke="#4f46e5" strokeWidth="0.12" markerEnd="url(#exp-arr1)" />
                    <line x1={ox} y1={oy} x2={x2} y2={y2} stroke="#f59e0b" strokeWidth="0.12" markerEnd="url(#exp-arr2)" />
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOffsetY(0)}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700"
              >
                Satrlarni proporsional qilish (offset = 0)
              </button>
              <button
                type="button"
                onClick={() => { setKScale(1.0); setOffsetY(1.6); }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
              >
                Tiklash
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2 font-bold">
                <Sliders className="h-3.5 w-3.5 text-indigo-500" />
                <span className="w-36">Proporsionallik k = {kScale}</span>
                <input type="range" min="-1" max="2" step="0.1" value={kScale} onChange={(e) => setKScale(Number(e.target.value))} className="flex-1 accent-indigo-600" />
              </label>
              <label className="flex items-center gap-2 font-bold">
                <Sliders className="h-3.5 w-3.5 text-amber-500" />
                <span className="w-36">Og&apos;ish (offset) = {offsetY}</span>
                <input type="range" min="-2.5" max="2.5" step="0.1" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="flex-1 accent-amber-500" />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
              <RichMath
                text={`$A = \\begin{pmatrix} ${fmtNum(r1[0])} & ${fmtNum(r1[1])} \\\\ ${fmtNum(detResult.r2[0])} & ${fmtNum(detResult.r2[1])} \\end{pmatrix},\\quad \\det(A) = ${fmtNum(detResult.det)},\\quad S = |\\det A| = ${fmtNum(detResult.area)}$`}
              />
            </div>

            <div
              className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                detResult.isSingular
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
              }`}
            >
              <p className="flex items-center gap-1.5 font-extrabold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Kuzatilgan qonuniyat:</span>
              </p>
              <p className="mt-1">
                {detResult.isSingular
                  ? "2-satr 1-satrga proporsional bo'lgani uchun (offset = 0) ikki vektor bir to'g'ri chiziqqa tushib qoldi! Parallelogramm yuzi S = 0 ga teng, shuning uchun det(A) = 0 va teskari matritsa mavjud emas."
                  : `Satrlar chiziqli erkli bo'lgani uchun ular S = ${fmtNum(detResult.area)} yuzali parallelogramm hosil qiladi (det(A) ≠ 0, matritsa teskarilanadi).`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tajriba 2: Burchak 90 deg -> Dot = 0 */}
      {activeExp === 'dotOrtho' && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 flex items-center justify-center rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
            <svg viewBox="-3.5 -3.5 7.5 7.5" className="h-60 w-full max-w-md">
              <line x1="-3" y1="0" x2="3.5" y2="0" stroke="#cbd5e1" strokeWidth="0.05" />
              <line x1="0" y1="-3" x2="0" y2="3" stroke="#cbd5e1" strokeWidth="0.05" />
              {/* Vector A along +x */}
              <line x1="0" y1="0" x2={lenA} y2="0" stroke="#4f46e5" strokeWidth="0.14" strokeLinecap="round" />
              {/* Vector B at angleDeg */}
              <line x1="0" y1="0" x2={dotResult.bx} y2={-dotResult.by} stroke="#f59e0b" strokeWidth="0.14" strokeLinecap="round" />
              {/* Projection drop line */}
              <line x1={dotResult.bx} y1={-dotResult.by} x2={dotResult.bx} y2="0" stroke="#10b981" strokeWidth="0.07" strokeDasharray="0.15 0.12" />
              <line x1="0" y1="0" x2={dotResult.bx} y2="0" stroke="#10b981" strokeWidth="0.12" />
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAngleDeg(90)}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700"
              >
                90° (Perpendikulyar qilish)
              </button>
              <button
                type="button"
                onClick={() => setAngleDeg(0)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
              >
                0° (Bir yo&apos;nalish)
              </button>
              <button
                type="button"
                onClick={() => setAngleDeg(135)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
              >
                135° (O&apos;tmas)
              </button>
            </div>

            <div className="space-y-2 text-xs font-bold">
              <label className="flex items-center gap-2">
                <span className="w-32">Burchak θ = {angleDeg}°</span>
                <input type="range" min="0" max="180" step="1" value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} className="flex-1 accent-indigo-600" />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-32">|a| = {lenA}</span>
                <input type="range" min="0.5" max="3.2" step="0.1" value={lenA} onChange={(e) => setLenA(Number(e.target.value))} className="flex-1 accent-indigo-600" />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-32">|b| = {lenB}</span>
                <input type="range" min="0.5" max="3.0" step="0.1" value={lenB} onChange={(e) => setLenB(Number(e.target.value))} className="flex-1 accent-amber-500" />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
              <RichMath
                text={`$\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos(${angleDeg}^\\circ) = ${fmtNum(lenA)}\\cdot${fmtNum(lenB)}\\cdot(${fmtNum(dotResult.cosVal, 3)}) = ${fmtNum(dotResult.dot)}$`}
              />
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <p className="flex items-center gap-1.5 font-extrabold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Kuzatilgan qonuniyat:</span>
              </p>
              <p className="mt-1">
                {dotResult.isOrtho
                  ? "Burchak θ = 90° bo'lganda b vektorning a ga proyeksiyasi (yashil kesma) nuqtaga aylanadi va cos(90°) = 0 bo'lgani uchun skalyar ko'paytma a·b = 0 chiqadi!"
                  : angleDeg < 90
                    ? "O'tkir burchak (θ < 90°) da proyeksiya a bilan bir yo'nalishda va a·b > 0 bo'ladi."
                    : "O'tmas burchak (θ > 90°) da proyeksiya qarama-qarshi yo'naladi va skalyar ko'paytma manfiy (a·b < 0) bo'ladi."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tajriba 3: DT Barqarorlik (trace-det diagrammasi) */}
      {activeExp === 'odeStability' && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 flex items-center justify-center rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
            {/* Puankare (tau, delta) diagrammasi */}
            <svg viewBox="-3.5 -2.5 7 5.5" className="h-60 w-full max-w-md">
              {/* Axes: horizontal tau, vertical delta */}
              <line x1="-3.2" y1="0" x2="3.2" y2="0" stroke="#94a3b8" strokeWidth="0.05" />
              <line x1="0" y1="-2.2" x2="0" y2="2.6" stroke="#94a3b8" strokeWidth="0.05" />
              {/* Parabola delta = tau^2 / 4 (note SVG y is inverted so -delta) */}
              <path
                d={Array.from({ length: 41 }, (_, i) => {
                  const t = -3 + (i / 40) * 6;
                  const d = (t * t) / 4;
                  return `${i === 0 ? 'M' : 'L'} ${t} ${-d}`;
                }).join(' ')}
                fill="none"
                stroke="#6366f1"
                strokeWidth="0.07"
              />
              {/* Current point (tau, -delta) */}
              <circle cx={tau} cy={-delta} r="0.18" fill="#ef4444" stroke="#ffffff" strokeWidth="0.06" />
              <text x="2.6" y="-0.15" fontSize="0.28" fill="#64748b">τ</text>
              <text x="0.15" y="-2.25" fontSize="0.28" fill="#64748b">Δ</text>
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Tugun (barqaror)', t: -2.2, d: 0.8 },
                { label: 'Egar (Saddle)', t: 0.4, d: -1.2 },
                { label: 'Spiral (barqaror)', t: -1.0, d: 1.5 },
                { label: 'Markaz', t: 0, d: 1.5 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => { setTau(p.t); setDelta(p.d); }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 text-xs font-bold">
              <label className="flex items-center gap-2">
                <span className="w-36">Iz τ = tr(A) = {tau}</span>
                <input type="range" min="-2.8" max="2.8" step="0.1" value={tau} onChange={(e) => setTau(Number(e.target.value))} className="flex-1 accent-indigo-600" />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-36">Det Δ = det(A) = {delta}</span>
                <input type="range" min="-2" max="2.5" step="0.1" value={delta} onChange={(e) => setDelta(Number(e.target.value))} className="flex-1 accent-emerald-600" />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
              <RichMath
                text={`$\\lambda^2 - (${fmtNum(tau)})\\lambda + (${fmtNum(delta)}) = 0 \\implies ${stabResult.eigText}$`}
              />
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <p className="flex items-center gap-1.5 font-extrabold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Kuzatilgan qonuniyat — {stabResult.kind}:</span>
              </p>
              <p className="mt-1">{stabResult.stability}.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tajriba 4: Tebranish so'nishi va rezonans */}
      {activeExp === 'damping' && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 flex items-center justify-center rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
            <svg viewBox="0 -1.3 16 2.6" className="h-60 w-full">
              <line x1="0" y1="0" x2="16" y2="0" stroke="#cbd5e1" strokeWidth="0.03" />
              <path
                d={dampResult.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.t} ${-p.y}`).join(' ')}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="0.08"
              />
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-2 text-xs font-bold">
              <label className="flex items-center gap-2">
                <span className="w-40">So&apos;nish koeff. α = {dampingAlpha}</span>
                <input type="range" min="0" max="1.6" step="0.05" value={dampingAlpha} onChange={(e) => setDampingAlpha(Number(e.target.value))} className="flex-1 accent-indigo-600" />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-40">Chastota nisbati ω/ω₀ = {omegaRatio}</span>
                <input type="range" min="0.2" max="1.8" step="0.05" value={omegaRatio} onChange={(e) => setOmegaRatio(Number(e.target.value))} className="flex-1 accent-amber-500" />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900">
              <RichMath
                text={`$y'' + ${fmtNum(2 * dampingAlpha)}y' + y = \\cos(${fmtNum(omegaRatio)}t),\\quad A_{\\text{majburiy}} = ${fmtNum(dampResult.amp)}$`}
              />
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <p className="flex items-center gap-1.5 font-extrabold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Kuzatilgan qonuniyat:</span>
              </p>
              <p className="mt-1">
                {dampResult.regime}. Tashqi chastota xususiy chastotaga yaqinlashganda (ω/ω₀ → 1) va α kichik bo&apos;lganda amplituda keskin oshadi (rezonans, joriy amplituda: {fmtNum(dampResult.amp)}).
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
