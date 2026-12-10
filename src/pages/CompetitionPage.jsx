import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Trophy,
  Zap,
  Timer,
  Flame,
  Award,
  Medal,
  Lock,
  CheckCircle2,
  Play,
  SkipForward,
  RotateCcw,
  UserCheck,
  Maximize2,
  Minimize2,
  Delete,
  Users,
  UserPlus,
  Copy,
  Check,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
} from 'lucide-react';
import { TOPICS, getTopicNumber } from '../data/topics';
import { checkGeneratedAnswer, generateProblem } from '../utils/problemGenerator';
import { RichMath } from '../components/MathTex';
import {
  addLocalFriend,
  recordBlitzResult,
  setStudentName,
  useProgress,
} from '../utils/progressStore';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  addFriendByCode,
  fetchAllLeaderboard,
  fetchFriendsLeaderboard,
  isSupabaseConfigured,
} from '../utils/supabase';

const BADGES_CATALOG = [
  {
    id: 'first-topic',
    title: 'Birinchi qadam',
    desc: 'Istalgan 1 ta mavzu testini muvaffaqiyatli yakunlash',
    color: 'from-sky-500 to-indigo-600',
  },
  {
    id: 'laplace-master',
    title: 'Laplas ustasi',
    desc: '2-mavzudan (Determinantlar) kamida 80% natija olish',
    color: 'from-violet-500 to-purple-600',
  },
  {
    id: 'five-topics',
    title: '5 ta mavzu yopildi',
    desc: 'Kamida 5 ta mavzu bo‘yicha testni tugatish',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'zero-mistakes',
    title: '0 xato bilan test',
    desc: 'Mavzu testini 100% xatosiz topshirish',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 'blitz-champion',
    title: 'Blitz chempioni',
    desc: '60 soniyalik Blitzda 5+ to‘g‘ri javob yoki 80+ ball olish',
    color: 'from-rose-500 to-pink-600',
  },
  {
    id: 'researcher',
    title: 'Ilmiy tadqiqotchi',
    desc: 'Ilmiy laboratoriyada maqola shablonini eksport qilish',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'streak-3',
    title: '3 kunlik intizom',
    desc: 'Ketma-ket 3 kun platformada faol shug‘ullanish',
    color: 'from-lime-500 to-emerald-600',
  },
  {
    id: 'all-topics',
    title: 'Kurs mutlaq g‘olibi',
    desc: `Barcha ${TOPICS.length} ta mavzuni yakunlash`,
    color: 'from-yellow-400 to-amber-600',
  },
];

function pickTopicForScope(scope) {
  const pool =
    scope === 'algebra'
      ? TOPICS.filter((t) => t.sectionId === 'linear-algebra')
      : scope === 'ode'
        ? TOPICS.filter((t) => t.sectionId === 'differential-equations')
        : TOPICS;
  const chosen = pool[Math.floor(Math.random() * pool.length)] || TOPICS[0];
  return chosen.id;
}

