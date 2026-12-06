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
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99, 102, 241, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.25) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
        }}
      />

      {/* Pastki 3D perspektiv to'r (rasmdagi kabi) */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 overflow-hidden opacity-60"
        style={{
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 10%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 10%, transparent 100%)',
        }}
      >
        <div
          className="mx-auto h-[240%] w-[160%] -ml-[30%]"
          style={{
            transform: 'perspective(260px) rotateX(64deg)',
            transformOrigin: 'center bottom',
            backgroundImage:
              'linear-gradient(to right, rgba(56, 189, 248, 0.38) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 85, 247, 0.35) 1px, transparent 1px)',
            backgroundSize: '42px 38px',
          }}
        />
      </div>

      {/* Markaziy yumshoq nurlanish (uzluksiz pulsatsiya) */}
      <div className="animate-orb-pulse pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-indigo-500/25 blur-3xl" />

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

        {/* Matritsa qavslari va ichidagi katta qo'sh sinusoidalar (rasmdagi kabi) */}
        <div className="mb-4 flex items-center justify-center">
          <svg
            viewBox="0 0 42 140"
            className="animate-bracket-left -mr-2 h-36 w-10 text-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.95)] sm:h-48 sm:w-14"
            fill="none"
          >
            <path
              d="M34 8 H10 V132 H34"
              stroke="currentColor"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <svg
            viewBox="0 0 240 120"
            className="h-36 w-64 sm:h-48 sm:w-[340px]"
            fill="none"
            aria-hidden="true"
            style={{
              maskImage: 'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
            }}
          >
            <defs>
              <clipPath id="splashWaveClip">
                <rect x="0" y="0" width="240" height="120" rx="6" />
              </clipPath>
              <linearGradient id="splashWaveGrad1" x1="0" y1="60" x2="240" y2="60" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#60a5fa" />
              </linearGradient>
              <linearGradient id="splashWaveGrad2" x1="0" y1="60" x2="240" y2="60" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="55%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>

            {/* Gorizontal o'q */}
            <line x1="2" y1="60" x2="238" y2="60" stroke="rgba(186,230,253,0.34)" strokeWidth="1.5" />

            {/* Uzluksiz oquvchi ikkita baland sinusoida (120px davriy) */}
            <g clipPath="url(#splashWaveClip)">
              <g className="animate-wave-flow">
                <path
                  d="M 0 60 C 20 6, 40 6, 60 60 C 80 114, 100 114, 120 60 C 140 6, 160 6, 180 60 C 200 114, 220 114, 240 60 C 260 6, 280 6, 300 60 C 320 114, 340 114, 360 60 C 380 6, 400 6, 420 60 C 440 114, 460 114, 480 60"
                  stroke="url(#splashWaveGrad1)"
                  strokeWidth="5.4"
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 12px rgba(34, 211, 238, 0.95))' }}
                />
              </g>
              <g className="animate-wave-flow-reverse">
                <path
                  d="M -30 60 C -10 112, 10 112, 30 60 C 50 8, 70 8, 90 60 C 110 112, 130 112, 150 60 C 170 8, 190 8, 210 60 C 230 112, 250 112, 270 60 C 290 8, 310 8, 330 60 C 350 112, 370 112, 390 60 C 410 8, 430 8, 450 60 C 470 112, 490 112, 510 60"
                  stroke="url(#splashWaveGrad2)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.95"
                  style={{ filter: 'drop-shadow(0 0 12px rgba(74, 222, 128, 0.9))' }}
                />
              </g>
            </g>
          </svg>

          <svg
            viewBox="0 0 42 140"
            className="animate-bracket-right -ml-2 h-36 w-10 text-purple-400 drop-shadow-[0_0_20px_rgba(192,132,252,0.95)] sm:h-48 sm:w-14"
            fill="none"
          >
            <path
              d="M8 8 H32 V132 H8"
              stroke="currentColor"
              strokeWidth="7.5"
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
          className="animate-splash-fade-up mt-6 w-full max-w-lg rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 backdrop-blur-md"
          style={{ animationDelay: '0.55s' }}
        >
          <div className="flex flex-wrap items-center justify-center gap-2 text-base font-extrabold text-white sm:text-xl">
            <span>Tuzuvchi: F.Sh.Borotov</span>
            <span className="inline-flex items-center rounded-lg border border-amber-200/80 bg-gradient-to-b from-amber-300 to-amber-500 px-2.5 py-0.5 text-xs font-black tracking-wide text-slate-950 shadow-sm sm:text-sm">
              PhD
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-200 sm:text-sm">
            Raqamli texnologiyalar va matematika kafedrasi katta o&apos;qituvchisi
          </p>
        </div>

        {/* Progress bar (foizi ichida, rasmdagi kabi) */}
        <div
          className="animate-splash-fade-up mt-7 w-full max-w-md space-y-2"
          style={{ animationDelay: '0.3s' }}
        >
          <div className="relative h-6 w-full overflow-hidden rounded-full border border-indigo-200/35 bg-slate-950/60 p-0.5 shadow-inner backdrop-blur-sm sm:h-7">
            <div
              className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-emerald-400 shadow-[0_0_14px_rgba(34,211,238,0.85)] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            >
              <span className="animate-progress-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            </div>
            <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] sm:text-sm">
              {progress}%
            </span>
          </div>
          <p className="text-center text-xs font-bold text-indigo-100 sm:text-sm">{statusText}</p>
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
