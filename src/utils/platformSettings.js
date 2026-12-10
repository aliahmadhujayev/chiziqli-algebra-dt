import { useEffect, useState } from 'react';
import { safeGetJson, safeSetJson } from './safeStorage';

const SETTINGS_STORAGE_KEY = 'ku_platform_settings_v1';
const SETTINGS_CHANNEL_NAME = 'ku_platform_settings';
const SYNC_COOLDOWN_MS = 20_000;

const DEFAULT_SETTINGS = {
  aiTabEnabled: true,
};

const listeners = new Set();
let cachedSettings = null;
let lastSyncAt = 0;
let inflightSync = null;
let broadcastChannel = null;

function normalizeSettings(raw) {
  const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    aiTabEnabled: obj.aiTabEnabled === undefined ? true : Boolean(obj.aiTabEnabled),
  };
}

function getChannel() {
  if (broadcastChannel || typeof BroadcastChannel === 'undefined') {
    return broadcastChannel;
  }
  try {
    broadcastChannel = new BroadcastChannel(SETTINGS_CHANNEL_NAME);
  } catch {
    broadcastChannel = null;
  }
  return broadcastChannel;
}

export function getPlatformSettings() {
  if (cachedSettings) return cachedSettings;
  const stored = safeGetJson(SETTINGS_STORAGE_KEY, null);
  cachedSettings = normalizeSettings(stored || DEFAULT_SETTINGS);
  return cachedSettings;
}

function commitLocalSettings(nextRaw, { broadcast = true } = {}) {
  const next = normalizeSettings(nextRaw);
  const changed = !cachedSettings || cachedSettings.aiTabEnabled !== next.aiTabEnabled;
  cachedSettings = next;
  safeSetJson(SETTINGS_STORAGE_KEY, next);

  if (changed) {
    listeners.forEach((fn) => {
      try {
        fn(next);
      } catch {
        // ignore subscriber errors
      }
    });
  }

  if (broadcast) {
    try {
      getChannel()?.postMessage(next);
    } catch {
      // ignore broadcast errors
    }
  }
  return next;
}

export async function syncPlatformSettingsFromServer({ force = false } = {}) {
  const now = Date.now();
  if (!force && now - lastSyncAt < SYNC_COOLDOWN_MS) {
    return getPlatformSettings();
  }
  if (inflightSync) return inflightSync;

  inflightSync = (async () => {
    try {
      const resp = await fetch('/api/teacher-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get-settings' }),
      });
      if (!resp.ok) return getPlatformSettings();
      const res = await resp.json().catch(() => null);
      lastSyncAt = Date.now();
      if (res?.ok && res?.persisted && res?.settings) {
        return commitLocalSettings(res.settings, { broadcast: false });
      }
    } catch {
      // Offline or Vite local dev without /api/teacher-auth
    } finally {
      inflightSync = null;
    }
    return getPlatformSettings();
  })();

  return inflightSync;
}

export async function saveAiTabEnabled(enabled, teacherToken = '') {
  const next = commitLocalSettings({
    ...getPlatformSettings(),
    aiTabEnabled: Boolean(enabled),
  });

  if (!teacherToken) {
    return { ok: true, settings: next, persisted: false, localOnly: true };
  }

  try {
    const resp = await fetch('/api/teacher-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update-settings',
        token: teacherToken,
        settings: next,
      }),
    });
    const res = await resp.json().catch(() => null);
    if (!resp.ok || !res?.ok) {
      return {
        ok: false,
        settings: next,
        persisted: false,
        error: res?.error || 'Serverga saqlab bo‘lmadi.',
      };
    }
    lastSyncAt = Date.now();
    return {
      ok: true,
      settings: commitLocalSettings(res.settings || next, { broadcast: true }),
      persisted: Boolean(res.persisted),
      backend: res.backend,
    };
  } catch {
    return {
      ok: true,
      settings: next,
      persisted: false,
      localOnly: true,
    };
  }
}

export function usePlatformSettings() {
  const [settings, setSettings] = useState(() => getPlatformSettings());

  useEffect(() => {
    const handleUpdate = (next) => setSettings(next);
    listeners.add(handleUpdate);

    const onStorage = (e) => {
      if (e.key === SETTINGS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          commitLocalSettings(parsed, { broadcast: false });
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const ch = getChannel();
    const onChannelMsg = (e) => {
      if (e?.data) {
        commitLocalSettings(e.data, { broadcast: false });
      }
    };
    ch?.addEventListener?.('message', onChannelMsg);

    const onFocus = () => {
      syncPlatformSettingsFromServer();
    };
    window.addEventListener('focus', onFocus);

    syncPlatformSettingsFromServer();

    return () => {
      listeners.delete(handleUpdate);
      window.removeEventListener('storage', onStorage);
      ch?.removeEventListener?.('message', onChannelMsg);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return settings;
}
