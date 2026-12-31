import { createRng } from '../../utils/rng.js';
import { COOLDOWN_PASSAGES, selectTasksWithCooldown } from '../../core/passage-pool.js';
import { instructionPrompt } from './pairing.js';
import { shuffleOptions } from './shuffle.js';

const REQUIRED_ITEM_FIELDS = ['schemaVersion', 'id', 'domain', 'context', 'type', 'stem', 'instruction', 'options'];

function hasValidOptions(options) {
  if (!Array.isArray(options) || options.length < 3 || options.length > 4) return false;
  return options.every((o) => Boolean(o.id) && Boolean(o.text) && [0, 1, 2].includes(o.key));
}

export function validateQeItemV2(item) {
  if (!item || typeof item !== 'object') return { valid: false, error: 'Item invalide' };
  const missing = REQUIRED_ITEM_FIELDS.find((field) => !(field in item));
  if (missing) return { valid: false, error: `Champ manquant: ${missing}` };
  if (item.schemaVersion !== '2.0.0') return { valid: false, error: 'schemaVersion != 2.0.0' };
  if (!hasValidOptions(item.options)) return { valid: false, error: `Options invalides dans ${item.id}` };
  return { valid: true, error: null };
}

export function prepareQeV2Items(
  rawItems,
  seed,
  { count = 28, nextPassage = 1, lastSeen = {}, cooldown = COOLDOWN_PASSAGES } = {}
) {
  const rng = createRng(seed);
  const selected =
    count >= rawItems.length
      ? [...rawItems]
      : selectTasksWithCooldown(rawItems, count, { nextPassage, lastSeen, rng, cooldown });

  return selected.map((item) => {
    const options = shuffleOptions(item.options, seed, item.id);
    const bestIndex = options.findIndex((o) => o.key === 2);
    return {
      id: item.id,
      family: item.domain,
      domain: item.domain,
      context: item.context,
      type: item.type,
      instruction: item.instruction,
      pairedWith: item.pairedWith || null,
      prompt: item.stem,
      stimulusText: instructionPrompt(item.instruction),
      visualOptions: false,
      sjt: true,
      options: options.map((o) => ({ id: o.id, label: o.text, key: o.key, strategy: o.strategy })),
      correctIndex: bestIndex >= 0 ? bestIndex : 0,
      explanation:
        item.keySource?.method === 'author-draft'
          ? 'Barème SJT provisoire (author-draft, 0/1/2) : 2 = réponse la plus ajustée au compromis, 1 = compromis acceptable, 0 = option moins efficace. Ce barème reflète une norme sociale, non une vérité absolue.'
          : 'Barème SJT par consensus (0/1/2) : 2 = très efficace, 1 = acceptable, 0 = inefficace.'
    };
  });
}

export async function loadQeV2Bank(url = './data/qe/items-v2.json') {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Impossible de charger la banque QE v2 (${response.status})`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : data.items || [];
}
