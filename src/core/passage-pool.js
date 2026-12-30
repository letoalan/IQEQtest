const POOL_PREFIX = 'iqeq_pool_';
export const COOLDOWN_PASSAGES = 10;

function safeStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function loadPoolState(testType, storage) {
  const store = safeStorage(storage);
  if (!store) return { passage: 0, lastSeen: {} };
  const raw = store.getItem(`${POOL_PREFIX}${testType}`);
  if (!raw) return { passage: 0, lastSeen: {} };
  try {
    const parsed = JSON.parse(raw);
    return {
      passage: Number(parsed.passage) || 0,
      lastSeen: parsed.lastSeen && typeof parsed.lastSeen === 'object' ? parsed.lastSeen : {}
    };
  } catch {
    return { passage: 0, lastSeen: {} };
  }
}

export function savePoolState(testType, state, storage) {
  const store = safeStorage(storage);
  if (!store) return;
  store.setItem(`${POOL_PREFIX}${testType}`, JSON.stringify(state));
}

export function clearPoolState(testType, storage) {
  const store = safeStorage(storage);
  if (!store) return;
  store.removeItem(`${POOL_PREFIX}${testType}`);
}

export function isTaskEligible(taskId, nextPassage, lastSeen, cooldown = COOLDOWN_PASSAGES) {
  if (!(taskId in lastSeen)) return true;
  return nextPassage - lastSeen[taskId] >= cooldown;
}

export function selectTasksWithCooldown(
  pool,
  count,
  { nextPassage, lastSeen = {}, rng = Math.random, cooldown = COOLDOWN_PASSAGES } = {}
) {
  const eligible = pool.filter((item) => isTaskEligible(item.id, nextPassage, lastSeen, cooldown));
  const fallback = pool
    .filter((item) => !isTaskEligible(item.id, nextPassage, lastSeen, cooldown))
    .sort((a, b) => (lastSeen[a.id] ?? -Infinity) - (lastSeen[b.id] ?? -Infinity));

  const picked = [];
  const shuffledEligible = [...eligible];
  for (let i = shuffledEligible.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledEligible[i], shuffledEligible[j]] = [shuffledEligible[j], shuffledEligible[i]];
  }
  for (const item of shuffledEligible) {
    if (picked.length < count) picked.push(item);
  }
  for (const item of fallback) {
    if (picked.length < count) picked.push(item);
  }
  return picked;
}

export function recordPassageTasks(testType, taskIds, storage) {
  const state = loadPoolState(testType, storage);
  const nextPassage = state.passage + 1;
  const updatedLastSeen = { ...state.lastSeen };
  for (const id of taskIds) {
    updatedLastSeen[id] = nextPassage;
  }
  const nextState = { passage: nextPassage, lastSeen: updatedLastSeen };
  savePoolState(testType, nextState, storage);
  return nextState;
}
