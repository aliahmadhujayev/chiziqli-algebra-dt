const memoryFallback = new Map();

function resolveStorage(type) {
  if (typeof window === 'undefined') return null;
  try {
    return type === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function safeGetItem(key, storageType = 'local') {
  const store = resolveStorage(storageType);
  if (store) {
    try {
      const val = store.getItem(key);
      if (val !== null) return val;
    } catch {
      // fall through to memory cache
    }
  }
  return memoryFallback.has(`${storageType}:${key}`)
    ? memoryFallback.get(`${storageType}:${key}`)
    : null;
}

export function safeSetItem(key, value, storageType = 'local') {
  const str = String(value);
  memoryFallback.set(`${storageType}:${key}`, str);
  const store = resolveStorage(storageType);
  if (store) {
    try {
      store.setItem(key, str);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function safeRemoveItem(key, storageType = 'local') {
  memoryFallback.delete(`${storageType}:${key}`);
  const store = resolveStorage(storageType);
  if (store) {
    try {
      store.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function safeGetJson(key, fallbackValue = null, storageType = 'local') {
  const raw = safeGetItem(key, storageType);
  if (!raw) return fallbackValue;
  try {
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function safeSetJson(key, obj, storageType = 'local') {
  try {
    return safeSetItem(key, JSON.stringify(obj), storageType);
  } catch {
    return false;
  }
}
