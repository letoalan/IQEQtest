import { computeQeCredit } from './qe-credit.js';

const FAST_ITEM_MS = 3000;
const MAX_STREAK = 8;

function longestSamePositionStreak(responses) {
  let maxStreak = 0;
  let current = 0;
  let lastPos = null;
  for (const r of responses) {
    if (r.answer >= 0 && r.answer === lastPos) {
      current += 1;
    } else {
      lastPos = r.answer;
      current = r.answer >= 0 ? 1 : 0;
    }
    if (current > maxStreak) maxStreak = current;
  }
  return maxStreak;
}

export function computeQeFlags(responses, totalItems) {
  const { percent } = computeQeCredit(responses, totalItems);
  const fastCount = responses.filter((r) => typeof r.rtMs === 'number' && r.rtMs < FAST_ITEM_MS).length;
  const maxStreak = longestSamePositionStreak(responses);

  const plafond = percent >= 95;
  const plancher = percent <= 10;
  const reponsesRapides = responses.length > 0 && fastCount / responses.length > 0.2;
  const schemaRepetitif = maxStreak > MAX_STREAK;

  const warnings = [];
  if (plafond) warnings.push('Score au plafond (≥ 95 %) : test peu discriminant à ce niveau.');
  if (plancher) warnings.push('Score au plancher (≤ 10 %) : interprétation prudente recommandée.');
  if (reponsesRapides) warnings.push('Plus de 20 % des réponses ont été données en moins de 3 secondes.');
  if (schemaRepetitif) warnings.push(`Même position sélectionnée ${maxStreak} fois de suite.`);

  return { plafond, plancher, reponsesRapides, schemaRepetitif, fastCount, maxStreak, warnings };
}
