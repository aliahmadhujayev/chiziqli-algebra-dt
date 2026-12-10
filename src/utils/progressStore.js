import { useEffect, useState } from 'react';
import { safeGetJson, safeSetJson } from './safeStorage';
import { TOPICS } from '../data/topics';
import { generateFriendCode, supabase, upsertUserProfile } from './supabase';

const STORAGE_KEY = 'chiziqli-algebra-progress-v1';

const DEFAULT_STATE = {
  completedTopics: {}, // { [topicId]: { completedAt, bestScore, total } }
  quizResults: {}, // { [topicId]: { score, total, percentage, timestamp } }
  mistakes: [], // [{ id, topicId, topicTitle, conceptTag, formula, question, selectedOption, correctOption, timestamp }]
  xp: 0,
  achievements: [],
  studentName: 'Siz (Talaba)',
  friendCode: '',
  currentTopicId: null,
  localFriends: [],
  blitzStats: { bestScore: 0, gamesPlayed: 0, bestCombo: 0, lastPlayedAt: null },
  visitedTopics: {}, // { [topicId]: lastVisitedIso }
  topicVideos: {}, // { [topicId]: youtubeUrlOrId }
  independentWork: {
    variant: 1,
    notes: {},
    answers: {},
    exerciseAnswers: {},
    verifiedIds: [],
    verifiedExerciseKeys: [],
    xpClaimedIds: [],
    timestamps: {},
  },
  lastActiveDate: null,
  streakDays: 0,
};

const listeners = new Set();
let activeSyncUserId = null;
let syncTimer = null;

function loadProgress() {
  const parsed = safeGetJson(STORAGE_KEY, null);
  const base = parsed && typeof parsed === 'object' ? parsed : {};
  const friendCode = base.friendCode || generateFriendCode();
  const state = {
    ...DEFAULT_STATE,
    ...base,
    friendCode,
    completedTopics: base.completedTopics || {},
    quizResults: base.quizResults || {},
    mistakes: Array.isArray(base.mistakes) ? base.mistakes : [],
    achievements: Array.isArray(base.achievements) ? base.achievements : [],
    localFriends: Array.isArray(base.localFriends) ? base.localFriends : [],
    studentName: base.studentName || 'Siz (Talaba)',
    blitzStats: base.blitzStats || { bestScore: 0, gamesPlayed: 0, bestCombo: 0, lastPlayedAt: null },
    visitedTopics: base.visitedTopics || {},
    topicVideos: base.topicVideos || {},
    independentWork: {
      variant: Number(base.independentWork?.variant) || 1,
      notes:
        base.independentWork?.notes && typeof base.independentWork.notes === 'object'
          ? base.independentWork.notes
          : {},
      answers:
        base.independentWork?.answers && typeof base.independentWork.answers === 'object'
          ? base.independentWork.answers
          : {},
      exerciseAnswers:
        base.independentWork?.exerciseAnswers && typeof base.independentWork.exerciseAnswers === 'object'
          ? base.independentWork.exerciseAnswers
          : {},
      verifiedIds: Array.isArray(base.independentWork?.verifiedIds)
        ? base.independentWork.verifiedIds
        : [],
      verifiedExerciseKeys: Array.isArray(base.independentWork?.verifiedExerciseKeys)
        ? base.independentWork.verifiedExerciseKeys
        : [],
      xpClaimedIds: Array.isArray(base.independentWork?.xpClaimedIds)
        ? base.independentWork.xpClaimedIds
        : [],
      timestamps:
        base.independentWork?.timestamps && typeof base.independentWork.timestamps === 'object'
          ? base.independentWork.timestamps
          : {},
    },
  };
  if (!base.friendCode) {
    safeSetJson(STORAGE_KEY, state);
  }
  return state;
}

let currentState = loadProgress();

function scheduleDbSync(stateSnapshot) {
  if (!supabase || !activeSyncUserId) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    const hasCustomName =
      stateSnapshot.studentName && stateSnapshot.studentName !== 'Siz (Talaba)';
    const cleanName = hasCustomName ? stateSnapshot.studentName : undefined;
    upsertUserProfile({
      id: activeSyncUserId,
      ...(cleanName ? { display_name: cleanName, full_name: cleanName, name: cleanName } : {}),
      xp: Number(stateSnapshot.xp) || 0,
      streak: Number(stateSnapshot.streakDays) || 0,
      completed_topics: stateSnapshot.completedTopics || {},
      achievements: Array.isArray(stateSnapshot.achievements) ? stateSnapshot.achievements : [],
      progress: {
        quizResults: stateSnapshot.quizResults || {},
        mistakes: (stateSnapshot.mistakes || []).slice(0, 40),
        visitedTopics: stateSnapshot.visitedTopics || {},
        independentWork: stateSnapshot.independentWork || DEFAULT_STATE.independentWork,
        currentTopicId: stateSnapshot.currentTopicId || null,
        lastActiveDate: stateSnapshot.lastActiveDate || null,
      },
      stats: {
        blitzStats: stateSnapshot.blitzStats || {},
        friendCode: stateSnapshot.friendCode || '',
      },
    }).catch(() => {
      // Offline / network errors are safely ignored; local state remains preserved
    });
  }, 500);
}

