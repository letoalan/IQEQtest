import { createRng, shuffle } from '../utils/rng.js';
import { VERBAL_BANK_A } from './verbal/bank-a.js';
import { VERBAL_BANK_B } from './verbal/bank-b.js';
import { VERBAL_BANK_C } from './verbal/bank-c.js';
import { VERBAL_BANK_D } from './verbal/bank-d.js';

const FULL_VERBAL_BANK = [...VERBAL_BANK_A, ...VERBAL_BANK_B, ...VERBAL_BANK_C, ...VERBAL_BANK_D];

function buildVerbalItem(raw, rng) {
  const correctLabel = raw.options[0];
  const tagged = raw.options.map((label, i) => ({ label, isCorrect: i === 0 }));
  const mixed = shuffle(rng, tagged);
  return {
    id: raw.id,
    family: 'verbal',
    prompt: raw.prompt,
    visualOptions: false,
    options: mixed.map((o) => ({ label: o.label })),
    correctIndex: mixed.findIndex((o) => o.isCorrect),
    explanation: raw.explanation || `Réponse attendue : « ${correctLabel} » par relation sémantique ou déduction logique exacte.`
  };
}

export function generateVerbalPool() {
  return FULL_VERBAL_BANK.map((raw, idx) => {
    const taskRng = createRng(330000 + idx * 4999);
    return buildVerbalItem(raw, taskRng);
  });
}

export function generateVerbalItems(rng, count = 4) {
  return shuffle(rng, generateVerbalPool()).slice(0, count);
}
