import { Menu, Monitor, MonitorOff, Sun, Moon, ArrowLeft } from 'lucide-react';

export default function Header({
  currentTitle,
  isHome,
  onOpenSidebar,
  onSelectHome,
  projectorMode,
  onToggleProjector,
  darkMode,
  onToggleDarkMode,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Chap qism: mobil menyu tugmasi + joriy mavzu nomi */}
        <div className="flex min-w-0 items-center gap-3">
          {!projectorMode && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 lg:hidden"
              aria-label="Mavzular menyusini ochish"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {projectorMode && !isHome && (
            <button
              type="button"
              onClick={onSelectHome}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              title="Bosh sahifaga qaytish"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Bosh sahifa</span>
            </button>
          )}

          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {isHome ? 'Asosiy panel' : 'Joriy mavzu'}
            </p>
            <h2
              className={`truncate font-bold text-slate-900 dark:text-white ${
                projectorMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
              }`}
              title={currentTitle}
            >
              {currentTitle}
            </h2>
          </div>
        </div>

        {/* O'ng qism: Proyektor rejimi + Yorug'/Tungi rejim */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleProjector}
            aria-pressed={projectorMode}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all sm:px-4 ${
              projectorMode
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 dark:border-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
            }`}
            title="Proyektor rejimini yoqish yoki o'chirish"
          >
            {projectorMode ? (
              <MonitorOff className="h-4 w-4 shrink-0" />
            ) : (
              <Monitor className="h-4 w-4 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {projectorMode ? 'Proyektor rejimi: Yoqilgan' : 'Proyektor rejimi'}
            </span>
            <span className="sm:hidden">Proyektor</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            title={darkMode ? "Yorug' rejimga o'tish" : "Tungi rejimga o'tish"}
            aria-label={darkMode ? "Yorug' rejimga o'tish" : "Tungi rejimga o'tish"}
          >
            {darkMode ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="hidden md:inline">Yorug&apos;</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-600" />
                <span className="hidden md:inline">Tungi</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
