import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Search,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Bot,
  Trash2,
  GraduationCap,
  KeyRound,
  LogOut,
  Sparkles,
  ClipboardList,
} from 'lucide-react';
import { TOPICS, getTopicNumber } from '../data/topics';
import { RichMath } from '../components/MathTex';
import { clearProgress, useProgress } from '../utils/progressStore';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchStudentsForTeacher, isSupabaseConfigured } from '../utils/supabase';
import { saveAiTabEnabled, usePlatformSettings } from '../utils/platformSettings';

function getLevelLabel(pct) {
  if (pct >= 80) return 'Yuqori';
  if (pct >= 50) return "O'rta";
  return "Boshlang'ich";
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\n\r;]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default function AnalyticsPage({ onSelectTopic, onOpenStudentWork }) {
  const progress = useProgress();
  const {
    isTeacher,
    isTeacherByCode,
    teacherToken,
    signInAsTeacherWithCode,
    signOutTeacher,
  } = useAuth();
  const { t } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [dbStudents, setDbStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsLoadError, setStudentsLoadError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteNotice, setDeleteNotice] = useState(null);
  const [teacherCodeInput, setTeacherCodeInput] = useState('');
  const [teacherCodeError, setTeacherCodeError] = useState('');
  const [teacherCodeBusy, setTeacherCodeBusy] = useState(false);
  const { aiTabEnabled } = usePlatformSettings();
  const [aiToggleBusy, setAiToggleBusy] = useState(false);
  const [aiToggleNotice, setAiToggleNotice] = useState(null);

  const mapStudentRows = (rows) =>
    rows.map((row) => {
      const prog =
        row.progress && typeof row.progress === 'object' && !Array.isArray(row.progress)
          ? row.progress
          : {};
      const quizObj = prog.quizResults || row.quiz_results || {};
      const qVals = Object.values(quizObj);
      const avgPct = qVals.length
        ? Math.round(qVals.reduce((s, r) => s + (r.percentage || 0), 0) / qVals.length)
        : 0;
      const mistakesList = Array.isArray(prog.mistakes)
        ? prog.mistakes
        : Array.isArray(row.mistakes)
          ? row.mistakes
          : [];
      const firstMistake = mistakesList[0];
      const completedObj =
        row.completed_topics && typeof row.completed_topics === 'object' && !Array.isArray(row.completed_topics)
          ? row.completed_topics
          : {};
      const indep =
        prog.independentWork && typeof prog.independentWork === 'object' && !Array.isArray(prog.independentWork)
          ? prog.independentWork
          : {};
      const indepVerified = Array.isArray(indep.verifiedIds)
        ? indep.verifiedIds.filter((id) => /^topic-(1[0-7]|[1-9])$/.test(String(id))).length
        : 0;
      const indepAnswered =
        indep.exerciseAnswers && typeof indep.exerciseAnswers === 'object'
          ? Object.values(indep.exerciseAnswers).filter((v) => String(v || '').trim()).length
          : 0;
      return {
        id: row.id,
        name: row.display_name || row.full_name || row.name || row.email || 'Talaba',
        group: row.group_name || row.group || 'KU',
        completed: Object.keys(completedObj).length,
        avgPct,
        xp: Number(row.xp) || 0,
        currentTopicId: prog.currentTopicId || row.current_topic_id || null,
        weakConcept: firstMistake?.conceptTag || firstMistake?.topicTitle || 'Aniqlanmagan',
        mistakes: mistakesList,
        indepVerified,
        indepAnswered,
      };
    });

  const loadStudents = async () => {
    if (!isTeacher) {
      setDbStudents([]);
      setStudentsLoadError('');
      return;
    }

    setStudentsLoading(true);
    setStudentsLoadError('');
    try {
      if (teacherToken) {
        const resp = await fetch('/api/teacher-auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'students', token: teacherToken }),
        });
        const res = await resp.json().catch(() => null);
        if (res?.ok && Array.isArray(res.students)) {
          setDbStudents(mapStudentRows(res.students));
          if (!res.configured && isSupabaseConfigured) {
            const { data } = await fetchStudentsForTeacher();
            if (Array.isArray(data)) setDbStudents(mapStudentRows(data));
          }
          return;
        }
        if (res && !res.ok) {
          setStudentsLoadError(res.error || "Bazadan talabalarni yuklab bo'lmadi.");
        }
      }

      if (isSupabaseConfigured) {
        const { data, error } = await fetchStudentsForTeacher();
        if (error) {
          setStudentsLoadError(error.message || "Bazadan talabalarni o'qib bo'lmadi.");
        } else if (Array.isArray(data)) {
          setDbStudents(mapStudentRows(data));
        }
      }
    } catch {
      setStudentsLoadError("Talabalar ro'yxatini yuklashda tarmoq xatosi.");
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [isTeacher, teacherToken]);

  const handleDeleteStudent = async (st) => {
    if (!st?.id) return;
    setDeleteNotice(null);

    if (!teacherToken) {
      setDeleteNotice({
        type: 'error',
        text: "Talabalarni o'chirish uchun ustoz kodi orqali kiring.",
      });
      setConfirmDeleteId(null);
      return;
    }

    setDeletingId(st.id);
    try {
      const resp = await fetch('/api/teacher-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete-student',
          token: teacherToken,
          studentId: st.id,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok) {
        setDeleteNotice({
          type: 'error',
          text: data?.error || "Talabani o'chirib bo'lmadi.",
        });
      } else {
        setDbStudents((prev) => prev.filter((item) => item.id !== st.id));
        setDeleteNotice({ type: 'success', text: `«${st.name}» bazadan o'chirildi.` });
      }
    } catch {
      setDeleteNotice({ type: 'error', text: "Server bilan aloqa uzildi." });
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleTeacherCodeLogin = async (e) => {
    e.preventDefault();
    setTeacherCodeBusy(true);
    setTeacherCodeError('');
    const res = await signInAsTeacherWithCode(teacherCodeInput);
    setTeacherCodeBusy(false);
    if (res.ok) {
      setTeacherCodeInput('');
    } else {
      setTeacherCodeError(
        res.code === 'TEACHER_CODE_NOT_CONFIGURED'
          ? t('auth.teacherNotConfigured', "Serverda TEACHER_ACCESS_CODE sozlanmagan.")
          : t('auth.teacherInvalidCode', "Ustoz kodi noto'g'ri."),
      );
    }
  };

  const handleToggleAiTab = async () => {
    if (aiToggleBusy) return;
    const nextValue = !aiTabEnabled;
    setAiToggleBusy(true);
    setAiToggleNotice(null);
    const res = await saveAiTabEnabled(nextValue, teacherToken);
    setAiToggleBusy(false);
    if (!res.ok) {
      setAiToggleNotice({
        type: 'error',
        text: res.error || "Sozlamani saqlab bo'lmadi.",
      });
    } else {
      setAiToggleNotice({
        type: res.persisted ? 'success' : 'local',
        text: res.persisted
          ? t('analytics.aiTabSavedGlobal', 'Saqlandi (barcha foydalanuvchilar uchun)')
          : t('analytics.aiTabSavedLocal', "Lokal rejimda saqlandi (serverga ulanishda Supabase keshlanmagan)"),
      });
    }
  };

  const completedIds = Object.keys(progress.completedTopics || {});
  const quizEntries = Object.entries(progress.quizResults || {});
  const overallProgressPct = Math.round((completedIds.length / TOPICS.length) * 100);
  const avgQuizPct = quizEntries.length
    ? Math.round(quizEntries.reduce((s, [, r]) => s + (r.percentage || 0), 0) / quizEntries.length)
    : 0;
  const studentLevel = getLevelLabel(avgQuizPct);

  const topicMap = useMemo(() => {
    const m = {};
    TOPICS.forEach((tp) => {
      m[tp.id] = tp;
    });
    return m;
  }, []);

  const weakFormulas = useMemo(() => {
    const seen = new Set();
    const list = [];
    (progress.mistakes || []).forEach((m) => {
      const key = m.conceptTag || m.question;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(m);
      }
    });
    return list;
  }, [progress.mistakes]);

  const recommendedTopic = useMemo(() => {
    const weak = TOPICS.find(
      (tp) => progress.quizResults?.[tp.id] && progress.quizResults[tp.id].percentage < 80,
    );
    const untouched = TOPICS.find((tp) => !progress.completedTopics?.[tp.id]);
    return weak || untouched || TOPICS[0];
  }, [progress]);

  // Faqat bazadagi real talabalar ro'yxati
  const cohortSource = dbStudents;

  const studentsTable = useMemo(() => {
    const merged = cohortSource.map((st) => ({
      ...st,
      level: getLevelLabel(st.avgPct),
      currentTopicTitle: st.currentTopicId
        ? `${getTopicNumber(st.currentTopicId)}. ${topicMap[st.currentTopicId]?.title || ''}`
        : '—',
    }));

    return merged.filter((st) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.group.toLowerCase().includes(q) ||
        st.weakConcept.toLowerCase().includes(q) ||
        st.currentTopicTitle.toLowerCase().includes(q);
      const matchesLvl = levelFilter === 'all' || st.level === levelFilter;
      return matchesQ && matchesLvl;
    });
  }, [cohortSource, topicMap, searchQuery, levelFilter]);

  const groupKpis = useMemo(() => {
    const all = cohortSource;
    const avgGroupPct = all.length ? Math.round(all.reduce((s, x) => s + x.avgPct, 0) / all.length) : 0;
    const avgCompleted = all.length ? (all.reduce((s, x) => s + x.completed, 0) / all.length).toFixed(1) : '0.0';
    return {
      totalStudents: all.length,
      avgGroupPct,
      avgCompleted,
      topXp: all.length ? Math.max(...all.map((x) => x.xp)) : 0,
    };
  }, [cohortSource]);

  const topErrors = useMemo(() => {
    const counts = {};
    const allMistakes = dbStudents.flatMap((st) => st.mistakes || []);
    const sourceMistakes = allMistakes.length > 0 ? allMistakes : progress.mistakes || [];
    sourceMistakes.forEach((m) => {
      const key = m.conceptTag || m.topicTitle || 'Mavzu xatosi';
      if (!counts[key]) {
        counts[key] = {
          topicId: m.topicId || 1,
          topic: `${key}${m.topicId ? ` (${getTopicNumber(m.topicId)}-mavzu)` : ''}`,
          count: 0,
          formula: m.formula || '',
        };
      }
      counts[key].count += 1;
    });
    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [dbStudents, progress.mistakes]);

  const handleExportCsv = () => {
    const headers = [
      'Talaba F.I.Sh.',
      'Guruh',
      'Joriy mavzu',
      `Tugatilgan mavzular (/${TOPICS.length})`,
      "O'rtacha test bali (%)",
      'Bilim darajasi',
      'Jami XP',
      'Zaif tushuncha / formula',
    ];
    const rows = studentsTable.map((st) => [
      st.name,
      st.group,
      st.currentTopicTitle,
      `${st.completed}/${TOPICS.length}`,
      st.avgPct,
      st.level,
      st.xp,
      st.weakConcept,
    ]);
    const csvBody = [headers, ...rows]
      .map((r) => r.map(escapeCsvCell).join(','))
      .join('\r\n');

    // UTF-8 BOM Excel uchun o'zbekcha harflar buzilmasligi uchun majburiy
    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'qoqon-universiteti-analitika.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Yuqori sarlavha (rol bazadan aniqlanadi — almashtirish tugmalari olib tashlangan) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Monitoring va Analitika</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              {isTeacher
                ? t('analytics.teacherTitle', "O'qituvchi analitikasi va o'quvchilar ro'yxati")
                : t('analytics.studentTitle', "Shaxsiy o'zlashtirish monitoringi")}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {isTeacher
                ? t('analytics.teacherSubtitle')
                : t('analytics.studentSubtitle')}
            </p>
          </div>

          {isTeacher ? (
            isTeacherByCode && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200">
                  <GraduationCap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>{t('auth.teacherBadge', 'Ustoz rejimi (Kod orqali)')}</span>
                </span>
                <button
                  type="button"
                  onClick={signOutTeacher}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t('auth.teacherSignOutShort', 'Chiqish')}</span>
                </button>
              </div>
            )
          ) : (
            <form
              onSubmit={handleTeacherCodeLogin}
              className="flex flex-col items-stretch gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800/60 dark:bg-amber-950/30 sm:min-w-[320px]"
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                <GraduationCap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>{t('auth.teacherQuickTitle', "O'qituvchi bo'limi (Gmail shart emas)")}</span>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-500" />
                  <input
                    type="password"
                    required
                    value={teacherCodeInput}
                    onChange={(e) => setTeacherCodeInput(e.target.value)}
                    placeholder={t('auth.teacherCodePlaceholder', 'Ustoz kodi...')}
                    className="w-full rounded-xl border border-amber-300 bg-white py-1.5 pl-8 pr-2.5 text-xs font-bold text-slate-900 focus:border-amber-500 focus:outline-none dark:border-amber-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={teacherCodeBusy}
                  className="shrink-0 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  {t('auth.teacherEnterShort', 'Kirish')}
                </button>
              </div>
              {teacherCodeError && (
                <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                  {teacherCodeError}
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {!isTeacher ? (
        /* ==================== O'QUVCHI MONITORING PANELI ==================== */
        <div className="space-y-6">
          {/* KPI kartochkalar */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Umumiy o&apos;zlashtirish</p>
              <p className="mt-2 text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{overallProgressPct}%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full rounded-full bg-indigo-600" style={{ width: `${overallProgressPct}%` }} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Tugatilgan mavzular</p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {completedIds.length} <span className="text-lg text-slate-400">/ {TOPICS.length}</span>
              </p>
              <p className="mt-2 text-xs text-slate-500">Faol seriya: {progress.streakDays || 0} kun</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">O&apos;rtacha test bali</p>
              <p className="mt-2 text-3xl font-extrabold text-sky-600 dark:text-sky-400">{avgQuizPct}%</p>
              <p className="mt-2 text-xs text-slate-500">Topshirilgan testlar: {quizEntries.length} ta</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Joriy bilim darajasi</p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{studentLevel}</p>
              <p className="mt-2 text-xs font-bold text-amber-600 dark:text-amber-400">{progress.xp || 0} XP to&apos;plangan</p>
            </div>
          </div>

          {/* Test tarixi va Zaif formulalar */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <span>Mavzular bo&apos;yicha natijalar</span>
              </h2>

              <div className="mt-4 space-y-2.5">
                {TOPICS.map((tp) => {
                  const res = progress.quizResults?.[tp.id];
                  const pct = res?.percentage ?? 0;
                  return (
                    <div key={tp.id} className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => onSelectTopic?.(tp.id)}
                        className="w-44 truncate text-left font-bold text-slate-800 hover:text-indigo-600 dark:text-slate-200"
                        title={tp.title}
                      >
                        {getTopicNumber(tp)}. {tp.title}
                      </button>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-sky-500' : pct > 0 ? 'bg-amber-500' : 'bg-slate-300'
                          }`}
                          style={{ width: `${Math.max(res ? pct : 0, 0)}%` }}
                        />
                      </div>
                      <span className="w-12 text-right font-extrabold text-slate-700 dark:text-slate-300">
                        {res ? `${pct}%` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Zaif formulalar va harakat rejasi */}
            <section className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-sm dark:border-rose-900/50 dark:bg-slate-900">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                  <AlertTriangle className="h-5 w-5 text-rose-500" />
                  <span>Zaif formulalar va xatolar</span>
                </h2>

                {weakFormulas.length > 0 ? (
                  <div className="mt-3 space-y-2.5">
                    {weakFormulas.slice(0, 5).map((m, idx) => (
                      <div key={idx} className="rounded-xl border border-rose-100 bg-rose-50/50 p-3 text-xs dark:border-rose-900/40 dark:bg-rose-950/30">
                        <p className="font-extrabold text-rose-800 dark:text-rose-200">
                          {m.conceptTag || `${getTopicNumber(m.topicId)}-mavzu xatosi`}
                        </p>
                        {m.formula && (
                          <div className="mt-1.5">
                            <RichMath text={m.formula} />
                          </div>
                        )}
                        <p className="mt-1 text-slate-600 dark:text-slate-400">
                          Savol: <RichMath text={m.question} />
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Hozircha test xatolari qayd etilmagan.</span>
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-sm dark:border-indigo-900/60 dark:bg-indigo-950/30">
                <h3 className="text-base font-extrabold text-indigo-950 dark:text-white">
                  Individual harakat rejasi
                </h3>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  Keyingi tavsiya etilgan qadam: <strong>{getTopicNumber(recommendedTopic)}. {recommendedTopic.title}</strong> mavzusini ko&apos;rib chiqing va testini ishlang.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTopic?.(recommendedTopic.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
                  >
                    <span>Mavzuni ochish</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent('open-ai-ustoz', {
                          detail: {
                            prompt: `Mening o'zlashtirishim ${overallProgressPct}%, darajam ${studentLevel}. "${recommendedTopic.title}" mavzusini samarali o'rganish uchun qisqa reja tuzib bering.`,
                          },
                        }),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300 bg-white px-3.5 py-2 text-xs font-extrabold text-violet-800 hover:bg-violet-50 dark:border-violet-800 dark:bg-slate-900 dark:text-violet-200"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    <span>AI Reja olish</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Progressni tozalash</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-rose-600">Ishonchingiz komilmi?</span>
                    <button
                      type="button"
                      onClick={() => { clearProgress(); setConfirmClear(false); }}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white"
                    >
                      Ha, o&apos;chirish
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-lg bg-slate-200 px-2.5 py-1 font-bold text-slate-800"
                    >
                      Bekor
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* ==================== O'QITUVCHI ANALITIKA PANELI ==================== */
        <div className="space-y-6">
          {/* Ustoz boshqaruv tumbleri: 5. AI Ustoz (Kalkulyator) bo'limi */}
          <section className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/80 via-white to-violet-50/70 p-5 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/30 dark:via-slate-900 dark:to-violet-950/30">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm dark:bg-indigo-500">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>{t('topicLayout.tabAi', '5. ✨ AI Ustoz (Kalkulyator)')}</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      aiTabEnabled
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                    }`}
                  >
                    {aiTabEnabled
                      ? t('analytics.aiTabOn', 'Yoqilgan')
                      : t('analytics.aiTabOff', "O'chirilgan")}
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {t('analytics.aiTabToggleLabel', "5. ✨ AI Ustoz (Kalkulyator) bo'limini yoqish")}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {t(
                    'analytics.aiTabToggleDesc',
                    "O'chirilganda barcha mavzular ichidagi «5. ✨ AI Ustoz (Kalkulyator)» bo'limi yashiriladi (masalan, imtihon yoki nazorat ishi paytida).",
                  )}
                </p>
                {aiToggleNotice && (
                  <p
                    className={`text-[11px] font-bold ${
                      aiToggleNotice.type === 'error'
                        ? 'text-rose-600 dark:text-rose-400'
                        : aiToggleNotice.type === 'success'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {aiToggleNotice.text}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={aiTabEnabled}
                  aria-label={t('analytics.aiTabToggleLabel', "5. ✨ AI Ustoz (Kalkulyator) bo'limini yoqish")}
                  disabled={aiToggleBusy}
                  onClick={handleToggleAiTab}
                  className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-slate-900 ${
                    aiTabEnabled
                      ? 'bg-emerald-500 dark:bg-emerald-500'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                      aiTabEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Guruh KPI kartochkalari */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Talabalar soni</p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">{groupKpis.totalStudents}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Guruh o&apos;rtacha bali</p>
              <p className="mt-2 text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{groupKpis.avgGroupPct}%</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">O&apos;rtacha tugatilgan mavzu</p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{groupKpis.avgCompleted} / {TOPICS.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Eng yuqori XP</p>
              <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400">{groupKpis.topXp}</p>
            </div>
          </div>

          {/* Guruhdagi eng ko'p xatolar reytingi + bo'limlar ustun grafigi */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
                <span>Eng ko&apos;p xato qilinadigan mavzu va formulalar</span>
              </h2>
              <div className="mt-4 space-y-3">
                {topErrors.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs font-bold text-slate-500 dark:border-slate-800">
                    Hozircha talabalar xatolari qayd etilmagan.
                  </p>
                ) : (
                  topErrors.map((err, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectTopic?.(err.topicId)}
                          className="font-extrabold text-slate-900 hover:text-indigo-600 dark:text-white"
                        >
                          {idx + 1}. {err.topic}
                        </button>
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-extrabold text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                          {err.count} xato
                        </span>
                      </div>
                      {err.formula && (
                        <div className="mt-1.5 text-slate-700 dark:text-slate-300">
                          <RichMath text={err.formula} />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* SVG ustunli grafik: talabalar bali */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Talabalar o&apos;zlashtirish grafigi (%)
              </h2>
              {studentsTable.length === 0 ? (
                <div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs font-bold text-slate-500 dark:border-slate-800">
                  Hozircha ro&apos;yxatdan o&apos;tgan talabalar yo&apos;q.
                </div>
              ) : (
                <div className="mt-4 flex h-64 items-end gap-3 border-b border-l border-slate-200 px-3 pb-2 pt-4 dark:border-slate-700">
                  {studentsTable.map((st) => (
                    <div key={st.id} className="flex flex-1 flex-col items-center gap-1.5">
                      <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-200">
                        {st.avgPct}%
                      </span>
                      <div
                        className={`w-full max-w-[44px] rounded-t-lg transition-all ${
                          st.avgPct >= 80 ? 'bg-emerald-500' : st.avgPct >= 50 ? 'bg-indigo-500' : 'bg-amber-500'
                        }`}
                        style={{ height: `${Math.max(12, Math.round((st.avgPct / 100) * 180))}px` }}
                      />
                      <span className="w-full truncate text-center text-[10px] font-bold text-slate-500">
                        {st.name.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Filtr + CSV (Excel UTF-8 BOM) eksport jadvali */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Talaba, guruh yoki xatoni izlash..."
                    className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="all">Barcha darajalar</option>
                  <option value="Yuqori">Yuqori (&ge;80%)</option>
                  <option value="O'rta">O&apos;rta (50–79%)</option>
                  <option value="Boshlang'ich">Boshlang&apos;ich (&lt;50%)</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={loadStudents}
                  disabled={studentsLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span>{studentsLoading ? 'Yuklanmoqda...' : 'Yangilash'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  <span>Excel / CSV hisobot (.csv)</span>
                </button>
              </div>
            </div>

            {studentsLoadError && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                {studentsLoadError}
              </div>
            )}

            {deleteNotice && (
              <div
                className={`mt-3 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                  deleteNotice.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {deleteNotice.text}
              </div>
            )}

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2.5 pr-4 font-extrabold">Talaba</th>
                    <th className="py-2.5 pr-4 font-extrabold">Guruh</th>
                    <th className="py-2.5 pr-4 font-extrabold">{t('analytics.currentTopicCol', 'Joriy mavzu')}</th>
                    <th className="py-2.5 pr-4 font-extrabold">Mavzular</th>
                    <th className="py-2.5 pr-4 font-extrabold">O&apos;rtacha bal</th>
                    <th className="py-2.5 pr-4 font-extrabold">Daraja</th>
                    <th className="py-2.5 pr-4 font-extrabold">XP</th>
                    <th className="py-2.5 pr-4 font-extrabold">Zaif tushuncha</th>
                    <th className="py-2.5 pl-2 text-right font-extrabold">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {studentsTable.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-xs font-bold text-slate-500">
                        Hozircha ro&apos;yxatda talabalar yo&apos;q.
                      </td>
                    </tr>
                  ) : (
                    studentsTable.map((st) => (
                      <tr key={st.id} className={st.isYou ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''}>
                        <td className="py-3 pr-4 font-extrabold text-slate-900 dark:text-white">{st.name}</td>
                        <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{st.group}</td>
                        <td className="py-3 pr-4 max-w-[180px] truncate text-slate-700 dark:text-slate-300" title={st.currentTopicTitle}>
                          {st.currentTopicTitle}
                        </td>
                        <td className="py-3 pr-4 font-bold">{st.completed} / {TOPICS.length}</td>
                        <td className="py-3 pr-4 font-extrabold text-indigo-600 dark:text-indigo-400">{st.avgPct}%</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-extrabold ${
                              st.level === 'Yuqori'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                : st.level === "O'rta"
                                  ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200'
                                  : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                            }`}
                          >
                            {st.level}
                          </span>
                        </td>
                        <td className="py-3 pr-4 font-bold">{st.xp}</td>
                        <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{st.weakConcept}</td>
                        <td className="py-3 pl-2 text-right whitespace-nowrap">
                          {confirmDeleteId === st.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingId === st.id}
                                onClick={() => handleDeleteStudent(st)}
                                className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-rose-700 disabled:opacity-50"
                              >
                                {deletingId === st.id ? '...' : "Ha, o'chirish"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                              >
                                Bekor
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenStudentWork?.(st.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 dark:hover:bg-indigo-900/60"
                                title="Talabaning yechgan mustaqil ishini ko'rish"
                              >
                                <ClipboardList className="h-3.5 w-3.5" />
                                <span>Mustaqil ish</span>
                                {(st.indepVerified > 0 || st.indepAnswered > 0) && (
                                  <span className="rounded bg-indigo-600/15 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-800 dark:bg-indigo-400/20 dark:text-indigo-200">
                                    {st.indepVerified > 0 ? `${st.indepVerified}/17` : `${st.indepAnswered}`}
                                  </span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(st.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50"
                                title="Talabani o'chirish"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>O&apos;chirish</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
