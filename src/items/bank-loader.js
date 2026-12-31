import { createRng } from '../utils/rng.js';
import { COOLDOWN_PASSAGES, selectTasksWithCooldown } from '../core/passage-pool.js';
import { hydrateMatrixSpec } from './qi-matrices.js';
import { generateRotationItem } from './qi-rotation.js';
import { prepareQeV2Items } from './qe/bank.js';
import { shuffleOptions } from './qe/shuffle.js';

async function defaultFetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Impossible de charger ${url} (${res.status})`);
  return res.json();
}

function hydrateQiEntry(entry, seed) {
  if (entry.family === 'matrices' && !entry.stimulusSvg) {
    return hydrateMatrixSpec(entry);
  }
  if (entry.family === 'rotation' && !entry.stimulusSvg) {
    return generateRotationItem({
      id: entry.id,
      seed: entry.seed,
      baseShape: entry.voxels,
      angle: entry.angle,
      axis: entry.axis || 'vertical',
      taskType: entry.taskType || 'symmetry-horizontal'
    });
  }
  const tagged = entry.options.map((opt, idx) => ({ ...opt, _ok: idx === entry.correctIndex }));
  const mixed = shuffleOptions(tagged, seed, entry.id);
  return {
    ...entry,
    options: mixed.map(({ _ok, ...rest }) => rest),
    correctIndex: mixed.findIndex((o) => o._ok)
  };
}

export async function loadQiFromBanks({
  seed,
  nextPassage = 1,
  lastSeen = {},
  manifestPath = './data/banks/manifest.json',
  fetchJson = defaultFetchJson
} = {}) {
  const manifest = await fetchJson(manifestPath);
  const cfg = manifest.qi;
  const rng = createRng(seed);
  const selectOpts = {
    nextPassage,
    lastSeen,
    rng,
    cooldown: cfg.cooldownPassages || COOLDOWN_PASSAGES
  };

  const results = [];
  for (const entry of cfg.banks) {
    const bank = await fetchJson(entry.path);
    const chosen = selectTasksWithCooldown(bank.items, cfg.perFamily, selectOpts);
    for (const raw of chosen) {
      results.push(hydrateQiEntry(raw, seed));
    }
  }
  return results;
}

export async function loadQeFromBanks({
  seed,
  nextPassage = 1,
  lastSeen = {},
  manifestPath = './data/banks/manifest.json',
  fetchJson = defaultFetchJson
} = {}) {
  const manifest = await fetchJson(manifestPath);
  const cfg = manifest.qe;
  const perDomain = cfg.perDomain || 14;
  const cooldown = cfg.cooldownPassages || COOLDOWN_PASSAGES;

  const allItems = [];
  for (const entry of cfg.banks) {
    const bank = await fetchJson(entry.path);
    const prepared = prepareQeV2Items(bank.items, seed, {
      count: perDomain,
      nextPassage,
      lastSeen,
      cooldown
    });
    allItems.push(...prepared);
  }
  return allItems;
}

export async function loadTestItemsFromBanks(testType, options = {}) {
  if (testType === 'qe') return loadQeFromBanks(options);
  return loadQiFromBanks(options);
}
