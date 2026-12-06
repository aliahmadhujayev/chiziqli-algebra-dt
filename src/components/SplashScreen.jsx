import { useEffect, useState } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';

const FLOATING_SYMBOLS = [
  { id: 'det', text: 'det(A)', top: '16%', left: '8%', delay: '0s', duration: '4.8s', size: 'text-2xl sm:text-3xl' },
  { id: 'int', text: '∫', top: '22%', right: '11%', delay: '0.6s', duration: '5.2s', size: 'text-4xl sm:text-5xl' },
  { id: 'lam1', text: 'λ', top: '42%', left: '7%', delay: '1.1s', duration: '4.5s', size: 'text-4xl sm:text-5xl' },
  { id: 'dydx', isFrac: true, top: '46%', right: '8%', delay: '0.3s', duration: '5.4s', size: 'text-xl sm:text-2xl' },
  { id: 'inv', text: 'A⁻¹', bottom: '20%', right: '13%', delay: '1.4s', duration: '4.9s', size: 'text-2xl sm:text-3xl' },
  { id: 'sig', text: 'Σ', bottom: '22%', left: '11%', delay: '0.8s', duration: '5.6s', size: 'text-4xl sm:text-5xl' },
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

      {/* Markaziy yumshoq nurlanish (uzluksiz pulsatsiya) */}
      <div className="animate-orb-pulse pointer-events-none absolute h-[440px] w-[440px] rounded-full bg-indigo-500/25 blur-3xl" />

      {/* Sekin suzib yuruvchi aniq matematik belgilar */}
      {FLOATING_SYMBOLS.map((sym) => (
        <div
          key={sym.id}
          className={`animate-splash-float pointer-events-none absolute select-none font-serif italic font-bold text-indigo-100/75 drop-shadow-[0_0_12px_rgba(129,140,248,0.4)] ${sym.size}`}
          style={{
            top: sym.top,
            bottom: sym.bottom,
            left: sym.left,
            right: sym.right,
            animationDelay: sym.delay,
            animationDuration: sym.duration,
          }}
        >
          {sym.isFrac ? (
            <span className="inline-flex flex-col items-center leading-none">
              <span className="border-b border-indigo-200/70 px-1 pb-0.5">dy</span>
              <span className="pt-0.5">dx</span>
            </span>
          ) : (
            sym.text
          )}
        </div>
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

        {/* Matritsa qavslari va ichidagi uzluksiz oquvchi ikkita SVG to'lqin */}
        <div className="mb-6 flex items-center justify-center gap-2 sm:gap-4">
          <svg
            viewBox="0 0 36 110"
            className="animate-bracket-left h-24 w-8 text-sky-400 drop-shadow-[0_0_14px_rgba(56,189,248,0.85)] sm:h-28 sm:w-10"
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
            viewBox="0 0 240 108"
            className="h-24 w-52 sm:h-28 sm:w-64"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="splashWaveClip">
                <rect x="0" y="0" width="240" height="108" rx="8" />
              </clipPath>
              <linearGradient id="splashWaveGrad1" x1="0" y1="54" x2="240" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
              <linearGradient id="splashWaveGrad2" x1="0" y1="54" x2="240" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="50%" stopColor="#2dd4bf" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>

            {/* O'qlar */}
            <line x1="6" y1="54" x2="234" y2="54" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
            <line x1="120" y1="8" x2="120" y2="100" stroke="rgba(148,163,184,0.25)" strokeWidth="1.2" />

            {/* Uzluksiz oquvchi ikkita to'lqin (120px davriy sinusoida) */}
            <g clipPath="url(#splashWaveClip)">
              <g className="animate-wave-flow">
                <path
                  d="M 0 54 C 20 12, 40 12, 60 54 C 80 96, 100 96, 120 54 C 140 12, 160 12, 180 54 C 200 96, 220 96, 240 54 C 260 12, 280 12, 300 54 C 320 96, 340 96, 360 54 C 380 12, 400 12, 420 54 C 440 96, 460 96, 480 54"
                  stroke="url(#splashWaveGrad1)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.7))' }}
                />
              </g>
              <g className="animate-wave-flow-reverse">
                <path
                  d="M 0 54 C 20 92, 40 92, 60 54 C 80 16, 100 16, 120 54 C 140 92, 160 92, 180 54 C 200 16, 220 16, 240 54 C 260 92, 280 92, 300 54 C 320 16, 340 16, 360 54 C 380 92, 400 92, 420 54 C 440 16, 460 16, 480 54"
                  stroke="url(#splashWaveGrad2)"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  opacity="0.88"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(52, 211, 153, 0.65))' }}
                />
              </g>
            </g>
          </svg>

          <svg
            viewBox="0 0 36 110"
            className="animate-bracket-right h-24 w-8 text-purple-400 drop-shadow-[0_0_14px_rgba(192,132,252,0.85)] sm:h-28 sm:w-10"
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
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15 p-0.5">
            <div
              className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400 shadow-[0_0_12px_rgba(56,189,248,0.8)] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            >
              <span className="animate-progress-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
            </div>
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
