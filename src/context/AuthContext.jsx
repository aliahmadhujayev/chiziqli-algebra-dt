import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchUserProfile,
  generateFriendCode,
  isSupabaseConfigured,
  supabase,
  upsertUserProfile,
} from '../utils/supabase';
import { safeGetJson, safeSetJson } from '../utils/safeStorage';
import {
  getProgress,
  mergeRemoteProgress,
  setStudentName,
  setSyncUserId,
} from '../utils/progressStore';

const TEACHER_SESSION_KEY = 'ku-teacher-session-v1';

const AuthContext = createContext({
  user: null,
  profile: null,
  authLoading: false,
  isSupabaseConfigured: false,
  isTeacher: false,
  isTeacherByCode: false,
  teacherToken: null,
  authModalOpen: false,
  setAuthModalOpen: () => {},
  needsNamePrompt: false,
  setNeedsNamePrompt: () => {},
  signInWithGoogle: async () => ({ ok: false }),
  signInWithEmail: async () => ({ ok: false }),
  signInAsTeacherWithCode: async () => ({ ok: false }),
  signOutTeacher: () => {},
  signOut: async () => {},
  saveDisplayName: async () => ({ ok: false }),
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [needsNamePrompt, setNeedsNamePrompt] = useState(false);
  const [teacherSession, setTeacherSession] = useState(() => {
    const saved = safeGetJson(TEACHER_SESSION_KEY, null);
    if (saved?.token && Number(saved?.expiresAt) > Date.now()) {
      return saved;
    }
    return null;
  });

  const hydrateUserSession = useCallback(async (sessionUser) => {
    if (!sessionUser) {
      setUser(null);
      setProfile(null);
      setSyncUserId(null);
      setNeedsNamePrompt(false);
      setAuthLoading(false);
      return;
    }

    setUser(sessionUser);
    setSyncUserId(sessionUser.id);

    try {
      const { data: remoteProfile, error: fetchErr } = await fetchUserProfile(sessionUser.id);
      if (fetchErr) {
        // Baza o'qishda xato bo'lsa, mavjud qatorni Google metadata bilan ustidan yozmaymiz
        return;
      }

      if (remoteProfile) {
        const existingName = (
          remoteProfile.display_name ||
          remoteProfile.full_name ||
          remoteProfile.name ||
          ''
        ).trim();

        if (!existingName) {
          // Faqat DB qatoridagi ism bo'sh bo'lgandagina Google/lokal ismdan bir marta to'ldiramiz
          const local = getProgress();
          const localName =
            local.studentName && local.studentName !== 'Siz (Talaba)' ? local.studentName.trim() : '';
          const metaName = (
            sessionUser.user_metadata?.full_name ||
            sessionUser.user_metadata?.name ||
            ''
          ).trim();
          const fallbackName = localName || metaName;

          if (fallbackName) {
            const { data: filled } = await upsertUserProfile({
              id: sessionUser.id,
              display_name: fallbackName,
              full_name: fallbackName,
              name: fallbackName,
            });
            const effective = filled || {
              ...remoteProfile,
              display_name: fallbackName,
              full_name: fallbackName,
              name: fallbackName,
            };
            setProfile(effective);
            mergeRemoteProgress(effective);
            setStudentName(fallbackName, { skipSync: true });
            setNeedsNamePrompt(false);
          } else {
            setProfile(remoteProfile);
            mergeRemoteProgress(remoteProfile);
            setNeedsNamePrompt(true);
            setAuthModalOpen(true);
          }
        } else {
          // Foydalanuvchi ismi bazada allaqachon bor — Google metadata bilan ASLO ustidan yozmaymiz
          setProfile(remoteProfile);
          mergeRemoteProgress(remoteProfile);
          setStudentName(existingName, { skipSync: true });
          setNeedsNamePrompt(false);
        }
      } else {
        // Yangi foydalanuvchi: birinchi marta profil yaratish
        const local = getProgress();
        const localName =
          local.studentName && local.studentName !== 'Siz (Talaba)' ? local.studentName.trim() : '';
        const metaName = (
          sessionUser.user_metadata?.full_name ||
          sessionUser.user_metadata?.name ||
          ''
        ).trim();
        const initialName = localName || metaName;
        const friendCode = local.friendCode || generateFriendCode(sessionUser.id);
        const newProfile = {
          id: sessionUser.id,
          email: sessionUser.email || '',
          display_name: initialName,
          full_name: initialName,
          name: initialName,
          avatar_url:
            sessionUser.user_metadata?.avatar_url ||
            sessionUser.user_metadata?.picture ||
            '',
          role: 'student',
          xp: Number(local.xp) || 0,
          streak: Number(local.streakDays) || 0,
          completed_topics: local.completedTopics || {},
          achievements: Array.isArray(local.achievements) ? local.achievements : [],
          progress: {
            quizResults: local.quizResults || {},
            mistakes: (local.mistakes || []).slice(0, 40),
            visitedTopics: local.visitedTopics || {},
            currentTopicId: local.currentTopicId || null,
            lastActiveDate: local.lastActiveDate || null,
          },
          stats: {
            blitzStats: local.blitzStats || {},
            friendCode,
          },
        };
        const { data: created } = await upsertUserProfile(newProfile, { ignoreDuplicates: true });
        const { data: latest } = created ? { data: created } : await fetchUserProfile(sessionUser.id);
        const effective = latest || created || newProfile;
        setProfile(effective);
        mergeRemoteProgress(effective);
        const finalName = (
          effective.display_name ||
          effective.full_name ||
          effective.name ||
          ''
        ).trim();
        if (finalName) {
          setStudentName(finalName, { skipSync: true });
          setNeedsNamePrompt(false);
        } else {
          setNeedsNamePrompt(true);
          setAuthModalOpen(true);
        }
      }
    } catch {
      // Fallback gracefully when network/table unavailable
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        hydrateUserSession(data?.session?.user || null);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        hydrateUserSession(session?.user || null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [hydrateUserSession]);

  const signInWithGoogle = async () => {
    if (!supabase) return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const signInWithEmail = async (email) => {
    if (!supabase) return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
    const cleaned = String(email || '').trim();
    if (!cleaned || !cleaned.includes('@')) {
      return { ok: false, error: 'INVALID_EMAIL' };
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: cleaned,
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  useEffect(() => {
    if (!teacherSession?.token) return undefined;
    let active = true;
    fetch('/api/teacher-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify', token: teacherSession.token }),
    })
      .then((r) => (r.ok ? r.json() : { ok: false }))
      .then((res) => {
        if (active && !res?.ok) {
          setTeacherSession(null);
          safeSetJson(TEACHER_SESSION_KEY, null);
        }
      })
      .catch(() => {
        // Offline bo'lganda mavjud muddati o'tmagan sessiyani saqlab turamiz
      });
    return () => {
      active = false;
    };
  }, [teacherSession?.token]);

  const signInAsTeacherWithCode = async (code) => {
    const cleaned = String(code || '').trim();
    if (!cleaned) return { ok: false, error: 'EMPTY_CODE' };

    try {
      const resp = await fetch('/api/teacher-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', code: cleaned }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok || !data?.token) {
        return {
          ok: false,
          code: data?.code || 'INVALID_CODE',
          error: data?.error || 'INVALID_CODE',
        };
      }
      const nextSession = { token: data.token, expiresAt: data.expiresAt || Date.now() + 12 * 3600 * 1000 };
      setTeacherSession(nextSession);
      safeSetJson(TEACHER_SESSION_KEY, nextSession);
      return { ok: true };
    } catch {
      return { ok: false, code: 'NETWORK_ERROR', error: 'NETWORK_ERROR' };
    }
  };

  const signOutTeacher = () => {
    setTeacherSession(null);
    safeSetJson(TEACHER_SESSION_KEY, null);
  };

  const signOut = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    setUser(null);
    setProfile(null);
    setSyncUserId(null);
    setNeedsNamePrompt(false);
    signOutTeacher();
  };

  const saveDisplayName = async (rawName, groupName = '') => {
    const cleaned = String(rawName || '').trim().slice(0, 48);
    if (!cleaned) return { ok: false, error: 'EMPTY_NAME' };

    setStudentName(cleaned, { skipSync: true });
    if (supabase && user?.id) {
      const payload = {
        id: user.id,
        display_name: cleaned,
        full_name: cleaned,
        name: cleaned,
      };
      if (groupName.trim()) {
        payload.group_name = groupName.trim().slice(0, 24);
      }
      const { data, error } = await upsertUserProfile(payload);
      if (error) return { ok: false, error: error.message };
      setProfile((prev) => ({
        ...(prev || {}),
        ...payload,
        ...(data || {}),
        display_name: data?.display_name || cleaned,
        full_name: data?.full_name || cleaned,
        name: data?.name || cleaned,
      }));
    } else {
      setProfile((prev) => ({
        ...(prev || {}),
        display_name: cleaned,
        full_name: cleaned,
        name: cleaned,
        ...(groupName.trim() ? { group_name: groupName.trim().slice(0, 24) } : {}),
      }));
    }

    setNeedsNamePrompt(false);
    return { ok: true };
  };

  const isTeacherByCode = Boolean(teacherSession?.token);
  const isTeacher = isTeacherByCode || profile?.role === 'teacher';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authLoading,
        isSupabaseConfigured,
        isTeacher,
        isTeacherByCode,
        teacherToken: teacherSession?.token || null,
        authModalOpen,
        setAuthModalOpen,
        needsNamePrompt,
        setNeedsNamePrompt,
        signInWithGoogle,
        signInWithEmail,
        signInAsTeacherWithCode,
        signOutTeacher,
        signOut,
        saveDisplayName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
