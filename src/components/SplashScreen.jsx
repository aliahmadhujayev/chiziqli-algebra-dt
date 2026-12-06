import { useEffect, useState } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';

const FLOATING_SYMBOLS = [
  { text: 'det(A)', top: '14%', left: '9%', delay: '0s', size: 'text-xl sm:text-2xl' },
  { text: '∫', top: '20%', right: '11%', delay: '0.7s', size: 'text-3xl sm:text-4xl' },
  { text: 'λ', bottom: '24%', left: '12%', delay: '1.2s', size: 'text-3xl sm:text-4xl' },
  { text: 'dy/dx', top: '48%', right: '8%', delay: '0.4s', size: 'text-lg sm:text-2xl' },
  { text: 'A⁻¹', bottom: '18%', right: '14%', delay: '1.5s', size: 'text-xl sm:text-2xl' },
  { text: 'Σ', top: '44%', left: '7%', delay: '0.9s', size: 'text-3xl sm:text-4xl' },
];

export default function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 2400; // ~2.4s to'lish animatsiyasi, keyin tugma bosilishini kutadi
    let rafId;

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSkip = () => {
    if (exiting) return;
    setProgress(100);
    setExiting(true);
    setTimeout(() => {
      onComplete?.();
    }, 340);
  };

  const statusText =
    progress < 42
      ? 'Matritsalar yuklanmoqda...'
      : progress < 86
        ? 'Grafiklar sozlanmoqda...'
        : "Tayyor! Kirish uchun «O'tkazib yuborish» ni bosing";

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 text-white transition-all duration-[400ms] ease-out ${
        exiting ? 'pointer-events-none scale-105 opacity-0' : 'scale-100 opacity-100'
      }`}
      role="dialog"
      aria-label="Kirish ekrani"
    >
      {/* Xira yonib turuvchi koordinata to'ri (grid) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(129, 140, 248, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(129, 140, 248, 0.22) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Markaziy yumshoq nur */}
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-indigo-500/20 blur-3xl" />

      {/* Sekin suzib yuruvchi matematik belgilar */}
      {FLOATING_SYMBOLS.map((sym) => (
        <span
          key={sym.text}
          className={`animate-splash-float pointer-events-none absolute select-none font-mono font-extrabold text-indigo-200/30 ${sym.size}`}
          style={{
            top: sym.top,
            bottom: sym.bottom,
            left: sym.left,
            right: sym.right,
            animationDelay: sym.delay,
          }}
        >
          {sym.text}
        </span>
      ))}

      {/* Asosiy markaziy kontent */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Universitet va kafedra badgi */}
        <div
          className="animate-splash-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-indigo-100 backdrop-blur-md sm:text-sm"
          style={{ animationDelay: '0.05s' }}
        >
          <GraduationCap className="h-4 w-4 shrink-0 text-amber-300" />
          <span>QO&apos;QON UNIVERSITETI • Raqamli texnologiyalar va matematika kafedrasi</span>
        </div>

        {/* Matritsa qavslari va ichidagi SVG to'lqin */}
        <div className="mb-6 flex items-center justify-center gap-2 sm:gap-4">
          <svg
            viewBox="0 0 36 110"
            className="animate-bracket-left h-24 w-8 text-sky-400 drop-shadow-[0_0_12px_rgba(56,189,248,0.65)] sm:h-28 sm:w-10"
            fill="none"
          >
            <path
              d="M28 6 H10 V104 H28"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <svg
            viewBox="0 0 220 100"
            className="h-24 w-48 sm:h-28 sm:w-60"
            fill="none"
            aria-hidden="true"
          >
            {/* O'qlar */}
            <line x1="8" y1="50" x2="212" y2="50" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
            <line x1="110" y1="8" x2="110" y2="92" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
            {/* Chiziluvchi differensial tenglama sinusoidasi */}
            <path
              d="M 14 50 C 32 10, 56 10, 74 50 C 92 90, 116 90, 134 50 C 152 14, 176 14, 206 50"
              stroke="url(#splashWaveGrad)"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="animate-draw-wave"
            />
            <defs>
              <linearGradient id="splashWaveGrad" x1="14" y1="50" x2="206" y2="50" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
          </svg>

          <svg
            viewBox="0 0 36 110"
            className="animate-bracket-right h-24 w-8 text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.65)] sm:h-28 sm:w-10"
            fill="none"
          >
            <path
              d="M8 6 H26 V104 H8"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Asosiy sarlavha */}
        <h1
          className="animate-splash-fade-up text-2xl font-black tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-5xl"
          style={{ animationDelay: '0.25s' }}
        >
          Chiziqli Algebra &amp; Defferensial Tenglamalar
        </h1>
        <p
          className="animate-splash-fade-up mt-2.5 text-sm font-semibold tracking-wide text-indigo-200 sm:text-lg"
          style={{ animationDelay: '0.4s' }}
        >
          Interaktiv vizual darslik • 15 ta mavzu
        </p>

        {/* O'qituvchi (Tuzuvchi) bloki */}
        <div
          className="animate-splash-fade-up mt-7 w-full max-w-md rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md"
          style={{ animationDelay: '0.65s' }}
        >
          <div className="flex flex-wrap items-center justify-center gap-2 text-base font-extrabold text-white sm:text-lg">
            <span>Tuzuvchi: F.Sh.Borotov,</span>
            <span className="inline-flex items-center rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-400/25 to-sky-400/25 px-2.5 py-0.5 text-xs font-black tracking-wider text-amber-200 shadow-xs sm:text-sm">
              PhD
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-200 sm:text-sm">
            Raqamli texnologiyalar va matematika kafedrasi katta o&apos;qituvchisi
          </p>
        </div>

        {/* Progress bar */}
        <div
          className="animate-splash-fade-up mt-8 w-full max-w-sm space-y-2"
          style={{ animationDelay: '0.3s' }}
        >
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400 shadow-[0_0_12px_rgba(56,189,248,0.8)] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-bold text-indigo-200 sm:text-sm">
            <span>{statusText}</span>
            <span className="font-mono">{progress}%</span>
          </div>
        </div>
      </div>

      {/* O'tkazib yuborish tugmasi */}
      <button
        type="button"
        onClick={handleSkip}
        className={`fixed right-5 bottom-5 z-20 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold backdrop-blur-md transition sm:text-sm ${
          progress >= 100
            ? 'border border-emerald-300/70 bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-[0_0_20px_rgba(52,211,153,0.45)] hover:brightness-110'
            : 'border border-white/25 bg-white/10 text-slate-100 hover:bg-white/20'
        }`}
      >
        <span>O&apos;tkazib yuborish</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