export default function CompetitionPage({ onSelectTopic, onNavigateView }) {
  const progress = useProgress();
  const { user, profile, saveDisplayName } = useAuth();
  const { t } = useLanguage();
  const [scope, setScope] = useState('all');

  // Blitz state
  const [phase, setPhase] = useState('idle'); // 'idle' | 'playing' | 'finished'
  const [timeLeft, setTimeLeft] = useState(60);
  const [problem, setProblem] = useState(() => generateProblem(1, 'easy'));
  const [answer, setAnswer] = useState('');
  const [stats, setStats] = useState({ score: 0, correct: 0, wrong: 0, combo: 0, maxCombo: 0 });
  const [flashMsg, setFlashMsg] = useState(null);
  const [smartboardMode, setSmartboardMode] = useState(true);

  const [nameInput, setNameInput] = useState(progress.studentName || 'Siz (Talaba)');
  const [nameSaved, setNameSaved] = useState(false);

  // Leaderboard & Friends state
  const [leaderboardTab, setLeaderboardTab] = useState('all'); // 'all' | 'friends'
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [friendFeedback, setFriendFeedback] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [remoteAll, setRemoteAll] = useState([]);
  const [remoteFriends, setRemoteFriends] = useState([]);

  const myFriendCode =
    profile?.stats?.friendCode || profile?.friend_code || progress.friendCode || 'KU-000000';

  const reloadRemoteLeaderboards = async () => {
    if (!isSupabaseConfigured) return;
    const { data: allRows } = await fetchAllLeaderboard(50);
    if (allRows?.length) setRemoteAll(allRows);
    if (user?.id) {
      const { data: friendRows } = await fetchFriendsLeaderboard(user.id);
      if (friendRows) setRemoteFriends(friendRows);
    }
  };

  useEffect(() => {
    reloadRemoteLeaderboards();
  }, [user?.id, progress.xp]);

  const statsRef = useRef(stats);
  statsRef.current = stats;
  const inputRef = useRef(null);

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPhase('finished');
          recordBlitzResult(statsRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const loadNextQuestion = (nextScope = scope) => {
    const tid = pickTopicForScope(nextScope);
    const diff = Math.random() < 0.65 ? 'easy' : 'medium';
    setProblem(generateProblem(tid, diff));
    setAnswer('');
  };

  const handlePadPress = (key) => {
    if (phase !== 'playing') return;
    if (key === 'BACK') {
      setAnswer((prev) => prev.slice(0, -1));
      return;
    }
    if (key === 'CLEAR') {
      setAnswer('');
      return;
    }
    if (key === 'SUBMIT') {
      handleSubmitBlitz();
      return;
    }
    if (key === '-') {
      setAnswer((prev) => (prev.startsWith('-') ? prev.slice(1) : `-${prev}`));
      return;
    }
    setAnswer((prev) => `${prev}${key}`);
  };

  const handleStartBlitz = () => {
    setStats({ score: 0, correct: 0, wrong: 0, combo: 0, maxCombo: 0 });
    setTimeLeft(60);
    setFlashMsg(null);
    setPhase('playing');
    loadNextQuestion(scope);
  };

  const handleSubmitBlitz = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (phase !== 'playing') return;
    const res = checkGeneratedAnswer(problem, answer);
    if (!res.valid) return;

    if (res.correct) {
      const nextCombo = stats.combo + 1;
      const pts = 15 + (nextCombo - 1) * 5;
      setStats((s) => ({
        score: s.score + pts,
        correct: s.correct + 1,
        wrong: s.wrong,
        combo: nextCombo,
        maxCombo: Math.max(s.maxCombo, nextCombo),
      }));
      setFlashMsg({ ok: true, text: `+${pts} ball! (${nextCombo}x seriya)` });
      loadNextQuestion();
    } else {
      setStats((s) => ({
        ...s,
        wrong: s.wrong + 1,
        combo: 0,
      }));
      setFlashMsg({ ok: false, text: `Noto'g'ri! Javob: ${problem.expectedAnswers?.[0] || ''}` });
      loadNextQuestion();
    }
  };

  const handleSkip = () => {
    if (phase !== 'playing') return;
    setStats((s) => ({ ...s, combo: 0 }));
    setFlashMsg({ ok: false, text: "O'tkazib yuborildi" });
    loadNextQuestion();
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (user) {
      await saveDisplayName(nameInput);
    } else {
      setStudentName(nameInput);
    }
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleCopyFriendCode = async () => {
    try {
      await navigator.clipboard.writeText(myFriendCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddFriend = async (e) => {
    e.preventDefault();
    const cleaned = friendCodeInput.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned === myFriendCode) {
      setFriendFeedback({ ok: false, text: t('leaderboard.selfCodeError') });
      return;
    }

    if (isSupabaseConfigured && user?.id) {
      const res = await addFriendByCode(user.id, cleaned);
      if (res.ok && res.friend) {
        addLocalFriend({
          id: res.friend.id,
          friendCode: res.friend.stats?.friendCode || res.friend.friend_code || '',
          name: res.friend.display_name || res.friend.full_name || 'Talaba',
          group: res.friend.group_name || 'KU',
          xp: Number(res.friend.xp) || 0,
          completed: Object.keys(res.friend.completed_topics || {}).length,
          blitz: res.friend.stats?.blitzStats?.bestScore || res.friend.blitz_stats?.bestScore || 0,
          currentTopicId: res.friend.progress?.currentTopicId || res.friend.current_topic_id || null,
        });
        setFriendCodeInput('');
        setFriendFeedback({ ok: true, text: t('leaderboard.friendAdded') });
        reloadRemoteLeaderboards();
        return;
      }
      if (res.error === 'NOT_FOUND') {
        setFriendFeedback({ ok: false, text: t('leaderboard.friendNotFound') });
        return;
      }
    }

    setFriendFeedback({ ok: false, text: t('leaderboard.friendNotFound') });
  };

  const youRow = useMemo(
    () => ({
      id: user?.id || 'you',
      isYou: true,
      friendCode: myFriendCode,
      name: profile?.display_name || progress.studentName || 'Siz (Talaba)',
      group: profile?.group_name || 'Sizning profilingiz',
      xp: progress.xp || 0,
      completed: Object.keys(progress.completedTopics || {}).length,
      blitz: progress.blitzStats?.bestScore || 0,
      currentTopicId: progress.currentTopicId || null,
    }),
    [user?.id, profile, progress, myFriendCode],
  );

  const normalizeDbRow = (r) => ({
    id: r.id,
    isYou: user?.id ? r.id === user.id : false,
    friendCode: r.stats?.friendCode || r.friend_code || '',
    name: r.display_name || r.full_name || r.name || 'Talaba',
    group: r.group_name || r.group || 'KU',
    xp: Number(r.xp) || 0,
    completed: Object.keys(r.completed_topics || {}).length,
    blitz: r.stats?.blitzStats?.bestScore || r.blitz_stats?.bestScore || 0,
    currentTopicId: r.progress?.currentTopicId || r.current_topic_id || null,
  });

  const leaderboard = useMemo(() => {
    if (leaderboardTab === 'friends') {
      const map = new Map();
      map.set(youRow.id, youRow);
      remoteFriends.map(normalizeDbRow).forEach((r) => map.set(r.id, r));
      (progress.localFriends || []).forEach((f) => {
        if (!map.has(f.id || f.friendCode)) {
          map.set(f.id || f.friendCode, { ...f, id: f.id || f.friendCode });
        }
      });
      return Array.from(map.values()).sort((a, b) => b.xp - a.xp);
    }

    if (remoteAll.length > 0) {
      const map = new Map();
      remoteAll.map(normalizeDbRow).forEach((r) => map.set(r.id, r));
      if (!map.has(youRow.id)) map.set(youRow.id, youRow);
      return Array.from(map.values()).sort((a, b) => b.xp - a.xp);
    }

    return [youRow];
  }, [leaderboardTab, remoteAll, remoteFriends, progress.localFriends, youRow]);

  const unlockedSet = new Set(progress.achievements || []);
  const unlockedCatalogCount = BADGES_CATALOG.filter((b) => unlockedSet.has(b.id)).length;

  const completedCount = Object.keys(progress.completedTopics || {}).length;
  const quizResults = progress.quizResults || {};
  const topic2Pct = Number(quizResults?.[2]?.percentage) || 0;
  const bestQuizPct = Object.values(quizResults).reduce(
    (mx, q) => Math.max(mx, Number(q?.percentage) || 0),
    0,
  );
  const blitzBest = progress.blitzStats?.bestScore || 0;
  const blitzCorrect = progress.blitzStats?.bestCorrect || 0;
  const streakDays = progress.streakDays || 0;
  const nextTopic =
    TOPICS.find((tp) => !progress.completedTopics?.[tp.id]) || TOPICS[0];

  const getBadgeProgressAndAction = (badgeId) => {
    switch (badgeId) {
      case 'first-topic':
        return {
          pct: Math.min(100, Math.round((Math.min(completedCount, 1) / 1) * 100)),
          statusText: `${Math.min(completedCount, 1)} / 1 mavzu`,
          actionLabel: 'Mavzu testiga o‘tish',
          onAction: () => onSelectTopic?.(nextTopic.id),
        };
      case 'laplace-master':
        return {
          pct: Math.min(100, Math.round((topic2Pct / 80) * 100)),
          statusText: `2-mavzu: ${topic2Pct}% / 80%`,
          actionLabel: '2-mavzuga o‘tish',
          onAction: () => onSelectTopic?.(2),
        };
      case 'five-topics':
        return {
          pct: Math.min(100, Math.round((Math.min(completedCount, 5) / 5) * 100)),
          statusText: `${Math.min(completedCount, 5)} / 5 mavzu`,
          actionLabel: `${getTopicNumber(nextTopic)}-mavzuni yechish`,
          onAction: () => onSelectTopic?.(nextTopic.id),
        };
      case 'zero-mistakes':
        return {
          pct: unlockedSet.has('zero-mistakes') ? 100 : bestQuizPct,
          statusText: unlockedSet.has('zero-mistakes')
            ? '100% bajarildi'
            : `Eng yuqori: ${bestQuizPct}%`,
          actionLabel: 'Test topshirish',
          onAction: () => onSelectTopic?.(nextTopic.id),
        };
      case 'blitz-champion':
        return {
          pct: unlockedSet.has('blitz-champion')
            ? 100
            : Math.min(
                99,
                Math.max(Math.round((blitzBest / 80) * 100), Math.round((blitzCorrect / 5) * 100)),
              ),
          statusText: `Rekord: ${blitzBest} ball · ${blitzCorrect} to‘g‘ri`,
          actionLabel: 'Blitz boshlash',
          onAction: () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            if (phase !== 'playing') handleStartBlitz();
          },
        };
      case 'researcher':
        return {
          pct: unlockedSet.has('researcher') ? 100 : 0,
          statusText: unlockedSet.has('researcher') ? 'Eksport qilingan' : '0 / 1 eksport',
          actionLabel: 'Ilmiy labga o‘tish',
          onAction: () => onNavigateView?.('lab'),
        };
      case 'streak-3':
        return {
          pct: Math.min(100, Math.round((Math.min(streakDays, 3) / 3) * 100)),
          statusText: `${Math.min(streakDays, 3)} / 3 kun`,
          actionLabel: 'Bilim xaritasiga',
          onAction: () => onNavigateView?.('knowledge-map'),
        };
      case 'all-topics':
      default:
        return {
          pct: Math.min(100, Math.round((completedCount / TOPICS.length) * 100)),
          statusText: `${completedCount} / ${TOPICS.length} mavzu`,
          actionLabel: `${getTopicNumber(nextTopic)}-mavzuga o‘tish`,
          onAction: () => onSelectTopic?.(nextTopic.id),
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Yuqori sarlavha */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-900 dark:bg-amber-950/70 dark:text-amber-200">
              <Trophy className="h-3.5 w-3.5" />
              <span>Matematik Musobaqalar &amp; Reyting</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              60 soniyalik Blitz-bellashuv va Yutuqlar
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Tezkor masalalarni yechib XP to&apos;plang, seriya (combo) bonusini oling va guruh reytingida 1-o&apos;ringa chiqing.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-center dark:border-indigo-900 dark:bg-indigo-950/50">
              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Jami XP</p>
              <p className="text-xl font-extrabold text-indigo-950 dark:text-white">{progress.xp || 0}</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-center dark:border-amber-900 dark:bg-amber-950/50">
              <p className="text-xs font-bold text-amber-800 dark:text-amber-300">Blitz Rekord</p>
              <p className="text-xl font-extrabold text-amber-950 dark:text-white">
                {progress.blitzStats?.bestScore || 0}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Blitz-bellashuv va 2. Reyting jadvali */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Blitz Arena */}
        <section
          className={`rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-slate-50 p-5 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900 sm:p-6 ${
            smartboardMode ? 'lg:col-span-12' : 'lg:col-span-7'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-4 dark:border-slate-800">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Zap className="h-5 w-5 text-amber-500" />
              <span>Blitz-bellashuv (60 soniya · Sensor doska tayyor)</span>
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'Barchasi' },
                { id: 'algebra', label: 'Chiziqli algebra' },
                { id: 'ode', label: 'Diff. tenglamalar' },
              ].map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  disabled={phase === 'playing'}
                  onClick={() => setScope(sc.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-bold disabled:opacity-60 ${
                    scope === sc.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSmartboardMode((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                title="Sensor doska kengligini almashtirish"
              >
                {smartboardMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                <span>{smartboardMode ? 'Ixcham' : 'Katta doska'}</span>
              </button>
            </div>
          </div>

          {phase === 'idle' && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
                <Timer className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                Tezkor hisoblashga tayyormisiz?
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Har bir to&apos;g‘ri javob uchun +15 ball va ketma-ket to‘g‘ri javoblar (combo) uchun qo‘shimcha +5 bonus ball beriladi.
              </p>
              <button
                type="button"
                onClick={handleStartBlitz}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700"
              >
                <Play className="h-4 w-4" />
                <span>Bellashuvni boshlash</span>
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div className="mt-5 space-y-4">
              {/* Taymer & Combo paneli */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-extrabold tabular-nums ${
                    timeLeft <= 10
                      ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200'
                      : 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white'
                  }`}
                >
                  <Timer className="h-4 w-4" />
                  <span>{timeLeft}s</span>
                </div>

                <div className="flex items-center gap-2 text-xs font-extrabold">
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                    To&apos;g&apos;ri: {stats.correct}
                  </span>
                  <span className="rounded-lg bg-rose-100 px-2.5 py-1 text-rose-800 dark:bg-rose-950 dark:text-rose-200">
                    Xato: {stats.wrong}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    <Flame className="h-3.5 w-3.5" />
                    <span>Combo x{stats.combo}</span>
                  </span>
                  <span className="rounded-lg bg-indigo-600 px-3 py-1 text-white">
                    {stats.score} ball
                  </span>
                </div>
              </div>

              {flashMsg && (
                <div
                  className={`rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                    flashMsg.ok
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                      : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
                  }`}
                >
                  {flashMsg.text}
                </div>
              )}

              <div className={`grid gap-5 ${smartboardMode ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
                {/* Chap: Masala va kiritilgan javob */}
                <div className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950/80 ${smartboardMode ? 'lg:col-span-7' : ''}`}>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {getTopicNumber(problem.topicId)}-mavzu · {problem.conceptTag}
                    </p>
                    <div className="mt-3 text-lg font-bold leading-relaxed text-slate-900 dark:text-white xl:text-xl">
                      <RichMath text={problem.question} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmitBlitz} className="mt-6 flex flex-wrap gap-3">
                    <input
                      ref={inputRef}
                      type="text"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder={problem.answerPlaceholder || 'Javobni kiriting'}
                      className="min-w-[180px] flex-1 rounded-xl border-2 border-slate-300 bg-slate-50 px-4 py-3 text-xl font-extrabold tracking-wide text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-600 px-6 py-3 text-base font-extrabold text-white shadow-sm hover:bg-emerald-700 active:scale-95"
                    >
                      Javob ✓
                    </button>
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <SkipForward className="h-4 w-4" />
                      <span>O&apos;tkazish</span>
                    </button>
                  </form>
                </div>

                {/* O'ng: Sensor doska uchun yirik raqamli klaviatura */}
                <div className={`rounded-2xl border border-indigo-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/80 ${smartboardMode ? 'lg:col-span-5' : ''}`}>
                  <p className="mb-2.5 text-center text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    Sensor ekran klaviaturasi
                  </p>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      '7', '8', '9', 'BACK',
                      '4', '5', '6', 'CLEAR',
                      '1', '2', '3', '-',
                      '0', '.', '/', 'SUBMIT',
                    ].map((k) => {
                      const isSubmit = k === 'SUBMIT';
                      const isBack = k === 'BACK';
                      const isClear = k === 'CLEAR';
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => handlePadPress(k)}
                          className={`flex h-14 items-center justify-center rounded-xl text-xl font-extrabold transition active:scale-95 select-none ${
                            isSubmit
                              ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                              : isClear
                                ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
                                : isBack
                                  ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                                  : 'border border-slate-200 bg-slate-50 text-slate-900 hover:bg-indigo-50 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                          }`}
                        >
                          {isBack ? <Delete className="h-5 w-5" /> : isClear ? 'C' : isSubmit ? '✓' : k}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {phase === 'finished' && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-white p-6 text-center dark:border-emerald-900/60 dark:bg-slate-950">
              <Award className="mx-auto h-10 w-10 text-amber-500" />
              <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                Bellashuv yakunlandi!
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                To&apos;plangan ball: <strong className="text-indigo-600 dark:text-indigo-400">{stats.score} XP</strong> · To&apos;g&apos;ri: <strong>{stats.correct}</strong> · Xato: <strong>{stats.wrong}</strong> · Maks. seriya: <strong>{stats.maxCombo}x</strong>
              </p>
              <button
                type="button"
                onClick={handleStartBlitz}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Yana o&apos;ynash</span>
              </button>
            </div>
          )}
        </section>

        {/* Guruh Reytingi (Leaderboard: Hamma & Do'stlar + Do'st kodi + Oldinda/Orqada) */}
        <section
          className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 ${
            smartboardMode ? 'lg:col-span-12' : 'lg:col-span-5'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <Medal className="h-5 w-5 text-indigo-600" />
              <span>{t('leaderboard.title', 'Reyting jadvali')}</span>
            </h2>

            {/* Hamma / Do'stlar tablari */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setLeaderboardTab('all')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  leaderboardTab === 'all'
                    ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>{t('leaderboard.tabAll', 'Hamma')}</span>
              </button>
              <button
                type="button"
                onClick={() => setLeaderboardTab('friends')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  leaderboardTab === 'friends'
                    ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>{t('leaderboard.tabFriends', "Do'stlar")}</span>
              </button>
            </div>
          </div>

          {/* Do'st kodi + Ism kiritish + Do'st qo'shish */}
          <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 dark:border-indigo-900/60 dark:bg-indigo-950/30">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  {t('leaderboard.yourCode', "Sizning do'st kodingiz")}:
                </p>
                <p className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                  {myFriendCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyFriendCode}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-200"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedCode ? t('leaderboard.copied', 'Nusxalandi') : t('leaderboard.copyCode', 'Nusxalash')}</span>
              </button>
            </div>

            <form onSubmit={handleSaveName} className="flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t('auth.namePlaceholder', 'Ismingizni kiriting...')}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>{nameSaved ? t('auth.nameSaved', 'Saqlandi') : t('auth.saveName', 'Saqlash')}</span>
              </button>
            </form>

            <form onSubmit={handleAddFriend} className="flex gap-2">
              <input
                type="text"
                value={friendCodeInput}
                onChange={(e) => setFriendCodeInput(e.target.value)}
                placeholder={t('leaderboard.addFriendPlaceholder', "Do'st kodini kiriting (KU-...)")}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-bold uppercase text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>{t('leaderboard.addFriendBtn', "Qo'shish")}</span>
              </button>
            </form>
          </div>

          {friendFeedback && (
            <p
              className={`mt-2 text-xs font-extrabold ${
                friendFeedback.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {friendFeedback.text}
            </p>
          )}

          <div className="mt-4 space-y-2">
            {leaderboardTab === 'friends' && leaderboard.length <= 1 && (
              <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
                {t('leaderboard.emptyFriends', "Hali do'stlar qo'shilmagan. Yuqoridan do'stingizning kodini kiriting!")}
              </p>
            )}

            {leaderboard.map((row, idx) => {
              const diffXp = row.xp - youRow.xp;
              const topicMeta = row.currentTopicId ? TOPICS.find((tp) => tp.id === row.currentTopicId) : null;

              return (
                <div
                  key={row.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                    row.isYou
                      ? 'border-indigo-400 bg-indigo-50/90 dark:border-indigo-500 dark:bg-indigo-950/50'
                      : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-extrabold ${
                        idx === 0
                          ? 'bg-amber-400 text-amber-950'
                          : idx === 1
                            ? 'bg-slate-300 text-slate-900'
                            : idx === 2
                              ? 'bg-orange-300 text-orange-950'
                              : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-extrabold text-slate-900 dark:text-white">
                        {row.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {row.group} · {row.completed}/{TOPICS.length} mavzu · Blitz: {row.blitz}
                        {topicMeta ? ` · ${t('leaderboard.currentTopicPrefix', 'Hozir:')} ${getTopicNumber(topicMeta)}-mavzu` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Oldinda / Orqada ko'rsatkichi */}
                    {row.isYou ? (
                      <span className="rounded-lg bg-indigo-100 px-2 py-1 text-[11px] font-extrabold text-indigo-800 dark:bg-indigo-900/70 dark:text-indigo-200">
                        {t('leaderboard.yourRankLabel', "Sizning o'rningiz")}
                      </span>
                    ) : diffXp > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2 py-1 text-[11px] font-extrabold text-rose-800 dark:bg-rose-950/70 dark:text-rose-200">
                        <ArrowUpRight className="h-3 w-3" />
                        <span>+{diffXp} XP {t('leaderboard.aheadLabel', 'oldinda')}</span>
                      </span>
                    ) : diffXp < 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 text-[11px] font-extrabold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200">
                        <ArrowDownRight className="h-3 w-3" />
                        <span>{Math.abs(diffXp)} XP {t('leaderboard.behindLabel', 'orqada')}</span>
                      </span>
                    ) : null}

                    <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-extrabold text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300">
                      {row.xp} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Yutuqlar (Badges) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <Award className="h-5 w-5 text-emerald-600" />
            <span>Yutuqlar kolleksiyasi ({unlockedCatalogCount} / {BADGES_CATALOG.length})</span>
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {BADGES_CATALOG.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            const meta = getBadgeProgressAndAction(badge.id);
            return (
              <div
                key={badge.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                  unlocked
                    ? 'border-emerald-300 bg-emerald-50/50 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/30'
                    : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/30 dark:hover:border-indigo-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${
                        unlocked ? `bg-gradient-to-br ${badge.color}` : 'bg-slate-400 dark:bg-slate-700'
                      }`}
                    >
                      {unlocked ? <CheckCircle2 className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        unlocked
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {unlocked ? 'Ochilgan' : 'Yopiq'}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-extrabold text-slate-900 dark:text-white">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {badge.desc}
                  </p>
                </div>

                <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <span>{meta.statusText}</span>
                    <span>{meta.pct}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        unlocked ? 'bg-emerald-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${meta.pct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={meta.onAction}
                    className={`inline-flex w-full items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
                      unlocked
                        ? 'border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    <span>{unlocked ? 'Qayta ko‘rish' : meta.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
