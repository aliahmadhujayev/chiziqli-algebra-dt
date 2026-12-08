import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchUserProfile,
  generateFriendCode,
  isSupabaseConfigured,
  supabase,
  upsertUserProfile,
} from '../utils/supabase';
import {
  getProgress,
  mergeRemoteProgress,
  setStudentName,
  setSyncUserId,
} from '../utils/progressStore';

const AuthContext = createContext({
  user: null,
  profile: null,
  authLoading: false,
  isSupabaseConfigured: false,
  isTeacher: false,
  authModalOpen: false,
  setAuthModalOpen: () => {},
  needsNamePrompt: false,
  setNeedsNamePrompt: () => {},
  signInWithGoogle: async () => ({ ok: false }),
  signInWithEmail: async () => ({ ok: false }),
  signOut: async () => {},
  saveDisplayName: async () => ({ ok: false }),
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [needsNamePrompt, setNeedsNamePrompt] = useState(false);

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
      const { data: remoteProfile } = await fetchUserProfile(sessionUser.id);
      if (remoteProfile) {
        setProfile(remoteProfile);
        mergeRemoteProgress(remoteProfile);
        if (!remoteProfile.display_name || !remoteProfile.display_name.trim()) {
          setNeedsNamePrompt(true);
          setAuthModalOpen(true);
        } else {
          setStudentName(remoteProfile.display_name, { skipSync: true });
          setNeedsNamePrompt(false);
        }
      } else {
        const local = getProgress();
        const metaName =
          sessionUser.user_metadata?.full_name ||
          sessionUser.user_metadata?.name ||
          '';
        const initialName =
          metaName ||
          (local.studentName && local.studentName !== 'Siz (Talaba)' ? local.studentName : '');
        const newProfile = {
          id: sessionUser.id,
          email: sessionUser.email || '',
          display_name: initialName,
          role: 'student',
          friend_code: local.friendCode || generateFriendCode(sessionUser.id),
          xp: local.xp || 0,
          current_topic_id: local.currentTopicId || null,
          completed_topics: local.completedTopics || {},
          quiz_results: local.quizResults || {},
          mistakes: local.mistakes || [],
          achievements: local.achievements || [],
          blitz_stats: local.blitzStats || {},
          visited_topics: local.visitedTopics || {},
          streak_days: local.streakDays || 0,
          last_active_date: local.lastActiveDate || null,
        };
        const { data: created } = await upsertUserProfile(newProfile);
        setProfile(created || newProfile);
        mergeRemoteProgress(created || newProfile);
        if (!initialName) {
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
  };

  const saveDisplayName = async (rawName, groupName = '') => {
    const cleaned = String(rawName || '').trim().slice(0, 48);
    if (!cleaned) return { ok: false, error: 'EMPTY_NAME' };

    setStudentName(cleaned);
    if (supabase && user?.id) {
      const payload = {
        id: user.id,
        display_name: cleaned,
      };
      if (groupName.trim()) {
        payload.group_name = groupName.trim().slice(0, 24);
      }
      const { data, error } = await upsertUserProfile(payload);
      if (error) return { ok: false, error: error.message };
      if (data) setProfile(data);
    } else {
      setProfile((prev) => ({ ...(prev || {}), display_name: cleaned }));
    }

    setNeedsNamePrompt(false);
    return { ok: true };
  };

  const isTeacher = profile?.role === 'teacher';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authLoading,
        isSupabaseConfigured,
        isTeacher,
        authModalOpen,
        setAuthModalOpen,
        needsNamePrompt,
        setNeedsNamePrompt,
        signInWithGoogle,
        signInWithEmail,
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
