import {
  Monitor,
  MonitorOff,
  Sun,
  Moon,
  ArrowLeft,
  Search,
  Wifi,
  WifiOff,
  Download,
  UserCheck,
  GraduationCap,
  LogIn,
  Menu,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../utils/progressStore';

export default function Header({
  currentTitle,
  isHome,
  isTopicView,
  onSelectHome,
  onOpenMobileMenu,
  onOpenSearch,
  projectorMode,
  onToggleProjector,
  darkMode,
  onToggleDarkMode,
  isOnline,
  canInstallPwa,
  isInstalled,
  onInstallPwa,
}) {
  const { lang, setLang, t } = useLanguage();
  const { user, profile, isTeacher, setAuthModalOpen } = useAuth();
  const progress = useProgress();

  const displayName =
    profile?.display_name ||
    profile?.full_name ||
    profile?.name ||
    (progress.studentName && progress.studentName !== 'Siz (Talaba)' ? progress.studentName : '');

  return (
    <header className="print:hidden sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="flex flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 lg:px-8">
        {/* Chap qism: mobil menyu tugmasi + proyektorda bosh sahifa + joriy bo'lim/mavzu nomi */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          {!projectorMode && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 lg:hidden"
              aria-label="Menyuni ochish"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {projectorMode && !isHome && (
            <button
              type="button"
              onClick={onSelectHome}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              title={t('header.backHome', 'Bosh sahifa')}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t('header.backHome', 'Bosh sahifa')}</span>
            </button>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {isHome
                ? t('header.mainPanel', 'Asosiy panel')
                : isTopicView
                  ? t('header.currentTopic', 'Joriy mavzu')
                  : t('header.currentSection', "Joriy bo'lim")}
            </p>
            <h2
              className={`truncate font-bold leading-snug text-slate-900 dark:text-white ${
                projectorMode ? 'text-xl sm:text-2xl' : 'text-sm sm:text-lg'
              }`}
              title={currentTitle}
            >
              {currentTitle}
            </h2>
          </div>
        </div>

        {/* O'ng qism: Qidiruv (Ctrl+K) + Online/Offline + PWA + Rol + UZ/RU/EN + Proyektor + Tema */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-1.5 dark:border-slate-800 sm:justify-end sm:gap-2 sm:border-0 sm:pt-0">
          {/* Tezkor qidiruv Ctrl+K */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:px-3"
            title={t('header.searchTitle', 'Mavzular va bo‘limlarni qidirish (Ctrl+K)')}
          >
            <Search className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden xl:inline">{t('header.searchPlaceholder', 'Tezkor qidiruv...')}</span>
            <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400 sm:inline">
              Ctrl+K
            </kbd>
          </button>

          {/* Online / Offline indikatori */}
          <span
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold ${
              isOnline
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200'
            }`}
            title={isOnline ? t('header.online', 'Online') : t('header.offline', 'Offline')}
          >
            {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            <span className="hidden lg:inline">
              {isOnline ? t('header.online', 'Online') : t('header.offline', 'Offline')}
            </span>
          </span>

          {/* Ilovani o'rnatish (PWA) tugmasi — allaqachon o'rnatilgan (standalone) bo'lsa ko'rinmaydi */}
          {!isInstalled && canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-500 bg-indigo-50 px-3 text-xs font-extrabold text-indigo-700 shadow-xs transition hover:bg-indigo-100 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200 dark:hover:bg-indigo-900/70"
              title={t('header.installPwa', "Ilovani o'rnatish")}
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span>{t('header.installPwa', "Ilovani o'rnatish")}</span>
            </button>
          )}

          {/* Profil / Kirish tugmasi (rol server/bazadan aniqlanadi) */}
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
              isTeacher
                ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200'
                : user
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
            title={t('auth.modalTitle', 'Profil va Kirish')}
          >
            {isTeacher ? (
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            ) : user || displayName ? (
              <UserCheck className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <LogIn className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="max-w-[130px] truncate">
              {isTeacher
                ? t('header.teacherRole', "O'qituvchi")
                : displayName || (user ? t('header.profile', 'Profil') : t('header.signIn', 'Kirish'))}
            </span>
          </button>

          {/* UZ | RU | EN til almashtirgichi */}
          <div
            className="inline-flex h-9 items-center rounded-xl border border-slate-300 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
            role="group"
            aria-label="Tilni tanlash"
          >
            {['uz', 'ru', 'en'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-lg px-2 py-1 text-[11px] font-extrabold uppercase transition ${
                  lang === code
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {/* Proyektor rejimi (faqat planshet/kompyuterda) */}
          <button
            type="button"
            onClick={onToggleProjector}
            aria-pressed={projectorMode}
            className={`hidden md:inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-all sm:px-3 ${
              projectorMode
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 dark:border-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
            }`}
            title={projectorMode ? t('header.projectorOn') : t('header.projectorOff')}
          >
            {projectorMode ? (
              <MonitorOff className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Monitor className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {projectorMode
                ? t('header.projectorOn', 'Proyektor rejimi: Yoqilgan')
                : t('header.projectorShort', 'Proyektor')}
            </span>
          </button>

          {/* Yorug' / Tungi rejim */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            title={darkMode ? t('header.lightMode') : t('header.darkMode')}
            aria-label={darkMode ? t('header.lightMode') : t('header.darkMode')}
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
