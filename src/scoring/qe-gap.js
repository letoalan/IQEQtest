import { creditForResponse } from './qe-credit.js';

export const GAP_DISCLAIMER =
  'Indicateur exploratoire uniquement : mesure un écart déclaré entre norme (« devrait ») et tendance (« feriez »), sans valeur de score ni conclusion sur la personnalité.';

export function computeQeGap(responses, pairs) {
  const byId = new Map(responses.map((r) => [r.itemId, r]));
  const details = [];

  for (const pair of pairs) {
    const rDevrait = byId.get(pair.devraitId);
    const rFeriez = byId.get(pair.feriezId);
    if (!rDevrait || !rFeriez) continue;
    const diff = creditForResponse(rDevrait) - creditForResponse(rFeriez);
    details.push({ ...pair, diff });
  }

  if (details.length === 0) {
    return { pairCount: 0, meanGap: null, note: 'aucune paire complète', disclaimer: GAP_DISCLAIMER };
  }

  const meanGap = Number((details.reduce((s, d) => s + d.diff, 0) / details.length).toFixed(2));
  return {
    pairCount: details.length,
    meanGap,
    details,
    note: `calculé sur ${details.length} paire(s) devrait/feriez`,
    disclaimer: GAP_DISCLAIMER
  };
}
