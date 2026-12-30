const SESSION_PREFIX = 'iqeq_session_';
const RESULTS_KEY = 'iqeq_results_history';

function safeStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function saveActiveSession(testType, data, storage) {
  const store = safeStorage(storage);
  if (!store) return false;
  store.setItem(`${SESSION_PREFIX}${testType}`, JSON.stringify(data));
  return true;
}

export function loadActiveSession(testType, storage) {
  const store = safeStorage(storage);
  if (!store) return null;
  const raw = store.getItem(`${SESSION_PREFIX}${testType}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearActiveSession(testType, storage) {
  const store = safeStorage(storage);
  if (!store) return;
  store.removeItem(`${SESSION_PREFIX}${testType}`);
}

export function saveResultRecord(record, storage) {
  const store = safeStorage(storage);
  if (!store) return [];
  const history = loadResultHistory(store);
  history.unshift(record);
  const trimmed = history.slice(0, 30);
  store.setItem(RESULTS_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function loadResultHistory(storage) {
  const store = safeStorage(storage);
  if (!store) return [];
  const raw = store.getItem(RESULTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearResultHistory(storage) {
  const store = safeStorage(storage);
  if (!store) return;
  store.removeItem(RESULTS_KEY);
}
