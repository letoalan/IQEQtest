import { createRng, shuffle } from '../utils/rng.js';
import { COOLDOWN_PASSAGES, selectTasksWithCooldown } from '../core/passage-pool.js';

export const QE_DEFAULTS = {
  perFamily: 5,
  cooldownPassages: COOLDOWN_PASSAGES
};

function formatQeItem(item, rng) {
  const tagged = item.options.map((label, idx) => ({
    label,
    isCorrect: idx === item.correctIndex
  }));
  const mixed = shuffle(rng, tagged);
  return {
    id: item.id,
    family: item.family,
    prompt: item.scenario,
    stimulusText: item.question,
    visualOptions: false,
    options: mixed.map((o) => ({ label: o.label })),
    correctIndex: mixed.findIndex((o) => o.isCorrect)
  };
}

export function prepareQeItems(
  rawData,
  seed,
  {
    perFamily = QE_DEFAULTS.perFamily,
    nextPassage = 1,
    lastSeen = {},
    cooldown = COOLDOWN_PASSAGES
  } = {}
) {
  if (!rawData || !Array.isArray(rawData.items)) {
    throw new Error('Banque QE invalide : tableau items manquant.');
  }
  const rng = createRng(seed);
  const compPool = rawData.items.filter((i) => i.family === 'comprehension');
  const gestPool = rawData.items.filter((i) => i.family === 'gestion');
  const selectOpts = { nextPassage, lastSeen, rng, cooldown };

  const selectedComp = selectTasksWithCooldown(compPool, perFamily, selectOpts);
  const selectedGest = selectTasksWithCooldown(gestPool, perFamily, selectOpts);

  return [...selectedComp, ...selectedGest].map((item) => formatQeItem(item, rng));
}

export async function loadQeBank(url = './data/items-qe.json') {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Impossible de charger la banque QE (${response.status})`);
  }
  return response.json();
}
