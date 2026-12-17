import { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Layers,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { RichMath } from '../components/MathTex';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { MUSTAQIL_EXERCISES_BY_SECTION } from '../data/mustaqilExercises';
import { SECTIONS, TOPICS, getTopicNumber } from '../data/topics';
import { awardXp, updateIndependentWork, useProgress } from '../utils/progressStore';
import { safeGetJson, safeSetJson } from '../utils/safeStorage';

const WORK_STORAGE_KEY = 'chiziqli-algebra-mustaqil-ish-v1';
const CUSTOM_TASKS_KEY = 'chiziqli-algebra-mustaqil-custom-v1';
const TOTAL_SECTIONS = 17;
const MAX_TOTAL_SCORE = 10;
const POINTS_PER_SECTION = MAX_TOTAL_SCORE / TOTAL_SECTIONS; // 0.5882352941176471
const DISPLAY_POINTS_PER_SECTION = Number(POINTS_PER_SECTION.toFixed(2)); // 0.59

function formatRoundedScore(val) {
  const num = Number(val) || 0;
  if (num <= 0) return '0';
  if (num >= MAX_TOTAL_SCORE) return String(MAX_TOTAL_SCORE);
  return String(Number(num.toFixed(2)));
}

const LABELS = {
  uz: {
    badge: "MUSTAQIL YECHISH UCHUN MISOL VA MASALALAR • 17 TA BO'LIM",
    title: 'Mustaqil ish bo‘limi',
    subtitle:
      "Darslikdagi barcha «Mustaqil yechish uchun misol va masalalar» 17 ta bo‘limga joylangan. Har bir misolni ko‘rib, yoniga javobingizni yozing. 1 ta bo‘lim tasdiqlansa ≈ 0.59 bal, 17 ta bo‘lim uchun 10 bal beriladi.",
    completed: 'Tekshirilgan bo‘lim',
    progressPct: 'O‘zlashtirish',
    earnedScore: 'Mustaqil ish bali',
    sectionWord: 'bo‘lim',
    allModulesBtn: 'Barcha 17 bo‘lim',
    prevSection: 'Oldingi bo‘lim',
    nextSection: 'Keyingi bo‘lim',
    printBtn: 'Hisobotni chop etish / PDF',
    allSections: 'Barcha bo‘limlar',
    allStatuses: 'Barchasi',
    doneOnly: 'Tekshirilganlar',
    todoOnly: 'Tekshirilmaganlar',
    searchPlaceholder: "Bo‘lim yoki misol matnidan qidirish...",
    exerciseColTitle: 'Mustaqil yechish uchun misol va masalalar',
    answerColTitle: 'Talaba javobi (yoniga yozing)',
    answerPlaceholder:
      'Javobingizni yoki yechimni kiriting... (LaTeX $...$ ham ishlaydi)',
    answeredCount: 'Javob yozilgan',
    verifiedExCount: 'Tekshirilgan misol',
    previewOn: 'KaTeX ko‘rinish',
    previewOff: 'Tahrirlash',
    markVerified: 'Tekshirildi',
    verifiedBadge: 'Tekshirilgan',
    sectionVerifiedBadge: 'Bo‘lim tekshirildi',
    sectionWaitingBadge: 'Misollar tekshirilmoqda',
    studentSelectLabel: 'Tekshirilayotgan talaba:',
    localProfileLabel: 'Joriy mahalliy profil',
    askAi: 'AI Ustoz',
    teacherPanelTitle: "O'qituvchi paneli: Yangi mustaqil ish qo'shish",
    teacherAddBtn: 'Topshiriqni qo‘shish',
    taskTitlePh: 'Topshiriq sarlavhasi',
    taskDeadlinePh: 'Muddat (masalan: 5-hafta)',
    taskStatementPh: 'Masala matni ($...$ va $$...$$ LaTeX formulalar bilan)',
    emptyList: 'Tanlangan filtrlar bo‘yicha bo‘lim topilmadi.',
  },
  ru: {
    badge: 'ЗАДАЧИ ДЛЯ САМОСТОЯТЕЛЬНОГО РЕШЕНИЯ • 17 РАЗДЕЛОВ',
    title: 'Раздел самостоятельной работы',
    subtitle:
      'Задачи «Mustaqil yechish uchun misol va masalalar» распределены по 17 разделам. Решите пример и запишите ответ рядом. За 1 проверенный раздел ≈ 0.59 б., за все 17 — 10 баллов.',
    completed: 'Проверено разделов',
    progressPct: 'Прогресс',
    earnedScore: 'Балл (из 10)',
    sectionWord: 'раздел',
    allModulesBtn: 'Все 17 разделов',
    prevSection: 'Предыдущий раздел',
    nextSection: 'Следующий раздел',
    printBtn: 'Печать / PDF отчёт',
    allSections: 'Все разделы',
    allStatuses: 'Все',
    doneOnly: 'Проверенные',
    todoOnly: 'Непроверенные',
    searchPlaceholder: 'Поиск по разделу или условию задачи...',
    exerciseColTitle: 'Примеры и задачи для самостоятельного решения',
    answerColTitle: 'Ваш ответ (рядом с примером)',
    answerPlaceholder: 'Введите ваш ответ или решение... (поддерживается $...$ LaTeX)',
    answeredCount: 'Ответов записано',
    verifiedExCount: 'Проверено задач',
    previewOn: 'KaTeX вид',
    previewOff: 'Редактор',
    markVerified: 'Проверено',
    verifiedBadge: 'Проверено',
    sectionVerifiedBadge: 'Раздел проверен',
    sectionWaitingBadge: 'Проверяются задачи',
    studentSelectLabel: 'Проверяемый студент:',
    localProfileLabel: 'Текущий локальный профиль',
    askAi: 'AI Учитель',
    teacherPanelTitle: 'Панель преподавателя: Добавить задание',
    teacherAddBtn: 'Добавить задание',
    taskTitlePh: 'Название задания',
    taskDeadlinePh: 'Срок (например: 5-неделя)',
    taskStatementPh: 'Условие задачи (с формулами $...$ и $$...$$)',
    emptyList: 'По выбранным фильтрам разделы не найдены.',
  },
  en: {
    badge: 'INDEPENDENT PRACTICE EXERCISES • 17 SECTIONS',
    title: 'Independent Study Sections',
    subtitle:
      'Textbook exercises distributed across all 17 sections. View each problem and write your answer right beside it. 1 verified section ≈ 0.59 pts, 17 sections = 10 pts.',
    completed: 'Verified Sections',
    progressPct: 'Completion',
    earnedScore: 'Total Score',
    sectionWord: 'section',
    allModulesBtn: 'All 17 Sections',
    prevSection: 'Previous Section',
    nextSection: 'Next Section',
    printBtn: 'Print / Export PDF',
    allSections: 'All Modules',
    allStatuses: 'All',
    doneOnly: 'Verified',
    todoOnly: 'Unverified',
    searchPlaceholder: 'Search by section or exercise...',
    exerciseColTitle: 'Exercises for Independent Solution',
    answerColTitle: 'Your Answer (write beside problem)',
    answerPlaceholder: 'Enter your answer or steps... ($...$ LaTeX supported)',
    answeredCount: 'Answered',
    verifiedExCount: 'Verified exercises',
    previewOn: 'KaTeX preview',
    previewOff: 'Edit',
    markVerified: 'Verify',
    verifiedBadge: 'Verified',
    sectionVerifiedBadge: 'Section Verified',
    sectionWaitingBadge: 'Verifying exercises',
    studentSelectLabel: 'Student submission:',
    localProfileLabel: 'Current local profile',
    askAi: 'AI Tutor',
    teacherPanelTitle: 'Teacher Controls: Add Custom Task',
    teacherAddBtn: 'Add Task',
    taskTitlePh: 'Task title',
    taskDeadlinePh: 'Deadline (e.g. Week 5)',
    taskStatementPh: 'Problem statement with $...$ LaTeX',
    emptyList: 'No sections match your filters.',
  },
};

function loadLegacyExerciseAnswers() {
  const saved = safeGetJson(WORK_STORAGE_KEY, null);
  return saved?.exerciseAnswers && typeof saved.exerciseAnswers === 'object'
    ? saved.exerciseAnswers
    : {};
}

function getStudentParamFromHash() {
  if (typeof window === 'undefined') return '';
  const rawHash = window.location.hash.replace(/^#/, '');
  const [, queryPart = ''] = rawHash.split('?');
  if (!queryPart) return '';
  return new URLSearchParams(queryPart).get('student') || '';
}

export default function MustaqilIshPage({ projectorMode = false, initialStudentId = '' }) {
  const { lang } = useLanguage();
  const { profile, isTeacher, teacherToken } = useAuth();
  const progress = useProgress();
  const L = LABELS[lang] || LABELS.uz;

  const [customTasks, setCustomTasks] = useState(() =>
    safeGetJson(CUSTOM_TASKS_KEY, []),
  );

  const [studentsList, setStudentsList] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(
    () => initialStudentId || getStudentParamFromHash() || 'local',
  );
  const [verifyingUid, setVerifyingUid] = useState(null);
  const [teacherActionError, setTeacherActionError] = useState('');

  useEffect(() => {
    if (initialStudentId) {
      setSelectedStudentId(initialStudentId);
    }
  }, [initialStudentId]);

  useEffect(() => {
    let cancelled = false;
    if (!isTeacher || !teacherToken) {
      setStudentsList([]);
      setStudentsLoading(false);
      setSelectedStudentId('local');
      return () => {
        cancelled = true;
      };
    }

    setStudentsLoading(true);
    fetch('/api/teacher-auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({ action: 'students', token: teacherToken }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.ok && Array.isArray(data.students)) {
          setStudentsList(data.students);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setStudentsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isTeacher, teacherToken]);

  useEffect(() => {
    const storeIndep = progress.independentWork;
    const hasStoreEx =
      storeIndep?.exerciseAnswers &&
      Object.keys(storeIndep.exerciseAnswers).length > 0;
    const legacyEx = loadLegacyExerciseAnswers();
    if (!hasStoreEx && Object.keys(legacyEx).length > 0) {
      updateIndependentWork({
        exerciseAnswers: { ...legacyEx, ...(storeIndep?.exerciseAnswers || {}) },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRemoteStudent = useMemo(() => {
    if (!isTeacher || selectedStudentId === 'local') return null;
    return studentsList.find((s) => s.id === selectedStudentId) || null;
  }, [isTeacher, selectedStudentId, studentsList]);

  const workState = useMemo(() => {
    if (selectedRemoteStudent) {
      const rem = selectedRemoteStudent.progress?.independentWork || {};
      return {
        variant: Number(rem.variant) || 1,
        verifiedIds: Array.isArray(rem.verifiedIds) ? rem.verifiedIds : [],
        verifiedExerciseKeys: Array.isArray(rem.verifiedExerciseKeys)
          ? rem.verifiedExerciseKeys
          : [],
        xpClaimedIds: Array.isArray(rem.xpClaimedIds) ? rem.xpClaimedIds : [],
        notes: rem.notes && typeof rem.notes === 'object' ? rem.notes : {},
        answers: rem.answers && typeof rem.answers === 'object' ? rem.answers : {},
        exerciseAnswers:
          rem.exerciseAnswers && typeof rem.exerciseAnswers === 'object'
            ? rem.exerciseAnswers
            : {},
        timestamps:
          rem.timestamps && typeof rem.timestamps === 'object' ? rem.timestamps : {},
      };
    }

    const cur = progress.independentWork || {};
    return {
      variant: Number(cur.variant) || 1,
      verifiedIds: Array.isArray(cur.verifiedIds) ? cur.verifiedIds : [],
      verifiedExerciseKeys: Array.isArray(cur.verifiedExerciseKeys)
        ? cur.verifiedExerciseKeys
        : [],
      xpClaimedIds: Array.isArray(cur.xpClaimedIds) ? cur.xpClaimedIds : [],
      notes: cur.notes && typeof cur.notes === 'object' ? cur.notes : {},
      answers: cur.answers && typeof cur.answers === 'object' ? cur.answers : {},
      exerciseAnswers:
        cur.exerciseAnswers && typeof cur.exerciseAnswers === 'object'
          ? cur.exerciseAnswers
          : {},
      timestamps:
        cur.timestamps && typeof cur.timestamps === 'object' ? cur.timestamps : {},
    };
  }, [progress.independentWork, selectedRemoteStudent]);

  const [selectedSection, setSelectedSection] = useState(1);
  const [sectionFilter, setSectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewMap, setPreviewMap] = useState({});

  const [newTask, setNewTask] = useState({
    topicId: 1,
    title: '',
    deadline: '',
    statement: '',
  });
  const [showTeacherForm, setShowTeacherForm] = useState(false);

  const persistLocalWork = (nextPatch) => {
    const merged = {
      ...workState,
      ...nextPatch,
    };
    const vCount = TOPICS.filter((tp) =>
      (merged.verifiedIds || []).includes(`topic-${tp.id}`),
    ).length;
    merged.score =
      vCount >= TOTAL_SECTIONS ? MAX_TOTAL_SCORE : (vCount * MAX_TOTAL_SCORE) / TOTAL_SECTIONS;
    updateIndependentWork(merged);
    safeSetJson(WORK_STORAGE_KEY, {
      variant: merged.variant,
      exerciseAnswers: merged.exerciseAnswers,
    });
  };

  const sectionCards = useMemo(() => {
    const customByTopic = {};
    for (const ct of Array.isArray(customTasks) ? customTasks : []) {
      const tid = Number(ct.topicId) || 1;
      if (!customByTopic[tid]) customByTopic[tid] = [];
      customByTopic[tid].push(ct);
    }

    return TOPICS.map((topic) => {
      const secData = MUSTAQIL_EXERCISES_BY_SECTION[topic.id] || {
        deadline: `${getTopicNumber(topic)}-hafta`,
        items: [],
      };
      const displayNum = getTopicNumber(topic);
      const extraItems = (customByTopic[topic.id] || []).map((ct, idx) => ({
        num: `Q${idx + 1}`,
        group: idx === 0 ? "O'qituvchi qo'shgan qo'shimcha topshiriqlar:" : undefined,
        prompt: `**${ct.title}** — ${ct.statement}`,
        customUid: ct.uid,
      }));

      return {
        uid: `topic-${topic.id}`,
        topicId: topic.id,
        displayNum,
        topic,
        deadline: `${displayNum}-hafta`,
        items: [...secData.items, ...extraItems],
      };
    });
  }, [customTasks]);

  const selectedTopicIndex = TOPICS.findIndex((tp) => tp.id === Number(selectedSection));

  const isFilteringAll =
    selectedSection === 'all' ||
    sectionFilter !== 'all' ||
    statusFilter !== 'all' ||
    Boolean(searchQuery.trim());

  const visibleSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sectionCards.filter((sec) => {
      if (!isFilteringAll && Number(sec.topicId) !== Number(selectedSection)) {
        return false;
      }
      if (sectionFilter !== 'all' && sec.topic?.sectionId !== sectionFilter) {
        return false;
      }
      const isVerified = workState.verifiedIds.includes(sec.uid);
      if (statusFilter === 'done' && !isVerified) return false;
      if (statusFilter === 'todo' && isVerified) return false;
      if (!q) return true;
      return (
        sec.topic.title.toLowerCase().includes(q) ||
        String(sec.displayNum) === q ||
        String(sec.topicId) === q ||
        sec.items.some((it) => it.prompt.toLowerCase().includes(q))
      );
    });
  }, [
    sectionCards,
    isFilteringAll,
    selectedSection,
    sectionFilter,
    statusFilter,
    searchQuery,
    workState.verifiedIds,
  ]);

  const verifiedSectionCount = TOPICS.filter((tp) =>
    workState.verifiedIds.includes(`topic-${tp.id}`),
  ).length;
  const completionPct = Math.round((verifiedSectionCount / TOTAL_SECTIONS) * 100);
  const exactScore =
    verifiedSectionCount >= TOTAL_SECTIONS
      ? MAX_TOTAL_SCORE
      : (verifiedSectionCount * MAX_TOTAL_SCORE) / TOTAL_SECTIONS;
  const compactScore = formatRoundedScore(exactScore);

  const studentDisplayName = selectedRemoteStudent
    ? selectedRemoteStudent.display_name ||
      selectedRemoteStudent.full_name ||
      selectedRemoteStudent.name ||
      selectedRemoteStudent.email ||
      'Talaba'
    : progress.studentName ||
      profile?.display_name ||
      profile?.full_name ||
      "Qo'qon Universiteti talabasi";

  const handleToggleExerciseVerified = async (sec, exKey) => {
    if (!isTeacher) return;
    setTeacherActionError('');
    const sectionExerciseKeys = sec.items.map(
      (it, idx) => `${sec.topicId}:${it.num}:${idx}`,
    );
    const currentlyExVerified = workState.verifiedExerciseKeys.includes(exKey);
    const nextExVerifiedState = !currentlyExVerified;

    if (selectedRemoteStudent && teacherToken) {
      setVerifyingUid(exKey);
      try {
        const resp = await fetch('/api/teacher-auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${teacherToken}`,
          },
          body: JSON.stringify({
            action: 'verify-independent-work',
            token: teacherToken,
            studentId: selectedRemoteStudent.id,
            taskUid: sec.uid,
            exerciseKey: exKey,
            sectionExerciseKeys,
            verified: nextExVerifiedState,
            xpReward: 30,
          }),
        });
        const data = await resp.json();
        if (!resp.ok || !data?.ok) {
          setTeacherActionError(data?.error || 'Tekshirishni saqlab bo‘lmadi.');
        } else {
          setStudentsList((prev) =>
            prev.map((s) =>
              s.id === selectedRemoteStudent.id
                ? {
                    ...s,
                    xp: data.xp ?? s.xp,
                    progress: {
                      ...(s.progress || {}),
                      independentWork: data.independentWork,
                    },
                  }
                : s,
            ),
          );
        }
      } catch {
        setTeacherActionError('Server bilan aloqada xatolik yuz berdi.');
      } finally {
        setVerifyingUid(null);
      }
      return;
    }

    const nextExKeys = nextExVerifiedState
      ? Array.from(new Set([...workState.verifiedExerciseKeys, exKey]))
      : workState.verifiedExerciseKeys.filter((k) => k !== exKey);

    const exSet = new Set(nextExKeys);
    const allInSectionVerified =
      sectionExerciseKeys.length > 0 &&
      sectionExerciseKeys.every((k) => exSet.has(k));

    const nextVerified = allInSectionVerified
      ? Array.from(new Set([...workState.verifiedIds, sec.uid]))
      : workState.verifiedIds.filter((id) => id !== sec.uid);

    let nextClaimed = workState.xpClaimedIds;
    if (allInSectionVerified && !workState.xpClaimedIds.includes(sec.uid)) {
      nextClaimed = [...workState.xpClaimedIds, sec.uid];
      awardXp(30);
    }

    const nextTimestamps = { ...workState.timestamps };
    if (allInSectionVerified) {
      nextTimestamps[sec.uid] =
        nextTimestamps[sec.uid] || new Date().toLocaleDateString('uz-UZ');
    }

    persistLocalWork({
      verifiedExerciseKeys: nextExKeys,
      verifiedIds: nextVerified,
      xpClaimedIds: nextClaimed,
      timestamps: nextTimestamps,
    });
  };

  const handleExerciseAnswerChange = (exKey, value) => {
    if (selectedRemoteStudent) return;
    persistLocalWork({
      exerciseAnswers: {
        ...workState.exerciseAnswers,
        [exKey]: value,
      },
    });
  };

  const handleAskAiExercise = (sec, item, userAns) => {
    const draft = userAns ? `\n\nMening hozirgi javobim: ${userAns}` : '';
    const prompt = `${sec.displayNum}-bo'lim (${sec.topic.title}) — ${item.num}-misol:\n${item.prompt}${draft}\n\nShu misolni bosqichma-bosqich yechib, tushuntirib bering.`;
    window.dispatchEvent(new CustomEvent('open-ai-ustoz', { detail: { prompt } }));
  };

  const handleAddCustomTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim() || !newTask.statement.trim()) return;
    const item = {
      id: Date.now(),
      uid: `custom-${Date.now()}`,
      topicId: Number(newTask.topicId) || 1,
      title: newTask.title.trim(),
      deadline: newTask.deadline.trim() || 'Ixtiyoriy muddat',
      statement: newTask.statement.trim(),
    };
    const next = [...(Array.isArray(customTasks) ? customTasks : []), item];
    setCustomTasks(next);
    safeSetJson(CUSTOM_TASKS_KEY, next);
    setNewTask({
      topicId: Number(newTask.topicId) || 1,
      title: '',
      deadline: '',
      statement: '',
    });
    setShowTeacherForm(false);
  };

  const handleDeleteCustomTask = (customUid) => {
    const next = (Array.isArray(customTasks) ? customTasks : []).filter(
      (t) => t.uid !== customUid,
    );
    setCustomTasks(next);
    safeSetJson(CUSTOM_TASKS_KEY, next);
  };

  return (
    <div className="space-y-6">
      {/* Print-only formal sheet header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
          QO&apos;QON UNIVERSITETI • Raqamli texnologiyalar va matematika kafedrasi •
          Tuzuvchi: F.Sh.Borotov, PhD
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
          Chiziqli Algebra &amp; Differensial Tenglamalar — Mustaqil ish daftar
        </h1>
        <div className="mt-2 flex flex-wrap gap-6 text-sm text-slate-700">
          <span>
            Talaba: <strong>{studentDisplayName}</strong>
          </span>
          <span>
            Tasdiqlangan bo‘lim:{' '}
            <strong>
              {verifiedSectionCount} / {TOTAL_SECTIONS} ({completionPct}%)
            </strong>
          </span>
          <span>
            Mustaqil ish bali:{' '}
            <strong>
              {compactScore} / {MAX_TOTAL_SCORE} bal
            </strong>
          </span>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 text-white p-4 sm:p-6 md:p-7 shadow-lg print:hidden">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-[11px] sm:text-xs font-semibold tracking-wider">
              <ClipboardList className="w-3.5 h-3.5 shrink-0" />
              {L.badge}
            </div>
            <h2
              className={`font-extrabold tracking-tight ${
                projectorMode ? 'text-3xl md:text-4xl' : 'text-xl sm:text-2xl md:text-3xl'
              }`}
            >
              {L.title}
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
              {L.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
              <div className="text-[11px] sm:text-xs text-slate-300">{L.completed}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-300 mt-0.5">
                {verifiedSectionCount}/{TOTAL_SECTIONS}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
              <div className="text-[11px] sm:text-xs text-slate-300">{L.progressPct}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-cyan-300 mt-0.5">
                {completionPct}%
              </div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
              <div className="text-[11px] sm:text-xs text-slate-300">{L.earnedScore}</div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-300 mt-0.5">
                {compactScore} / 10
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs md:text-sm text-slate-300">
            1 {L.sectionWord} ≈{' '}
            <span className="font-mono font-bold text-amber-300">
              {DISPLAY_POINTS_PER_SECTION}
            </span>{' '}
            bal &nbsp;•&nbsp; {TOTAL_SECTIONS} {L.sectionWord} ={' '}
            <span className="font-mono font-bold text-emerald-300">10</span> bal
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isTeacher && (
              <button
                type="button"
                onClick={() => setShowTeacherForm((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {L.teacherAddBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 font-semibold text-sm transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {L.printBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Teacher Student Selector */}
      {isTeacher && studentsList.length > 0 && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/60 dark:bg-indigo-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="text-xs md:text-sm font-bold text-indigo-950 dark:text-indigo-200">
              {L.studentSelectLabel}
            </span>
            <select
              value={selectedStudentId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedStudentId(nextId);
                window.location.hash =
                  nextId && nextId !== 'local'
                    ? `mustaqil-ish?student=${encodeURIComponent(nextId)}`
                    : 'mustaqil-ish';
              }}
              className="rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              <option value="local">{L.localProfileLabel}</option>
              {studentsList.map((st) => {
                const sName =
                  st.display_name || st.full_name || st.name || st.email || 'Talaba';
                const verifiedCnt = Array.isArray(
                  st.progress?.independentWork?.verifiedIds,
                )
                  ? st.progress.independentWork.verifiedIds.filter((id) =>
                      /^topic-(1[0-7]|[1-9])$/.test(String(id)),
                    ).length
                  : 0;
                return (
                  <option key={st.id} value={st.id}>
                    {sName} ({verifiedCnt}/{TOTAL_SECTIONS})
                  </option>
                );
              })}
            </select>
            {studentsLoading && selectedStudentId !== 'local' && !selectedRemoteStudent && (
              <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                Talaba ishlari yuklanmoqda...
              </span>
            )}
          </div>
          {teacherActionError && (
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {teacherActionError}
            </span>
          )}
        </div>
      )}

      {/* Teacher Custom Task Form */}
      {isTeacher && showTeacherForm && (
        <form
          onSubmit={handleAddCustomTask}
          className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 p-5 space-y-4 print:hidden"
        >
          <h3 className="text-base font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            {L.teacherPanelTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={newTask.topicId}
              onChange={(e) =>
                setNewTask((p) => ({ ...p, topicId: Number(e.target.value) }))
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {TOPICS.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {getTopicNumber(tp)}-bo‘lim: {tp.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder={L.taskTitlePh}
              value={newTask.title}
              onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder={L.taskDeadlinePh}
              value={newTask.deadline}
              onChange={(e) =>
                setNewTask((p) => ({ ...p, deadline: e.target.value }))
              }
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder={L.taskStatementPh}
            value={newTask.statement}
            onChange={(e) =>
              setNewTask((p) => ({ ...p, statement: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowTeacherForm(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold cursor-pointer"
            >
              {L.teacherAddBtn}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSectionFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sectionFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {L.allSections}
          </button>
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSectionFilter(sec.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                sectionFilter === sec.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={L.searchPlaceholder}
              className="pl-9 pr-3 py-1.5 w-full sm:w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-800 dark:text-slate-100"
          >
            <option value="all">{L.allStatuses}</option>
            <option value="todo">{L.todoOnly}</option>
            <option value="done">{L.doneOnly}</option>
          </select>
        </div>
      </div>

      {/* 17 ta Bo'lim Selector */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            17 ta Mustaqil ish bo‘limi (1 bo‘lim ≈ {DISPLAY_POINTS_PER_SECTION} bal)
          </div>
          <div className="flex items-center gap-2">
            {!isFilteringAll && (
              <>
                <button
                  type="button"
                  disabled={selectedTopicIndex <= 0}
                  onClick={() => {
                    if (selectedTopicIndex > 0) {
                      setSelectedSection(TOPICS[selectedTopicIndex - 1].id);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  {L.prevSection}
                </button>
                <button
                  type="button"
                  disabled={selectedTopicIndex < 0 || selectedTopicIndex >= TOPICS.length - 1}
                  onClick={() => {
                    if (selectedTopicIndex >= 0 && selectedTopicIndex < TOPICS.length - 1) {
                      setSelectedSection(TOPICS[selectedTopicIndex + 1].id);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  {L.nextSection}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setSectionFilter('all');
                setStatusFilter('all');
                setSearchQuery('');
                setSelectedSection((prev) => (prev === 'all' ? 1 : 'all'));
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                selectedSection === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {L.allModulesBtn}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-9 gap-2">
          {TOPICS.map((tp) => {
            const secUid = `topic-${tp.id}`;
            const secVerified = workState.verifiedIds.includes(secUid);
            const isActive = !isFilteringAll && Number(selectedSection) === tp.id;
            return (
              <button
                key={secUid}
                type="button"
                onClick={() => {
                  setSectionFilter('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                  setSelectedSection(tp.id);
                }}
                title={tp.title}
                className={`flex items-center justify-between gap-1.5 px-3 py-2 rounded-xl border text-left text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                    : secVerified
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">
                  {getTopicNumber(tp)}-{L.sectionWord}
                </span>
                {secVerified && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sections & Side-by-Side Exercises */}
      {visibleSections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-slate-500 dark:text-slate-400">
          {L.emptyList}
        </div>
      ) : (
        <div className="space-y-6">
          {visibleSections.map((sec) => {
            const sectionExerciseKeys = sec.items.map(
              (it, idx) => `${sec.topicId}:${it.num}:${idx}`,
            );
            const verifiedExInSection = sectionExerciseKeys.filter((k) =>
              workState.verifiedExerciseKeys.includes(k),
            ).length;
            const isVerified =
              (sec.items.length > 0 && verifiedExInSection === sec.items.length) ||
              (verifiedExInSection === 0 && workState.verifiedIds.includes(sec.uid));
            const verifiedDate = workState.timestamps[sec.uid];
            const answeredInSection = sec.items.filter((it, idx) => {
              const exKey = `${sec.topicId}:${it.num}:${idx}`;
              const legacyKey = `${sec.topicId}:${it.num}`;
              return Boolean(
                (
                  workState.exerciseAnswers[exKey] ??
                  workState.exerciseAnswers[legacyKey] ??
                  ''
                ).trim(),
              );
            }).length;

            return (
              <section
                key={sec.uid}
                className={`rounded-2xl border p-5 md:p-6 transition shadow-sm space-y-5 break-inside-avoid ${
                  isVerified
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/15'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                {/* Section Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 text-xs font-bold">
                        <Layers className="w-3.5 h-3.5" />
                        {sec.displayNum}-{L.sectionWord}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                        {sec.deadline}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 text-xs font-bold">
                        {DISPLAY_POINTS_PER_SECTION} bal
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-200 text-xs font-semibold">
                        {L.answeredCount}: {answeredInSection}/{sec.items.length}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          isVerified
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {L.verifiedExCount}: {verifiedExInSection}/{sec.items.length}
                      </span>
                    </div>
                    <h3
                      className={`font-extrabold text-slate-900 dark:text-white ${
                        projectorMode ? 'text-2xl' : 'text-xl'
                      }`}
                    >
                      {sec.topic.title}
                    </h3>
                  </div>

                  {/* Read-only Section Verified Status (auto-activated when ALL exercises are verified) */}
                  <div className="flex items-center gap-2 print:hidden shrink-0">
                    {isVerified ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-sm font-bold">
                        <ShieldCheck className="w-4 h-4" />
                        {L.sectionVerifiedBadge}
                        {verifiedDate ? ` (${verifiedDate})` : ''}
                      </span>
                    ) : isTeacher ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
                        {L.sectionWaitingBadge} ({verifiedExInSection}/{sec.items.length})
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Column Titles */}
                <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <div className="lg:col-span-7">{L.exerciseColTitle}</div>
                  <div className="lg:col-span-5">{L.answerColTitle}</div>
                </div>

                {/* Exercises List (Misol chapda, Javobi o'ng yonida) */}
                <div className="space-y-3">
                  {sec.items.map((item, idx) => {
                    const exKey = `${sec.topicId}:${item.num}:${idx}`;
                    const legacyKey = `${sec.topicId}:${item.num}`;
                    const userAns =
                      workState.exerciseAnswers[exKey] ??
                      workState.exerciseAnswers[legacyKey] ??
                      '';
                    const isPreview = Boolean(previewMap[exKey]);
                    const isExVerified = workState.verifiedExerciseKeys.includes(exKey);

                    return (
                      <div key={exKey} className="space-y-2">
                        {item.group && (
                          <div className="pt-2 pb-1 text-sm font-bold text-indigo-700 dark:text-indigo-300">
                            <RichMath text={item.group} />
                          </div>
                        )}

                        <div
                          className={`grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch rounded-xl border p-3.5 md:p-4 transition ${
                            isExVerified
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                          }`}
                        >
                          {/* Left: Exercise Prompt */}
                          <div className="lg:col-span-7 flex items-start gap-3">
                            <span
                              className={`inline-flex items-center justify-center min-w-[34px] h-7 px-2 rounded-lg text-white text-xs font-extrabold shrink-0 mt-0.5 ${
                                isExVerified ? 'bg-emerald-600' : 'bg-indigo-600'
                              }`}
                            >
                              {item.num}.
                            </span>
                            <div
                              className={`flex-1 min-w-0 text-slate-900 dark:text-slate-100 leading-relaxed overflow-x-auto ${
                                projectorMode ? 'text-lg' : 'text-sm md:text-base'
                              }`}
                            >
                              <RichMath text={item.prompt} />
                            </div>
                          </div>

                          {/* Right: Answer Input Beside Exercise + Per-Exercise Verification */}
                          <div className="lg:col-span-5 flex flex-col justify-between gap-2 lg:border-l lg:border-slate-200 lg:dark:border-slate-700/70 lg:pl-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Javob:
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewMap((prev) => ({
                                      ...prev,
                                      [exKey]: !prev[exKey],
                                    }))
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  {isPreview ? L.previewOff : L.previewOn}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAskAiExercise(sec, item, userAns)}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 hover:underline cursor-pointer"
                                >
                                  <Bot className="w-3.5 h-3.5" />
                                  {L.askAi}
                                </button>
                                {isTeacher ? (
                                  <button
                                    type="button"
                                    disabled={verifyingUid === exKey}
                                    onClick={() => handleToggleExerciseVerified(sec, exKey)}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer disabled:opacity-60 ${
                                      isExVerified
                                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900'
                                    }`}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>
                                      {verifyingUid === exKey
                                        ? '...'
                                        : isExVerified
                                          ? L.verifiedBadge
                                          : L.markVerified}
                                    </span>
                                  </button>
                                ) : isExVerified ? (
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-200">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>{L.verifiedBadge}</span>
                                  </span>
                                ) : null}
                                {isTeacher && item.customUid && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteCustomTask(item.customUid)
                                    }
                                    className="text-rose-500 hover:text-rose-400 cursor-pointer"
                                    title="O'chirish"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {isPreview ? (
                              <div className="min-h-[68px] rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100">
                                {userAns ? (
                                  <RichMath text={userAns} />
                                ) : (
                                  <span className="text-slate-400 italic text-xs">
                                    Javob kiritilmagan.
                                  </span>
                                )}
                              </div>
                            ) : (
                              <textarea
                                rows={2}
                                readOnly={Boolean(selectedRemoteStudent)}
                                value={userAns}
                                onChange={(e) =>
                                  handleExerciseAnswerChange(exKey, e.target.value)
                                }
                                placeholder={L.answerPlaceholder}
                                className="w-full flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 print:hidden"
                              />
                            )}

                            {/* Print-only student answer */}
                            <div className="hidden print:block rounded-lg border border-slate-300 p-2 text-sm text-slate-900">
                              <RichMath text={userAns || '—'} />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
