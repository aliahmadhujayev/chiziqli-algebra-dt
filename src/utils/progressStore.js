import { useEffect, useState } from 'react';

const STORAGE_KEY = 'chiziqli-algebra-progress-v1';

const DEFAULT_STATE = {
  completedTopics: {}, // { [topicId]: { completedAt, bestScore, total } }
  quizResults: {}, // { [topicId]: { score, total, percentage, timestamp } }
  mistakes: [], // [{ id, topicId, topicTitle, conceptTag, formula, question, selectedOption, correctOption, timestamp }]
  xp: 0,
  achievements: [],
  studentName: 'Siz (Talaba)',
  blitzStats: { bestScore: 0, gamesPlayed: 0, bestCombo: 0, lastPlayedAt: null },
  role: 'student', // 'student' | 'teacher'
  visitedTopics: {}, // { [topicId]: lastVisitedIso }
  topicVideos: {}, // { [topicId]: youtubeUrlOrId }
  lastActiveDate: null,
  streakDays: 0,
};

const listeners = new Set();

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedTopics: parsed.completedTopics || {},
      quizResults: parsed.quizResults || {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      studentName: parsed.studentName || 'Siz (Talaba)',
      blitzStats: parsed.blitzStats || { bestScore: 0, gamesPlayed: 0, bestCombo: 0, lastPlayedAt: null },
      visitedTopics: parsed.visitedTopics || {},
      topicVideos: parsed.topicVideos || {},
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

let currentState = loadProgress();

function persistAndNotify(nextState) {
  currentState = nextState;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
  } catch {
    // ignore storage errors
  }
  listeners.forEach((fn) => fn(currentState));
}

function updateStreakAndAchievements(state) {
  const today = new Date().toISOString().slice(0, 10);
  let streakDays = state.streakDays || 0;
  if (state.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    streakDays = state.lastActiveDate === yesterday ? streakDays + 1 : 1;
  }

  const completedCount = Object.keys(state.completedTopics).length;
  const ach = new Set(state.achievements || []);
  if (completedCount >= 1) ach.add('first-topic');
  if (completedCount >= 5) ach.add('five-topics');
  if (completedCount >= 16) ach.add('all-topics');
  if (state.xp >= 100) ach.add('xp-100');
  if (state.xp >= 500) ach.add('xp-500');
  if (streakDays >= 3) ach.add('streak-3');

  return {
    ...state,
    lastActiveDate: today,
    streakDays,
    achievements: Array.from(ach),
  };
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

export function setUserRole(role) {
  const nextRole = role === 'teacher' ? 'teacher' : 'student';
  persistAndNotify({ ...currentState, role: nextRole });
}

export function setStudentName(name) {
  const cleaned = typeof name === 'string' && name.trim() ? name.trim().slice(0, 40) : 'Siz (Talaba)';
  persistAndNotify({ ...currentState, studentName: cleaned });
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

export function recordBlitzResult({ score = 0, correct = 0, maxCombo = 0 }) {
  const prev = currentState.blitzStats || { bestScore: 0, gamesPlayed: 0, bestCombo: 0 };
  const earnedXp = Math.max(10, score);
  const ach = new Set(currentState.achievements || []);
  if (score >= 80 || correct >= 5) ach.add('blitz-champion');

  const next = updateStreakAndAchievements({
    ...currentState,
    xp: (currentState.xp || 0) + earnedXp,
    achievements: Array.from(ach),
    blitzStats: {
      bestScore: Math.max(prev.bestScore || 0, score),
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

export function clearProgress() {
  persistAndNotify({ ...DEFAULT_STATE, role: currentState.role });
}
