import crypto from 'node:crypto';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 soat
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 15;
const rateBuckets = new Map();

function checkRateLimit(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  const ip = (Array.isArray(fwd) ? fwd[0] : String(fwd || 'local')).split(',')[0].trim();
  const now = Date.now();
  const entry = rateBuckets.get(ip);

  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_MAX_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function setSecurityHeaders(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const reqOrigin = req.headers?.origin;
  if (allowedOrigin && reqOrigin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  } else if (!allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
}

function sha256Buffer(text) {
  return crypto.createHash('sha256').update(String(text)).digest();
}

function getSigningSecret() {
  return (
    process.env.TEACHER_TOKEN_SECRET ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.TEACHER_ACCESS_CODE ||
    ''
  );
}

function signTeacherToken(secret) {
  const payload = {
    role: 'teacher',
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  return {
    token: `${payloadB64}.${sig}`,
    expiresAt: payload.exp,
  };
}

function verifyTeacherToken(token, secret) {
  if (!token || !secret || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;

  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    return parsed?.role === 'teacher' && Number(parsed?.exp) > Date.now();
  } catch {
    return false;
  }
}

const DEFAULT_PLATFORM_SETTINGS = {
  aiTabEnabled: true,
};

function sanitizeSettingsPayload(raw) {
  const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    aiTabEnabled: obj.aiTabEnabled === undefined ? true : Boolean(obj.aiTabEnabled),
  };
}

function getSupabaseConfig() {
  const supabaseUrl = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const supabaseSecret = String(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  ).trim();
  return { supabaseUrl, supabaseSecret };
}

function buildSupabaseHeaders(supabaseSecret, extra = {}) {
  const headers = {
    apikey: supabaseSecret,
    Accept: 'application/json',
    ...extra,
  };
  if (supabaseSecret.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseSecret}`;
  }
  return headers;
}

async function readGlobalSettings() {
  const { supabaseUrl, supabaseSecret } = getSupabaseConfig();
  if (!supabaseUrl || !supabaseSecret) {
    return { settings: { ...DEFAULT_PLATFORM_SETTINGS }, persisted: false, backend: 'unconfigured' };
  }

  const headers = buildSupabaseHeaders(supabaseSecret);
  try {
    const tableResp = await fetch(
      `${supabaseUrl}/rest/v1/site_settings?id=eq.global&select=settings`,
      { headers },
    );
    if (tableResp.ok) {
      const rows = await tableResp.json().catch(() => []);
      if (Array.isArray(rows) && rows[0]?.settings) {
        return {
          settings: sanitizeSettingsPayload(rows[0].settings),
          persisted: true,
          backend: 'table',
        };
      }
    }
  } catch {
    // Table might not exist yet; try storage fallback below
  }

  try {
    const storageResp = await fetch(
      `${supabaseUrl}/storage/v1/object/platform-settings/config.json`,
      { headers },
    );
    if (storageResp.ok) {
      const data = await storageResp.json().catch(() => null);
      if (data && typeof data === 'object') {
        return {
          settings: sanitizeSettingsPayload(data),
          persisted: true,
          backend: 'storage',
        };
      }
    }
  } catch {
    // Storage fallback not created yet
  }

  return { settings: { ...DEFAULT_PLATFORM_SETTINGS }, persisted: false, backend: 'default' };
}

async function writeGlobalSettings(rawSettings) {
  const nextSettings = sanitizeSettingsPayload(rawSettings);
  const { supabaseUrl, supabaseSecret } = getSupabaseConfig();
  if (!supabaseUrl || !supabaseSecret) {
    return { settings: nextSettings, persisted: false, backend: 'unconfigured' };
  }

  try {
    const tableResp = await fetch(`${supabaseUrl}/rest/v1/site_settings`, {
      method: 'POST',
      headers: buildSupabaseHeaders(supabaseSecret, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      }),
      body: JSON.stringify({
        id: 'global',
        settings: nextSettings,
        updated_at: new Date().toISOString(),
      }),
    });
    if (tableResp.ok) {
      return { settings: nextSettings, persisted: true, backend: 'table' };
    }
  } catch {
    // Table might not exist; try storage bucket fallback
  }

  try {
    await fetch(`${supabaseUrl}/storage/v1/bucket`, {
      method: 'POST',
      headers: buildSupabaseHeaders(supabaseSecret, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        id: 'platform-settings',
        name: 'platform-settings',
        public: true,
      }),
    }).catch(() => {});

    const uploadResp = await fetch(
      `${supabaseUrl}/storage/v1/object/platform-settings/config.json`,
      {
        method: 'POST',
        headers: buildSupabaseHeaders(supabaseSecret, {
          'Content-Type': 'application/json',
          'x-upsert': 'true',
        }),
        body: JSON.stringify(nextSettings),
      },
    );
    if (uploadResp.ok) {
      return { settings: nextSettings, persisted: true, backend: 'storage' };
    }
  } catch {
    // ignore storage errors
  }

  return { settings: nextSettings, persisted: false, backend: 'local' };
}

export default async function handler(req, res) {
  setSecurityHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const { action = 'login', code = '', token: bodyToken = '' } = body || {};
  const authHeader = req.headers?.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = String(bodyToken || bearerToken || '').trim();

  const expectedCode = String(process.env.TEACHER_ACCESS_CODE || '').trim();
  const signingSecret = getSigningSecret();

  if (action === 'login') {
    if (!checkRateLimit(req)) {
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: "Juda ko'p urinish. Bir necha daqiqadan keyin qayta urinib ko'ring.",
      });
    }

    if (!expectedCode) {
      return res.status(503).json({
        ok: false,
        code: 'TEACHER_CODE_NOT_CONFIGURED',
        error: "Serverda TEACHER_ACCESS_CODE sozlanmagan.",
      });
    }

    const submitted = String(code || '').trim();
    if (!submitted) {
      return res.status(400).json({ ok: false, code: 'EMPTY_CODE', error: 'Kodni kiriting.' });
    }

    const match = crypto.timingSafeEqual(sha256Buffer(submitted), sha256Buffer(expectedCode));
    if (!match) {
      return res.status(401).json({
        ok: false,
        code: 'INVALID_CODE',
        error: "Ustoz kodi noto'g'ri.",
      });
    }

    const signed = signTeacherToken(signingSecret);
    return res.status(200).json({
      ok: true,
      token: signed.token,
      expiresAt: signed.expiresAt,
    });
  }

  if (action === 'verify') {
    const valid = verifyTeacherToken(token, signingSecret);
    if (!valid) {
      return res.status(401).json({ ok: false, code: 'INVALID_TOKEN' });
    }
    return res.status(200).json({ ok: true });
  }

  if (action === 'students') {
    if (!verifyTeacherToken(token, signingSecret)) {
      return res.status(401).json({ ok: false, code: 'INVALID_TOKEN', error: 'Sessiya muddati tugagan.' });
    }

    const supabaseUrl = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
      .trim()
      .replace(/\/+$/, '');
    const supabaseSecret = String(
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    ).trim();

    if (!supabaseUrl || !supabaseSecret) {
      return res.status(200).json({ ok: true, students: [], configured: false });
    }

    const headers = {
      apikey: supabaseSecret,
      Accept: 'application/json',
    };
    if (supabaseSecret.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${supabaseSecret}`;
    }

    try {
      const selectCols =
        'id,display_name,full_name,name,email,group_name,group,role,xp,streak,completed_topics,progress,stats,achievements,updated_at';
      const url = `${supabaseUrl}/rest/v1/profiles?select=${selectCols}&order=xp.desc`;
      const upstream = await fetch(url, { headers });
      if (!upstream.ok) {
        const errText = await upstream.text().catch(() => '');
        return res.status(200).json({
          ok: false,
          code: 'SUPABASE_FETCH_ERROR',
          status: upstream.status,
          error: errText || `Supabase xatosi (${upstream.status})`,
          students: [],
          configured: true,
        });
      }
      const rows = await upstream.json();
      const students = Array.isArray(rows)
        ? rows.filter((r) => String(r?.role || '').toLowerCase() !== 'teacher')
        : [];
      return res.status(200).json({
        ok: true,
        students,
        configured: true,
      });
    } catch (err) {
      return res.status(200).json({
        ok: false,
        code: 'SUPABASE_NETWORK_ERROR',
        error: err?.message || 'Supabase ga ulanib bo‘lmadi',
        students: [],
        configured: true,
      });
    }
  }

  if (action === 'delete-student') {
    if (!verifyTeacherToken(token, signingSecret)) {
      return res.status(401).json({ ok: false, code: 'INVALID_TOKEN', error: 'Sessiya muddati tugagan.' });
    }

    const studentId = String(body?.studentId || '').trim();
    if (!/^[0-9a-fA-F-]{10,64}$/.test(studentId)) {
      return res.status(400).json({ ok: false, code: 'INVALID_ID', error: "Talaba ID noto'g'ri." });
    }

    const supabaseUrl = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
      .trim()
      .replace(/\/+$/, '');
    const supabaseSecret = String(
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    ).trim();

    if (!supabaseUrl || !supabaseSecret) {
      return res.status(503).json({
        ok: false,
        code: 'SUPABASE_SECRET_MISSING',
        error: 'Serverda SUPABASE_SECRET_KEY sozlanmagan.',
      });
    }

    const headers = {
      apikey: supabaseSecret,
      Accept: 'application/json',
    };
    if (supabaseSecret.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${supabaseSecret}`;
    }

    try {
      const delProfileUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(studentId)}&or=(role.is.null,role.neq.teacher)`;
      const profResp = await fetch(delProfileUrl, { method: 'DELETE', headers });
      if (!profResp.ok) {
        const errText = await profResp.text().catch(() => '');
        return res.status(profResp.status).json({
          ok: false,
          code: 'DELETE_FAILED',
          error: errText || "Talabani o'chirib bo'lmadi.",
        });
      }

      // Auth foydalanuvchisini ham tozalashga urinib ko'ramiz (ixtiyoriy, xato bersa ham profil o'chgan bo'ladi)
      await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(studentId)}`, {
        method: 'DELETE',
        headers,
      }).catch(() => {});

      return res.status(200).json({ ok: true, deletedId: studentId });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        code: 'SERVER_ERROR',
        error: err?.message || "O'chirishda server xatosi.",
      });
    }
  }

  if (action === 'verify-independent-work') {
    if (!verifyTeacherToken(token, signingSecret)) {
      return res.status(401).json({ ok: false, code: 'INVALID_TOKEN', error: 'Sessiya muddati tugagan.' });
    }

    const studentId = String(body?.studentId || '').trim();
    const taskUid = String(body?.taskUid || '').trim();
    const exerciseKey = String(body?.exerciseKey || '').trim();
    const sectionExerciseKeys = Array.isArray(body?.sectionExerciseKeys)
      ? body.sectionExerciseKeys.map((k) => String(k)).filter(Boolean)
      : null;
    const verified = Boolean(body?.verified);
    const xpReward = Math.max(0, Math.min(100, Number(body?.xpReward) || 30));

    if (!/^[0-9a-fA-F-]{10,64}$/.test(studentId) || !taskUid) {
      return res.status(400).json({ ok: false, code: 'INVALID_PARAMS', error: "Talaba yoki topshiriq ID noto'g'ri." });
    }

    const supabaseUrl = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
      .trim()
      .replace(/\/+$/, '');
    const supabaseSecret = String(
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    ).trim();

    if (!supabaseUrl || !supabaseSecret) {
      return res.status(503).json({
        ok: false,
        code: 'SUPABASE_SECRET_MISSING',
        error: 'Serverda SUPABASE_SECRET_KEY sozlanmagan.',
      });
    }

    const headers = {
      apikey: supabaseSecret,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
    if (supabaseSecret.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${supabaseSecret}`;
    }

    try {
      const getUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(studentId)}&select=id,xp,progress`;
      const getResp = await fetch(getUrl, { headers });
      if (!getResp.ok) {
        return res.status(getResp.status).json({ ok: false, error: 'Talaba profili topilmadi.' });
      }
      const rows = await getResp.json();
      const row = Array.isArray(rows) ? rows[0] : null;
      if (!row) {
        return res.status(404).json({ ok: false, error: 'Talaba topilmadi.' });
      }

      const prevProgress =
        row.progress && typeof row.progress === 'object' && !Array.isArray(row.progress)
          ? row.progress
          : {};
      const prevIndep =
        prevProgress.independentWork && typeof prevProgress.independentWork === 'object'
          ? prevProgress.independentWork
          : {};

      const prevVerified = Array.isArray(prevIndep.verifiedIds) ? prevIndep.verifiedIds : [];
      const prevExKeys = Array.isArray(prevIndep.verifiedExerciseKeys)
        ? prevIndep.verifiedExerciseKeys
        : [];
      const prevClaimed = Array.isArray(prevIndep.xpClaimedIds) ? prevIndep.xpClaimedIds : [];
      const prevTimestamps =
        prevIndep.timestamps && typeof prevIndep.timestamps === 'object' ? prevIndep.timestamps : {};

      const nextExKeys = exerciseKey
        ? verified
          ? Array.from(new Set([...prevExKeys, exerciseKey]))
          : prevExKeys.filter((k) => k !== exerciseKey)
        : prevExKeys;

      let sectionVerified = verified;
      if (exerciseKey && sectionExerciseKeys && sectionExerciseKeys.length > 0) {
        const exSet = new Set(nextExKeys);
        sectionVerified = sectionExerciseKeys.every((k) => exSet.has(k));
      }

      const nextVerified = sectionVerified
        ? Array.from(new Set([...prevVerified, taskUid]))
        : prevVerified.filter((id) => id !== taskUid);

      let nextXp = Number(row.xp) || 0;
      const nextClaimed = [...prevClaimed];
      if (sectionVerified && !nextClaimed.includes(taskUid)) {
        nextClaimed.push(taskUid);
        nextXp += xpReward;
      }

      const nextTimestamps = { ...prevTimestamps };
      if (sectionVerified) {
        nextTimestamps[taskUid] = nextTimestamps[taskUid] || new Date().toLocaleDateString('uz-UZ');
      }

      const verifiedSectionCount = nextVerified.filter((id) =>
        /^topic-(1[0-7]|[1-9])$/.test(String(id)),
      ).length;
      const computedScore =
        verifiedSectionCount >= 17 ? 10 : (verifiedSectionCount * 10) / 17;

      const nextProgress = {
        ...prevProgress,
        independentWork: {
          ...prevIndep,
          verifiedIds: nextVerified,
          verifiedExerciseKeys: nextExKeys,
          xpClaimedIds: nextClaimed,
          timestamps: nextTimestamps,
          score: computedScore,
        },
      };

      const patchUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(studentId)}`;
      const patchResp = await fetch(patchUrl, {
        method: 'PATCH',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify({
          progress: nextProgress,
          xp: nextXp,
          updated_at: new Date().toISOString(),
        }),
      });

      if (!patchResp.ok) {
        const errText = await patchResp.text().catch(() => '');
        return res.status(patchResp.status).json({
          ok: false,
          error: errText || 'Tasdiqlashni saqlab bo‘lmadi.',
        });
      }

      const updatedRows = await patchResp.json().catch(() => []);
      return res.status(200).json({
        ok: true,
        independentWork: nextProgress.independentWork,
        xp: nextXp,
        student: Array.isArray(updatedRows) ? updatedRows[0] : null,
      });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        error: err?.message || 'Server xatosi.',
      });
    }
  }

  if (action === 'get-settings') {
    const result = await readGlobalSettings();
    return res.status(200).json({
      ok: true,
      settings: result.settings,
      persisted: result.persisted,
      backend: result.backend,
    });
  }

  if (action === 'update-settings') {
    if (!verifyTeacherToken(token, signingSecret)) {
      return res.status(401).json({ ok: false, code: 'INVALID_TOKEN', error: 'Sessiya muddati tugagan.' });
    }

    const result = await writeGlobalSettings(body?.settings);
    return res.status(200).json({
      ok: true,
      settings: result.settings,
      persisted: result.persisted,
      backend: result.backend,
    });
  }

  return res.status(400).json({ ok: false, error: 'Unknown action' });
}
