import React, { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const duration = 2200;
    const intervalMs = 30;
    const step = 100 / (duration / intervalMs);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          clearInterval(timer);
          return 100; // 100% da to'xtaydi, avtomatik o'tib ketmaydi
        }
        return prev + step;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, []);

  const handleEnter = () => {
    setIsExiting(true);
    setTimeout(() => onFinish?.(), 350);
  };

  const isReady = Math.round(progress) >= 100;

  const statusText =
    progress < 65
      ? 'Matritsalar yuklanmoqda...'
      : progress < 100
      ? 'Grafiklar sozlanmoqda...'
      : "Tayyor! Davom etish uchun «O'tkazib yuborish →» tugmasini bosing";

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between py-7 sm:py-10 px-4 overflow-hidden bg-gradient-to-br from-[#061022] via-[#0a1936] to-[#1b0f3f] text-white transition-all duration-500 ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Koordinata to'ri (Grid) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56, 189, 248, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.22) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
        }}
      />

      {/* Pastki binafsha-ko'k istiqbol yorug'ligi */}
      <div
        className="pointer-events-none absolute bottom-0 inset-x-0 h-52 opacity-75"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(139, 92, 246, 0.35), rgba(14, 165, 233, 0.12) 50%, transparent 75%)',
        }}
      />

      {/* Chap tomondagi matematik belgilar */}
      <div className="pointer-events-none hidden sm:flex flex-col justify-between h-[64%] absolute left-8 md:left-16 lg:left-28 text-slate-200/45 font-serif select-none">
        <span className="text-3xl md:text-4xl lg:text-5xl tracking-wide">det(A)</span>
        <span className="text-4xl md:text-5xl lg:text-6xl pl-2">λ</span>
        <span className="text-2xl md:text-3xl lg:text-4xl">dy/dx</span>
      </div>

      {/* O'ng tomondagi matematik belgilar */}
      <div className="pointer-events-none hidden sm:flex flex-col justify-between items-end h-[68%] absolute right-8 md:right-16 lg:right-28 text-slate-200/45 font-serif select-none">
        <span className="text-4xl md:text-5xl lg:text-6xl pr-8">∫</span>
        <div className="flex items-center gap-5 md:gap-7">
          <span className="text-3xl md:text-4xl lg:text-5xl">λ</span>
          <div className="flex flex-col items-center text-2xl md:text-3xl leading-tight">
            <span>dy</span>
            <span className="w-7 h-[1.5px] bg-slate-200/40 my-0.5" />
            <span>dx</span>
          </div>
        </div>
        <span className="text-3xl md:text-4xl lg:text-5xl pr-8">A⁻¹</span>
        <span className="text-4xl md:text-5xl lg:text-6xl">Σ</span>
      </div>

      {/* Yuqori Universitet & Kafedra Badge */}
      <div className="relative z-10 px-6 py-2.5 rounded-full bg-slate-900/75 border border-cyan-300/35 shadow-[0_0_24px_rgba(34,211,238,0.2)] text-center max-w-2xl">
        <span className="text-xs sm:text-sm md:text-base font-semibold tracking-wide text-slate-100">
          QO&apos;QON UNIVERSITETI • Raqamli texnologiyalar va matematika kafedrasi
        </span>
      </div>

      {/* Markaziy qism: Matritsa qavslari + To'lqin + Sarlavha + Tuzuvchi */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto w-full max-w-4xl">
        <div className="flex items-center justify-center">
          {/* Chap qavs [ */}
          <svg
            className="w-10 h-36 sm:w-14 sm:h-48 drop-shadow-[0_0_18px_rgba(34,211,238,0.85)]"
            viewBox="0 0 44 170"
          >
            <path
              d="M 38 10 L 10 10 L 10 160 L 38 160"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Ikki qatlamli kesishgan to'lqin grafigi */}
          <svg
            className="w-52 h-32 sm:w-72 sm:h-44 md:w-80 md:h-48 mx-1 overflow-visible"
            viewBox="0 0 280 140"
          >
            <defs>
              <linearGradient id="waveGreenCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="45%" stopColor="#4ade80" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
              <linearGradient id="waveBlueViolet" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="55%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1="70"
              x2="280"
              y2="70"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.5"
            />
            <path
              d="M 8 70 C 48 8, 92 132, 140 70 C 188 18, 232 118, 272 70"
              fill="none"
              stroke="url(#waveGreenCyan)"
              strokeWidth="5.5"
              strokeLinecap="round"
              className="drop-shadow-[0_0_12px_rgba(74,222,128,0.75)]"
            />
            <path
              d="M 8 70 C 56 122, 102 16, 148 70 C 194 124, 236 22, 272 70"
              fill="none"
              stroke="url(#waveBlueViolet)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.9"
              className="drop-shadow-[0_0_12px_rgba(56,189,248,0.75)]"
            />
          </svg>

          {/* O'ng qavs ] */}
          <svg
            className="w-10 h-36 sm:w-14 sm:h-48 drop-shadow-[0_0_18px_rgba(192,132,252,0.85)]"
            viewBox="0 0 44 170"
          >
            <path
              d="M 6 10 L 34 10 L 34 160 L 6 160"
              fill="none"
              stroke="#c084fc"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Asosiy sarlavha va ostki yozuv */}
        <h1 className="mt-3 text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white text-center drop-shadow">
          Chiziqli Algebra &amp; DT
        </h1>
        <p className="mt-1.5 text-base sm:text-xl md:text-2xl text-slate-200 font-normal text-center">
          Interaktiv vizual darslik • 15 ta mavzu
        </p>

        {/* Tuzuvchi bloki (fon qutisiz, ostidagi matn kattaroq) */}
        <div className="mt-6 text-center px-2">
          <div className="inline-flex items-center justify-center gap-2 text-lg sm:text-2xl font-bold text-white">
            <span>Tuzuvchi: F.Sh.Borotov</span>
            <span className="px-2 py-0.5 text-xs sm:text-sm font-extrabold rounded-md bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow">
              PhD
            </span>
          </div>
          <p className="mt-1 text-sm sm:text-lg md:text-xl font-medium text-slate-200">
            Raqamli texnologiyalar va matematika kafedrasi katta o&apos;qituvchisi
          </p>
        </div>
      </div>

      {/* Pastki yuklanish chizig'i va o'tkazib yuborish tugmasi */}
      <div className="relative z-10 w-full flex flex-col items-center">
        <div className="w-full max-w-xl px-2">
          <div className="relative h-6 w-full rounded-full bg-slate-900/80 border border-cyan-300/35 overflow-hidden p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-all duration-75"
              style={{ width: `${Math.round(progress)}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-xs sm:text-sm font-extrabold text-slate-950">
              {Math.round(progress)}%
            </span>
          </div>
          <p className="mt-2 text-center text-sm sm:text-base text-slate-200 font-medium">
            {statusText}
          </p>
        </div>

        <button
          onClick={handleEnter}
          className={`mt-4 sm:mt-0 sm:fixed sm:bottom-5 sm:right-5 px-5 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold backdrop-blur-md transition cursor-pointer ${
            isReady
              ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 border-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.55)] hover:brightness-105'
              : 'bg-slate-900/75 hover:bg-slate-800/90 border-slate-400/35 text-slate-100'
          }`}
        >
          O&apos;tkazib yuborish →
        </button>
      </div>
    </div>
  );
}