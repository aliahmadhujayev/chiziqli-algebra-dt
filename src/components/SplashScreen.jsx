import React, { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const duration = 2600;
    const intervalMs = 30;
    const step = 100 / (duration / intervalMs);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setIsExiting(true);
            setTimeout(() => onFinish?.(), 450);
          }, 250);
          return 100;
        }
        return prev + step;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [onFinish]);

  const handleSkip = () => {
    setIsExiting(true);
    setTimeout(() => onFinish?.(), 300);
  };

  const statusText =
    progress < 45
      ? 'Matritsalar yuklanmoqda...'
      : progress < 95
      ? 'Grafiklar sozlanmoqda...'
      : 'Tayyor!';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#071124] via-[#0c1a38] to-[#1a103c] text-white transition-all duration-500 ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Koordinata to'ri (Grid) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99, 102, 241, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.25) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Pastki istiqbol yorug'ligi */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-indigo-600/20 via-cyan-500/5 to-transparent" />

      {/* Chap tomondagi matematik belgilar */}
      <div className="pointer-events-none hidden sm:flex flex-col justify-between h-[62%] absolute left-10 lg:left-24 text-slate-300/25 font-serif select-none">
        <span className="text-3xl lg:text-4xl">det(A)</span>
        <span className="text-4xl lg:text-5xl pl-4">λ</span>
        <span className="text-3xl lg:text-4xl">dy/dx</span>
      </div>

      {/* O'ng tomondagi matematik belgilar */}
      <div className="pointer-events-none hidden sm:flex flex-col justify-between items-end h-[66%] absolute right-10 lg:right-24 text-slate-300/25 font-serif select-none">
        <span className="text-4xl lg:text-5xl pr-6">∫</span>
        <div className="flex items-center gap-6">
          <span className="text-3xl lg:text-4xl">λ</span>
          <div className="flex flex-col items-center text-2xl lg:text-3xl leading-tight">
            <span>dy</span>
            <span className="w-8 h-[1.5px] bg-slate-300/30 my-0.5" />
            <span>dx</span>
          </div>
        </div>
        <span className="text-3xl lg:text-4xl pr-6">A⁻¹</span>
        <span className="text-4xl lg:text-5xl">Σ</span>
      </div>

      {/* Yuqori Universitet & Kafedra Badge */}
      <div className="relative z-10 mb-8 px-5 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md shadow-lg text-center mx-4">
        <span className="text-xs sm:text-sm md:text-base font-medium tracking-wide text-slate-100">
          QO'QON UNIVERSITETI • Raqamli texnologiyalar va matematika kafedrasi
        </span>
      </div>

      {/* Markaziy Matritsa Qavslari va Sinusoida SVG */}
      <div className="relative z-10 flex items-center justify-center my-2">
        {/* Chap qavs [ */}
        <svg className="w-10 h-36 sm:w-12 sm:h-44 drop-shadow-[0_0_16px_rgba(34,211,238,0.8)]" viewBox="0 0 40 160">
          <path
            d="M 34 10 L 10 10 L 10 150 L 34 150"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* O'rtadagi ikki qatlamli to'lqin */}
        <svg className="w-56 h-32 sm:w-72 sm:h-40 mx-1 overflow-visible" viewBox="0 0 260 120">
          <defs>
            <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <linearGradient id="waveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="50%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <line x1="0" y1="60" x2="260" y2="60" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          <path
            d="M 5 60 Q 37 5, 70 60 T 135 60 T 200 60 T 255 60"
            fill="none"
            stroke="url(#waveGrad1)"
            strokeWidth="5"
            strokeLinecap="round"
            className="drop-shadow-[0_0_12px_rgba(52,211,153,0.75)]"
          />
          <path
            d="M 5 60 Q 52 15, 100 60 T 195 60 T 255 60"
            fill="none"
            stroke="url(#waveGrad2)"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
            className="drop-shadow-[0_0_10px_rgba(56,189,248,0.65)]"
          />
        </svg>

        {/* O'ng qavs ] */}
        <svg className="w-10 h-36 sm:w-12 sm:h-44 drop-shadow-[0_0_16px_rgba(192,132,252,0.8)]" viewBox="0 0 40 160">
          <path
            d="M 6 10 L 30 10 L 30 150 L 6 150"
            fill="none"
            stroke="#c084fc"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Asosiy Sarlavha */}
      <div className="relative z-10 text-center mt-4 px-4">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-md">
          Chiziqli Algebra &amp; Differensial Tenglamalar
        </h1>
        <p className="mt-2 text-base sm:text-xl text-slate-200 font-normal">
          Interaktiv vizual darslik • 15 ta mavzu
        </p>
      </div>

      {/* Tuzuvchi (O'qituvchi) kartochkasi */}
      <div className="relative z-10 mt-6 px-6 py-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md text-center shadow-xl mx-4">
        <div className="flex items-center justify-center gap-2 text-base sm:text-lg font-bold text-white">
          <span>Tuzuvchi: F.Sh.Borotov</span>
          <span className="px-2 py-0.5 text-xs font-extrabold rounded-md bg-gradient-to-r from-amber-300 to-yellow-500 text-slate-950 shadow">
            PhD
          </span>
        </div>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Raqamli texnologiyalar va matematika kafedrasi katta o'qituvchisi
        </p>
      </div>

      {/* Yuklanish chizig'i (Progress Bar) */}
      <div className="relative z-10 w-full max-w-md px-6 mt-7">
        <div className="relative h-5 w-full rounded-full bg-slate-800/80 border border-white/15 overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-emerald-400 transition-all duration-75"
            style={{ width: `${Math.round(progress)}%` }}
          />
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-950">
            {Math.round(progress)}%
          </span>
        </div>
        <p className="mt-2 text-center text-xs sm:text-sm text-slate-200 font-medium">
          {statusText}
        </p>
      </div>

      {/* O'tkazib yuborish tugmasi */}
      <button
        onClick={handleSkip}
        className="fixed bottom-5 right-5 z-20 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-medium text-white backdrop-blur-md transition"
      >
        O'tkazib yuborish →
      </button>
    </div>
  );
}