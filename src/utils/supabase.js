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

export async function fetchUserProfile(userId) {
  if (!supabase || !userId) return { data: null, error: null };
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  return { data, error };
}

export async function upsertUserProfile(profilePayload) {
  if (!supabase || !profilePayload?.id) return { data: null, error: null };
  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        ...profilePayload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    )
    .select()
    .maybeSingle();
  return { data, error };
}

export async function fetchAllLeaderboard(limit = 50) {
  if (!supabase) return { data: [], error: null };
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, group_name, friend_code, xp, completed_topics, blitz_stats, current_topic_id')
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
    .select('id, display_name, group_name, friend_code, xp, completed_topics, blitz_stats, current_topic_id')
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
    .select('id, display_name, group_name, friend_code, xp, completed_topics, blitz_stats, current_topic_id')
    .eq('friend_code', normalized)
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
    .select('id, display_name, email, group_name, role, xp, completed_topics, quiz_results, mistakes, current_topic_id, updated_at')
    .neq('role', 'teacher')
    .order('xp', { ascending: false });
  return { data: data || [], error };
}
