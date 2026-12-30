import { createRng } from '../../utils/rng.js';

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function shuffleOptions(options, seed, itemId = '') {
  const mixedSeed = ((Number(seed) >>> 0) ^ hashString(itemId)) >>> 0;
  const rng = createRng(mixedSeed);
  const copy = options.map((opt) => ({ ...opt }));
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
