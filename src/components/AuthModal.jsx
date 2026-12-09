import { useEffect, useState } from 'react';
import {
  X,
  Mail,
  LogIn,
  LogOut,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  KeyRound,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useProgress } from '../utils/progressStore';

export default function AuthModal() {
  const {
    user,
    profile,
    isSupabaseConfigured,
    isTeacherByCode,
    authModalOpen,
    setAuthModalOpen,
    needsNamePrompt,
    signInWithGoogle,
    signInWithEmail,
    signInAsTeacherWithCode,
    signOutTeacher,
    signOut,
    saveDisplayName,
  } = useAuth();
  const { t } = useLanguage();
  const progress = useProgress();

  const [authTab, setAuthTab] = useState('student'); // 'student' | 'teacher'
  const [email, setEmail] = useState('');
  const [teacherCode, setTeacherCode] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [groupInput, setGroupInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    setNameInput(
      profile?.display_name ||
        profile?.full_name ||
        profile?.name ||
        (progress.studentName !== 'Siz (Talaba)' ? progress.studentName : '') ||
        '',
    );
    setGroupInput(profile?.group_name || '');
    setTeacherCode('');
    setStatusMsg(null);
  }, [authModalOpen, profile, progress.studentName]);

  if (!authModalOpen) return null;

  const handleGoogle = async () => {
    setBusy(true);
    setStatusMsg(null);
    const res = await signInWithGoogle();
    setBusy(false);
    if (!res.ok) {
      setStatusMsg({
        type: 'error',
        text:
          res.error === 'SUPABASE_NOT_CONFIGURED'
            ? t('auth.configMissing')
            : res.error,
      });
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    const res = await signInWithEmail(email);
    setBusy(false);
    if (res.ok) {
      setStatusMsg({ type: 'success', text: t('auth.magicLinkSent') });
    } else {
      setStatusMsg({
        type: 'error',
        text:
          res.error === 'SUPABASE_NOT_CONFIGURED'
            ? t('auth.configMissing')
            : res.error === 'INVALID_EMAIL'
              ? t('auth.invalidEmail')
              : res.error,
      });
    }
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    const res = await saveDisplayName(nameInput, groupInput);
    setBusy(false);
    if (res.ok) {
      setStatusMsg({ type: 'success', text: t('auth.nameSaved') });
      setTimeout(() => setAuthModalOpen(false), 600);
    } else {
      setStatusMsg({ type: 'error', text: res.error || t('auth.emptyName') });
    }
  };

  const handleTeacherCodeSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    const res = await signInAsTeacherWithCode(teacherCode);
    setBusy(false);
    if (res.ok) {
      setTeacherCode('');
      setStatusMsg({
        type: 'success',
        text: t('auth.teacherActive', "O'qituvchi rejimi muvaffaqiyatli faollashtirildi!"),
      });
      setTimeout(() => setAuthModalOpen(false), 650);
    } else {
      const msg =
        res.code === 'TEACHER_CODE_NOT_CONFIGURED'
          ? t('auth.teacherNotConfigured', "Serverda TEACHER_ACCESS_CODE sozlanmagan.")
          : t('auth.teacherInvalidCode', "Ustoz kodi noto'g'ri. Qayta tekshirib kiriting.");
      setStatusMsg({ type: 'error', text: msg });
    }
  };

  const showNameStep = Boolean(
    user && (needsNamePrompt || profile?.display_name || profile?.full_name || profile?.name),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('auth.modalTitle')}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>QO&apos;QON UNIVERSITETI</span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              {needsNamePrompt
                ? t('auth.enterNameTitle')
                : user
                  ? t('auth.profileTitle')
                  : t('auth.loginTitle')}
            </h2>
          </div>

          {!needsNamePrompt && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Yopish"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {statusMsg && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
              statusMsg.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {isTeacherByCode ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-bold text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <GraduationCap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>{t('auth.teacherActiveTitle', "O'qituvchi rejimi faol (kod orqali)")}</span>
              </div>
              <p className="mt-1.5 font-medium leading-relaxed opacity-90">
                {t(
                  'auth.teacherActiveDesc',
                  "Siz Gmail kiritmasdan Monitoring, O'quvchilar ro'yxati, Excel hisobot va mavzularga YouTube video qo'shish huquqiga egasiz.",
                )}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  signOutTeacher();
                  setAuthModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('auth.teacherSignOut', 'Ustoz rejimidan chiqish')}</span>
              </button>
            </div>
          </div>
        ) : showNameStep ? (
          <form onSubmit={handleSaveName} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300">
                {t('auth.nameLabel')}
              </label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t('auth.namePlaceholder')}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300">
                {t('auth.groupLabel')}
              </label>
              <input
                type="text"
                value={groupInput}
                onChange={(e) => setGroupInput(e.target.value)}
                placeholder="Masalan: KI-21"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
              <p className="text-slate-500 dark:text-slate-400">
                {user.email} · {t('auth.friendCodeLabel')}:{' '}
                <strong className="font-mono text-indigo-600 dark:text-indigo-400">
                  {profile?.stats?.friendCode || profile?.friend_code || progress.friendCode}
                </strong>
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('auth.signOut')}</span>
              </button>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
              >
                <UserCheck className="h-4 w-4" />
                <span>{t('auth.saveName')}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            {/* Talaba / O'qituvchi (Kod) tablari */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-800/70">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('student');
                  setStatusMsg(null);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-extrabold transition ${
                  authTab === 'student'
                    ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                {t('auth.studentTab', 'Talaba (Google / Email)')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('teacher');
                  setStatusMsg(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold transition ${
                  authTab === 'teacher'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>{t('auth.teacherTab', "O'qituvchi (Kod)")}</span>
              </button>
            </div>

            {authTab === 'teacher' ? (
              <form onSubmit={handleTeacherCodeSubmit} className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {t(
                    'auth.teacherCodeHint',
                    "Gmail yoki Google akkaunt shart emas. O'qituvchi maxsus kirish kodini kiriting:",
                  )}
                </p>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500" />
                  <input
                    type="password"
                    required
                    value={teacherCode}
                    onChange={(e) => setTeacherCode(e.target.value)}
                    placeholder={t('auth.teacherCodePlaceholder', 'Ustoz kirish kodi...')}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm font-bold tracking-wider text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-amber-700 disabled:opacity-50"
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>{t('auth.teacherLoginBtn', "Ustoz bo'limiga kirish")}</span>
                </button>
              </form>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {t('auth.loginSubtitle')}
                </p>

                {!isSupabaseConfigured && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                    {t('auth.configMissing')}
                  </div>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogle}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-extrabold text-slate-800 shadow-xs transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                >
                  <LogIn className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{t('auth.continueGoogle')}</span>
                </button>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  <span>{t('auth.orEmail')}</span>
                  <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <form onSubmit={handleEmailSubmit} className="space-y-3">
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="talaba@example.com"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {t('auth.sendMagicLink')}
                  </button>
                </form>

                {/* Offline lokal ism saqlash varianti */}
                <form
                  onSubmit={handleSaveName}
                  className="border-t border-slate-200 pt-4 dark:border-slate-800 space-y-2"
                >
                  <p className="text-[11px] font-bold text-slate-500">
                    {t('auth.offlineNameHint')}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder={t('auth.namePlaceholder')}
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {t('auth.saveName')}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
