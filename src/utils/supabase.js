import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_SUPABASE') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE'),
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function generateFriendCode(seed = '') {
  const clean = String(seed).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (clean.length >= 6) {
    return `KU-${clean.slice(0, 6)}`;
  }
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KU-${suffix}`;
}

const ALLOWED_PROFILE_COLUMNS = new Set([
  'id',
  'display_name',
  'full_name',
  'email',
  'avatar_url',
  'role',
  'xp',
  'created_at',
  'updated_at',
  'group_name',
  'name',
  'username',
  'group',
  'faculty',
  'course',
  'student_id',
  'phone',
  'streak',
  'completed_topics',
  'progress',
  'stats',
  'achievements',
]);

const PROFILE_LEADERBOARD_SELECT =
  'id, display_name, full_name, name, group_name, group, xp, completed_topics, stats, progress';

const PROFILE_TEACHER_SELECT =
  'id, display_name, full_name, name, email, group_name, group, role, xp, streak, completed_topics, progress, stats, achievements, updated_at';

function toPlainObject(val) {
  return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

function sanitizeProfilePayload(payload) {
  const clean = {};
  for (const [key, val] of Object.entries(payload || {})) {
    if (!ALLOWED_PROFILE_COLUMNS.has(key) || val === undefined) continue;
    if (key === 'xp' || key === 'streak') {
      clean[key] = Number.isFinite(Number(val)) ? Math.max(0, Math.round(Number(val))) : 0;
    } else if (key === 'completed_topics' || key === 'progress' || key === 'stats') {
      clean[key] = toPlainObject(val);
    } else if (key === 'achievements') {
      clean[key] = Array.isArray(val) ? val.map(String) : [];
    } else {
      clean[key] = val;
    }
  }
  return clean;
}

export async function fetchUserProfile(userId) {
  if (!supabase || !userId) return { data: null, error: null };
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_TEACHER_SELECT)
    .eq('id', userId)
    .maybeSingle();
  return { data, error };
}

export async function upsertUserProfile(profilePayload, { ignoreDuplicates = false } = {}) {
  if (!supabase || !profilePayload?.id) return { data: null, error: null };
  const sanitized = sanitizeProfilePayload({
    ...profilePayload,
    updated_at: new Date().toISOString(),
  });
  const { data, error } = await supabase
    .from('profiles')
    .upsert(sanitized, { onConflict: 'id', ignoreDuplicates })
    .select(PROFILE_TEACHER_SELECT)
    .maybeSingle();
  return { data, error };
}

export async function fetchAllLeaderboard(limit = 50) {
  if (!supabase) return { data: [], error: null };
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_LEADERBOARD_SELECT)
    .order('xp', { ascending: false })
    .limit(limit);
  return { data: data || [], error };
}

export async function fetchFriendsLeaderboard(userId) {
  if (!supabase || !userId) return { data: [], error: null };
  const { data: edges, error: edgeErr } = await supabase
    .from('friends')
    .select('friend_id')
    .eq('user_id', userId);
  if (edgeErr || !edges?.length) return { data: [], error: edgeErr };

  const friendIds = Array.from(new Set([userId, ...edges.map((e) => e.friend_id)]));
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_LEADERBOARD_SELECT)
    .in('id', friendIds)
    .order('xp', { ascending: false });
  return { data: data || [], error };
}

export async function addFriendByCode(userId, rawCode) {
  if (!supabase || !userId) {
    return { ok: false, error: 'SUPABASE_OFFLINE' };
  }
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { ok: false, error: 'EMPTY_CODE' };
  }

  const { data: target, error: findErr } = await supabase
    .from('profiles')
    .select(PROFILE_LEADERBOARD_SELECT)
    .eq('stats->>friendCode', normalized)
    .maybeSingle();

  if (findErr) return { ok: false, error: findErr.message };
  if (!target) return { ok: false, error: 'NOT_FOUND' };
  if (target.id === userId) return { ok: false, error: 'SELF_CODE' };

  const { error: insertErr } = await supabase
    .from('friends')
    .upsert(
      [
        { user_id: userId, friend_id: target.id },
        { user_id: target.id, friend_id: userId },
      ],
      { onConflict: 'user_id,friend_id' },
    );

  if (insertErr) return { ok: false, error: insertErr.message };
  return { ok: true, friend: target };
}

export async function fetchStudentsForTeacher() {
  if (!supabase) return { data: [], error: null };
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_TEACHER_SELECT)
    .or('role.is.null,role.neq.teacher')
    .order('xp', { ascending: false });
  return {
    data: Array.isArray(data)
      ? data.filter((r) => String(r?.role || '').toLowerCase() !== 'teacher')
      : [],
    error,
  };
}