function persistAndNotify(nextState, { skipSync = false } = {}) {
  currentState = nextState;
  safeSetJson(STORAGE_KEY, currentState);
  listeners.forEach((fn) => fn(currentState));
  if (!skipSync) {
    scheduleDbSync(currentState);
  }
}

function getLocalDateStr(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function updateStreakAndAchievements(state) {
  const today = getLocalDateStr(0);
  let streakDays = state.streakDays || 0;
  if (state.lastActiveDate !== today) {
    const yesterday = getLocalDateStr(-1);
    streakDays = state.lastActiveDate === yesterday ? streakDays + 1 : Math.max(1, streakDays ? 1 : 1);
  }

  const completedCount = Object.keys(state.completedTopics || {}).length;
  const quizResults = state.quizResults || {};
  const quizVals = Object.values(quizResults);
  const blitz = state.blitzStats || {};

  const ach = new Set(state.achievements || []);
  if (completedCount >= 1 || quizVals.length >= 1) ach.add('first-topic');
  if (Number(quizResults?.[2]?.percentage) >= 80) ach.add('laplace-master');
  if (completedCount >= 5) ach.add('five-topics');
  if (quizVals.some((q) => Number(q?.percentage) === 100 || (q?.total > 0 && q?.score === q?.total))) {
    ach.add('zero-mistakes');
  }
  if ((blitz.bestScore || 0) >= 80 || (blitz.bestCorrect || 0) >= 5) ach.add('blitz-champion');
  if (streakDays >= 3) ach.add('streak-3');
  if (completedCount >= TOPICS.length) ach.add('all-topics');
  if ((state.xp || 0) >= 100) ach.add('xp-100');
  if ((state.xp || 0) >= 500) ach.add('xp-500');

  return {
    ...state,
    lastActiveDate: today,
    streakDays,
    achievements: Array.from(ach),
  };
}

export function setSyncUserId(userId) {
  activeSyncUserId = userId || null;
}

export function getProgress() {
  return currentState;
}

export function subscribeProgress(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useProgress() {
  const [progress, setProgress] = useState(() => getProgress());
  useEffect(() => subscribeProgress(setProgress), []);
  return progress;
}

export function mergeRemoteProgress(remote) {
  if (!remote || typeof remote !== 'object') return;
  const local = currentState;

  const remProgress =
    remote.progress && typeof remote.progress === 'object' && !Array.isArray(remote.progress)
      ? remote.progress
      : {};
  const remStats =
    remote.stats && typeof remote.stats === 'object' && !Array.isArray(remote.stats)
      ? remote.stats
      : {};

  const remCompletedObj =
    remote.completed_topics && typeof remote.completed_topics === 'object' && !Array.isArray(remote.completed_topics)
      ? remote.completed_topics
      : {};
  const mergedCompleted = { ...remCompletedObj };
  for (const [tid, locVal] of Object.entries(local.completedTopics || {})) {
    const remVal = mergedCompleted[tid];
    if (!remVal || (locVal.bestScore || 0) > (remVal.bestScore || 0)) {
      mergedCompleted[tid] = locVal;
    }
  }

  const remQuizObj =
    (remProgress.quizResults && typeof remProgress.quizResults === 'object' ? remProgress.quizResults : null) ||
    (remote.quiz_results && typeof remote.quiz_results === 'object' ? remote.quiz_results : {});
  const mergedQuiz = { ...remQuizObj };
  for (const [tid, locVal] of Object.entries(local.quizResults || {})) {
    const remVal = mergedQuiz[tid];
    if (!remVal || (locVal.percentage || 0) >= (remVal.percentage || 0)) {
      mergedQuiz[tid] = locVal;
    }
  }

  const remMistakes = Array.isArray(remProgress.mistakes)
    ? remProgress.mistakes
    : Array.isArray(remote.mistakes)
      ? remote.mistakes
      : [];
  const mistakeMap = new Map();
  for (const m of [...(local.mistakes || []), ...remMistakes]) {
    const key = `${m.topicId}-${m.question}`;
    if (!mistakeMap.has(key)) mistakeMap.set(key, m);
  }

  const remAchievements = Array.isArray(remote.achievements) ? remote.achievements : [];
  const mergedAch = Array.from(
    new Set([...(local.achievements || []), ...remAchievements]),
  );

  const remBlitz = remStats.blitzStats || remote.blitz_stats || {};
  const locBlitz = local.blitzStats || {};

  const remVisited =
    (remProgress.visitedTopics && typeof remProgress.visitedTopics === 'object' ? remProgress.visitedTopics : null) ||
    (remote.visited_topics && typeof remote.visited_topics === 'object' ? remote.visited_topics : {});

  const locIndep = local.independentWork || DEFAULT_STATE.independentWork;
  const remIndep =
    remProgress.independentWork && typeof remProgress.independentWork === 'object'
      ? remProgress.independentWork
      : {};
  const mergedIndep = {
    variant: Number(locIndep.variant) || Number(remIndep.variant) || 1,
    notes: { ...(remIndep.notes || {}), ...(locIndep.notes || {}) },
    answers: { ...(remIndep.answers || {}), ...(locIndep.answers || {}) },
    exerciseAnswers: {
      ...(remIndep.exerciseAnswers || {}),
      ...(locIndep.exerciseAnswers || {}),
    },
    verifiedIds: Array.isArray(remIndep.verifiedIds)
      ? remIndep.verifiedIds
      : Array.isArray(locIndep.verifiedIds)
        ? locIndep.verifiedIds
        : [],
    verifiedExerciseKeys: Array.isArray(remIndep.verifiedExerciseKeys)
      ? remIndep.verifiedExerciseKeys
      : Array.isArray(locIndep.verifiedExerciseKeys)
        ? locIndep.verifiedExerciseKeys
        : [],
    xpClaimedIds: Array.from(
      new Set([
        ...(Array.isArray(locIndep.xpClaimedIds) ? locIndep.xpClaimedIds : []),
        ...(Array.isArray(remIndep.xpClaimedIds) ? remIndep.xpClaimedIds : []),
      ]),
    ),
    timestamps: { ...(locIndep.timestamps || {}), ...(remIndep.timestamps || {}) },
  };

  const remName = remote.display_name || remote.full_name || remote.name || '';
  const remStreak = Number(remote.streak ?? remote.streak_days) || 0;

  const merged = updateStreakAndAchievements({
    ...local,
    studentName: remName && remName.trim() ? remName.trim() : local.studentName,
    friendCode: remStats.friendCode || remote.friend_code || local.friendCode || generateFriendCode(remote.id),
    currentTopicId: local.currentTopicId || remProgress.currentTopicId || remote.current_topic_id || null,
    xp: Math.max(local.xp || 0, Number(remote.xp) || 0),
    completedTopics: mergedCompleted,
    quizResults: mergedQuiz,
    mistakes: Array.from(mistakeMap.values()).slice(0, 60),
    achievements: mergedAch,
    visitedTopics: { ...remVisited, ...(local.visitedTopics || {}) },
    independentWork: mergedIndep,
    streakDays: Math.max(local.streakDays || 0, remStreak),
    blitzStats: {
      bestScore: Math.max(locBlitz.bestScore || 0, remBlitz.bestScore || 0),
      gamesPlayed: Math.max(locBlitz.gamesPlayed || 0, remBlitz.gamesPlayed || 0),
      bestCombo: Math.max(locBlitz.bestCombo || 0, remBlitz.bestCombo || 0),
      lastPlayedAt: locBlitz.lastPlayedAt || remBlitz.lastPlayedAt || null,
    },
  });

  persistAndNotify(merged, { skipSync: true });
}

export function setStudentName(name, opts = {}) {
  const cleaned = typeof name === 'string' && name.trim() ? name.trim().slice(0, 48) : 'Siz (Talaba)';
  persistAndNotify({ ...currentState, studentName: cleaned }, opts);
}

export function addLocalFriend(friendEntry) {
  if (!friendEntry?.friendCode) return;
  const code = String(friendEntry.friendCode).toUpperCase();
  const filtered = (currentState.localFriends || []).filter((f) => f.friendCode !== code);
  persistAndNotify(
    {
      ...currentState,
      localFriends: [{ ...friendEntry, friendCode: code }, ...filtered].slice(0, 40),
    },
    { skipSync: true },
  );
}

export function unlockAchievement(badgeId) {
  if (!badgeId) return;
  const ach = new Set(currentState.achievements || []);
  if (ach.has(badgeId)) return;
  ach.add(badgeId);
  persistAndNotify({
    ...currentState,
    achievements: Array.from(ach),
  });
}

export function recordDailyVisit() {
  const today = getLocalDateStr(0);
  const next = updateStreakAndAchievements(currentState);
  const changed =
    currentState.lastActiveDate !== today ||
    next.streakDays !== currentState.streakDays ||
    next.achievements.length !== (currentState.achievements || []).length;
  if (changed) {
    persistAndNotify(next);
  }
}

export function recordBlitzResult({ score = 0, correct = 0, maxCombo = 0 }) {
  const prev = currentState.blitzStats || { bestScore: 0, bestCorrect: 0, gamesPlayed: 0, bestCombo: 0 };
  const earnedXp = Math.max(10, score);
  const ach = new Set(currentState.achievements || []);
  if (score >= 80 || correct >= 5) ach.add('blitz-champion');

  const next = updateStreakAndAchievements({
    ...currentState,
    xp: (currentState.xp || 0) + earnedXp,
    achievements: Array.from(ach),
    blitzStats: {
      bestScore: Math.max(prev.bestScore || 0, score),
      bestCorrect: Math.max(prev.bestCorrect || 0, correct),
      gamesPlayed: (prev.gamesPlayed || 0) + 1,
      bestCombo: Math.max(prev.bestCombo || 0, maxCombo),
      lastPlayedAt: new Date().toISOString(),
    },
  });
  persistAndNotify(next);
}

export function setTopicVideoUrl(topicId, url) {
  if (!topicId) return;
  const cleaned = typeof url === 'string' ? url.trim() : '';
  const nextVideos = { ...(currentState.topicVideos || {}) };
  if (cleaned) {
    nextVideos[topicId] = cleaned;
  } else {
    delete nextVideos[topicId];
  }
  persistAndNotify({
    ...currentState,
    topicVideos: nextVideos,
  });
}

export function markTopicVisited(topicId) {
  if (!topicId) return;
  const next = updateStreakAndAchievements({
    ...currentState,
    currentTopicId: Number(topicId),
    visitedTopics: {
      ...currentState.visitedTopics,
      [topicId]: new Date().toISOString(),
    },
  });
  persistAndNotify(next);
}

export function awardXp(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const next = updateStreakAndAchievements({
    ...currentState,
    xp: (currentState.xp || 0) + amount,
  });
  persistAndNotify(next);
}

export function recordQuizCompletion({
  topicId,
  topicTitle = '',
  score,
  total,
  mistakesList = [],
}) {
  if (!topicId || !total) return;
  const pct = Math.round((score / total) * 100);
  const prevBest = currentState.completedTopics[topicId]?.bestScore ?? 0;
  const isFirstCompletion = !currentState.completedTopics[topicId];
  const earnedXp = score * 15 + (isFirstCompletion ? 40 : 0);

  const existingMistakes = currentState.mistakes.filter((m) => m.topicId !== topicId);
  const formattedNewMistakes = mistakesList.map((m, idx) => ({
    id: `${topicId}-${idx}-${Date.now()}`,
    topicId,
    topicTitle,
    conceptTag: m.conceptTag || '',
    formula: m.formula || '',
    question: m.question,
    selectedOption: m.selectedOption,
    correctOption: m.correctOption,
    timestamp: new Date().toISOString(),
  }));

  const ach = new Set(currentState.achievements || []);
  if (score === total && total > 0) ach.add('zero-mistakes');
  if (Number(topicId) === 2 && pct >= 80) ach.add('laplace-master');

  const next = updateStreakAndAchievements({
    ...currentState,
    xp: (currentState.xp || 0) + earnedXp,
    achievements: Array.from(ach),
    quizResults: {
      ...currentState.quizResults,
      [topicId]: {
        score,
        total,
        percentage: pct,
        timestamp: new Date().toISOString(),
      },
    },
    completedTopics: {
      ...currentState.completedTopics,
      [topicId]: {
        completedAt:
          currentState.completedTopics[topicId]?.completedAt || new Date().toISOString(),
        bestScore: Math.max(prevBest, score),
        total,
      },
    },
    mistakes: [...formattedNewMistakes, ...existingMistakes].slice(0, 60),
  });

  persistAndNotify(next);
}

export function updateIndependentWork(nextIndep) {
  const prev = currentState.independentWork || DEFAULT_STATE.independentWork;
  const merged = {
    ...prev,
    ...nextIndep,
  };
  persistAndNotify({
    ...currentState,
    independentWork: merged,
  });
}

export function clearProgress() {
  persistAndNotify({ ...DEFAULT_STATE, friendCode: currentState.friendCode || generateFriendCode() });
}
